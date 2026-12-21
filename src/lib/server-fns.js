
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const LANGUAGE_BY_EXT = {
  js: "javascript", jsx: "javascript", mjs: "javascript", cjs: "javascript",
  ts: "typescript", tsx: "typescript",
  py: "python", go: "go", rb: "ruby", java: "java", rs: "rust",
  c: "c", h: "c", cpp: "cpp", cc: "cpp", hpp: "cpp", cs: "csharp",
  php: "php", swift: "swift", kt: "kotlin", scala: "scala",
  sql: "sql", sh: "shell", bash: "shell", css: "css", scss: "scss",
  html: "html", vue: "vue", svelte: "svelte", ex: "elixir", dart: "dart",
};

const MAX_FILES = 400;
const MAX_CHARS = 60000;

const languageFor = (path) => {
  const ext = path.split(".").pop()?.toLowerCase();
  return LANGUAGE_BY_EXT[ext] || null;
};

const ghFetch = (url) =>
  fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "bloat-ai",
    },
  });

const ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    language: { type: "string" },
    summary: { type: "string", description: "Two sentences on what this file is for." },
    annotations: {
      type: "array",
      description: "One entry per logical range of lines, covering every meaningful line of the file.",
      items: {
        type: "object",
        properties: {
          start_line: { type: "number" },
          end_line: { type: "number" },
          function_name: { type: "string" },
          kind: { type: "string", enum: ["function", "block", "loop", "guard", "return"] },
          explanation: { type: "string" },
          node_key: { type: "string" },
        },
        required: ["start_line", "end_line", "function_name", "kind", "explanation", "node_key"],
      },
    },
    nodes: {
      type: "array",
      description: "Mind map groups. Ranges may nest; parent_key links a child to its parent.",
      items: {
        type: "object",
        properties: {
          key: { type: "string" },
          label: { type: "string" },
          description: { type: "string" },
          start_line: { type: "number" },
          end_line: { type: "number" },
          parent_key: { type: "string" },
        },
        required: ["key", "label", "description", "start_line", "end_line"],
      },
    },
    suggestions: {
      type: "array",
      description: "Concrete reductions: fewer lines, fewer branches, fewer functions, or a correctness fix.",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          original_range: { type: "string" },
          original_code: { type: "string" },
          proposed_code: { type: "string" },
          rationale: { type: "string" },
          impact: { type: "string", enum: ["high", "medium", "low"] },
        },
        required: ["title", "original_range", "original_code", "proposed_code", "rationale", "impact"],
      },
    },
    skills: {
      type: "array",
      description: "Practices that would have prevented the issues found in this file.",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          related_finding: { type: "string" },
        },
        required: ["title", "description", "related_finding"],
      },
    },
  },
  required: ["language", "summary", "annotations", "nodes", "suggestions", "skills"],
};

const clampInt = (value, max) => {
  const n = Math.round(Number(value) || 0);
  return Math.min(Math.max(n, 1), Math.max(max, 1));
};

export const connectRepository = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      owner: z.string().trim().min(1).max(100),
      name: z.string().trim().min(1).max(100),
      branch: z.string().trim().max(100).optional(),
    })
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const owner = data.owner.replace(/[^A-Za-z0-9._-]/g, "");
    const name = data.name.replace(/[^A-Za-z0-9._-]/g, "");

    const metaRes = await ghFetch(`https://api.github.com/repos/${owner}/${name}`);
    if (metaRes.status === 404) {
      throw new Error("That repository was not found. Private repositories need GitHub connected first.");
    }
    if (!metaRes.ok) throw new Error("GitHub could not be reached. Try again in a moment.");
    const meta = await metaRes.json();
    const branch = data.branch || meta.default_branch || "main";

    const existing = await base44.entities.Repository.filter({ owner, name, branch });
    if (existing.length) return { repositoryId: existing[0].id };

    const repo = await base44.entities.Repository.create({
      name,
      owner,
      provider: "github",
      branch,
      connected_account: context.user.email,
      last_synced_at: new Date().toISOString(),
      description: meta.description || "",
      file_count: 0,
    });

    return { repositoryId: repo.id };
  });

export const listRepositoryFiles = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ repositoryId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const repo = await base44.entities.Repository.get(data.repositoryId);
    if (!repo) return { files: [] };

    const treeRes = await ghFetch(
      `https://api.github.com/repos/${repo.owner}/${repo.name}/git/trees/${repo.branch}?recursive=1`
    );
    if (!treeRes.ok) throw new Error("GitHub could not list this repository's files.");
    const tree = await treeRes.json();

    const files = (tree.tree || [])
      .filter((entry) => entry.type === "blob" && languageFor(entry.path))
      .filter((entry) => !/(^|\/)(node_modules|dist|build|vendor|\.next)\//.test(entry.path))
      .sort((a, b) => a.path.localeCompare(b.path))
      .slice(0, MAX_FILES)
      .map((entry) => ({ path: entry.path, language: languageFor(entry.path), size: entry.size || 0 }));

    return { files };
  });

export const analyzeFile = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      repositoryId: z.string().min(1),
      path: z.string().trim().min(1).max(400),
      content: z.string().max(200000).optional(),
      language: z.string().max(40).optional(),
    })
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const repo = await base44.entities.Repository.get(data.repositoryId);
    if (!repo) throw new Error("Repository not found.");

    let content = data.content || "";
    if (!content && repo.provider === "github") {
      const rawRes = await ghFetch(
        `https://raw.githubusercontent.com/${repo.owner}/${repo.name}/${repo.branch}/${data.path
          .split("/")
          .map(encodeURIComponent)
          .join("/")}`
      );
      if (!rawRes.ok) throw new Error("This file could not be downloaded from the repository.");
      content = await rawRes.text();
    }
    if (!content.trim()) throw new Error("This file is empty.");

    const truncated = content.length > MAX_CHARS;
    const snippet = truncated ? content.slice(0, MAX_CHARS) : content;
    const lineCount = snippet.split("\n").length;

    const existing = await base44.entities.SourceFile.filter({
      repository_id: repo.id,
      path: data.path,
    });
    const file = existing.length
      ? existing[0]
      : await base44.entities.SourceFile.create({
          repository_id: repo.id,
          path: data.path,
          analysis_status: "pending",
          is_selected: true,
        });

    const prompt = `You are Bloat AI, a precise code analyst. Analyse the ${data.language || languageFor(data.path) || "source"} file \`${data.path}\`.

Rules:
- Number lines exactly as they appear below, starting at 1. Never invent line numbers.
- Annotations: cover every meaningful line with logical ranges. Each range is one idea: a function signature, a loop, a guard, a block, a return. Small ranges are fine (one line is allowed). Never overlap ranges.
- Function-level: give each function its own annotation naming it in function_name, plus inner annotations for its notable blocks.
- Mind map nodes: group the code into 3-9 conceptual nodes. The root node covers the whole file. Children describe how the parts connect. Ranges may nest. Use short stable keys like "root", "pagination", "guard".
- Every annotation's node_key must match one of the node keys.
- Suggestions: only propose changes that genuinely remove code, remove a bug, or reduce cost. Each needs the exact original snippet (copied verbatim from the file, no line numbers), a complete drop-in replacement, a rationale tied to the mind map, and an impact level.
- Skills: 2-4 practices that would have prevented the issues you found.
- If the file is already clean, return an empty suggestions array rather than inventing filler.

File content (line 1 is the first line):
\`\`\`
${snippet}
\`\`\``;

    let result;
    try {
      result = await context.getBase44().asServiceRole.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: ANALYSIS_SCHEMA,
      });
    } catch (error) {
      await base44.entities.SourceFile.update(file.id, {
        analysis_status: "error",
        error_message: "The analysis service could not read this file. Try again.",
      });
      throw new Error("The analysis service could not read this file. Try again.");
    }

    const payload = typeof result === "string" ? JSON.parse(result) : result;
    const annotations = Array.isArray(payload.annotations) ? payload.annotations : [];
    const nodes = Array.isArray(payload.nodes) ? payload.nodes : [];
    const suggestions = Array.isArray(payload.suggestions) ? payload.suggestions : [];
    const skills = Array.isArray(payload.skills) ? payload.skills : [];

    await Promise.all(
      ["CodeAnnotation", "MindMapNode", "ImprovementSuggestion", "RecommendedSkill", "ChecklistItem"].map(
        (name) => base44.entities[name].deleteMany({ source_file_id: file.id })
      )
    );

    const nodeKeys = new Set(nodes.map((n) => n.key));
    const parentOf = new Map(nodes.map((n) => [n.key, n.parent_key || ""]));
    const childKeys = new Map(nodes.map((n) => [n.key, []]));
    nodes.forEach((n) => {
      if (n.parent_key && childKeys.has(n.parent_key)) childKeys.get(n.parent_key).push(n.key);
    });

    await Promise.all([
      ...annotations.map((a) =>
        base44.entities.CodeAnnotation.create({
          source_file_id: file.id,
          start_line: clampInt(a.start_line, lineCount),
          end_line: clampInt(a.end_line, lineCount),
          function_name: a.function_name || data.path.split("/").pop(),
          kind: a.kind || "block",
          explanation: a.explanation || "",
          node_key: nodeKeys.has(a.node_key) ? a.node_key : "",
        })
      ),
      ...nodes.map((n, index) =>
        base44.entities.MindMapNode.create({
          source_file_id: file.id,
          node_key: n.key,
          label: n.label || "Group",
          description: n.description || "",
          start_line: clampInt(n.start_line, lineCount),
          end_line: clampInt(n.end_line, lineCount),
          parent_key: parentOf.get(n.key) || "",
          child_keys: childKeys.get(n.key) || [],
          sort_order: index,
        })
      ),
      ...suggestions.map((s) =>
        base44.entities.ImprovementSuggestion.create({
          source_file_id: file.id,
          title: s.title || "Improve this block",
          original_range: s.original_range || "",
          original_code: s.original_code || "",
          proposed_code: s.proposed_code || "",
          rationale: s.rationale || "",
          impact: s.impact || "medium",
          status: "pending",
        })
      ),
      ...skills.map((s) =>
        base44.entities.RecommendedSkill.create({
          source_file_id: file.id,
          title: s.title || "Practice",
          description: s.description || "",
          related_finding: s.related_finding || "",
          learning_status: "not_started",
        })
      ),
    ]);

    await base44.entities.SourceFile.update(file.id, {
      content: snippet,
      language: payload.language || data.language || languageFor(data.path) || "text",
      line_count: lineCount,
      summary: payload.summary || "",
      analysis_status: "ready",
      is_selected: true,
      error_message: truncated ? "Only the first 60,000 characters were analysed." : "",
    });

    return { fileId: file.id };
  });

export const getAnalysis = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ fileId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const file = await base44.entities.SourceFile.get(data.fileId).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
    if (!file) return null;

    const [repository, annotations, nodes, suggestions, skills, checklist] = await Promise.all([
      base44.entities.Repository.get(file.repository_id).catch(() => null),
      base44.entities.CodeAnnotation.filter({ source_file_id: file.id }, { sort: "start_line", limit: 400 }),
      base44.entities.MindMapNode.filter({ source_file_id: file.id }, { sort: "sort_order", limit: 100 }),
      base44.entities.ImprovementSuggestion.filter({ source_file_id: file.id }, { limit: 100 }),
      base44.entities.RecommendedSkill.filter({ source_file_id: file.id }, { limit: 50 }),
      base44.entities.ChecklistItem.filter({ source_file_id: file.id }, { limit: 100 }),
    ]);

    return {
      file,
      repository,
      annotations: annotations.items,
      nodes: nodes.items,
      suggestions: suggestions.items,
      skills: skills.items,
      checklist: checklist.items,
    };
  });

export const chatAboutFile = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      fileId: z.string().min(1),
      question: z.string().trim().min(1).max(2000),
      history: z
        .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) }))
        .max(20)
        .optional(),
    })
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const file = await base44.entities.SourceFile.get(data.fileId);
    if (!file) throw new Error("This file is no longer available.");

    const annotations = await base44.entities.CodeAnnotation.filter(
      { source_file_id: file.id },
      { sort: "start_line", limit: 200 }
    );
    const nodes = await base44.entities.MindMapNode.filter({ source_file_id: file.id }, { limit: 50 });

    const map = annotations.items
      .map((a) => `- lines ${a.start_line}-${a.end_line} (${a.kind}, ${a.function_name}): ${a.explanation}`)
      .join("\n");
    const groups = nodes.items
      .map((n) => `- ${n.label} [${n.start_line}-${n.end_line}]: ${n.description}`)
      .join("\n");
    const transcript = (data.history || [])
      .slice(-8)
      .map((m) => `${m.role === "user" ? "Developer" : "Bloat AI"}: ${m.content}`)
      .join("\n");

    const answer = await context.getBase44().asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are Bloat AI, answering questions about one source file. Be direct and concrete, reference line numbers, and prefer short paragraphs over lists. If asked what to delete, name the exact ranges and what breaks without them.

File: ${file.path} (${file.language || "source"})

Line annotations:
${map || "none"}

Mind map groups:
${groups || "none"}

Code:
\`\`\`
${(file.content || "").slice(0, 30000)}
\`\`\`

${transcript ? `Conversation so far:\n${transcript}\n` : ""}
Developer: ${data.question}`,
    });

    return { answer: typeof answer === "string" ? answer : String(answer) };
  });
