
const ownerRls = {
  read: { $or: [{ created_by_id: "{{user.id}}" }, { user_condition: { role: "admin" } }] },
  create: { created_by_id: "{{user.id}}" },
  update: { $or: [{ created_by_id: "{{user.id}}" }, { user_condition: { role: "admin" } }] },
  delete: { $or: [{ created_by_id: "{{user.id}}" }, { user_condition: { role: "admin" } }] },
};

const text = (description) => ({ type: "string", description });
const num = (description) => ({ type: "number", description });
const choice = (values, colors, description) => ({
  type: "string",
  enum: values,
  enumColors: colors,
  description,
});

const schema = (name, properties, required) =>
  JSON.stringify({ name, type: "object", properties, required, rls: ownerRls }, null, 2);

export const entitySchemas = {
  "base44/entities/Repository.jsonc": schema(
    "Repository",
    {
      name: text("Repository name, e.g. checkout-api"),
      owner: text("Repository owner or organisation"),
      provider: choice(["github", "paste"], ["blue", "gray"], "Where the code came from"),
      branch: text("Branch that was connected"),
      connected_account: text("Account that connected the repository"),
      last_synced_at: {
        type: "string",
        format: "date-time",
        description: "Last time files were listed",
      },
      file_count: num("Number of analysable files found"),
      description: text("Repository description from the provider"),
    },
    ["name", "owner", "provider"]
  ),

  "base44/entities/SourceFile.jsonc": schema(
    "SourceFile",
    {
      repository_id: text("Repository this file belongs to"),
      path: text("Path inside the repository"),
      language: text("Detected language"),
      content: text("Content snapshot taken at analysis time"),
      line_count: num("Lines in the snapshot"),
      summary: text("One paragraph overview of the file"),
      is_selected: { type: "boolean", description: "Currently open in the workspace" },
      analysis_status: choice(
        ["pending", "ready", "unsupported", "error"],
        ["gray", "green", "yellow", "red"],
        "State of the analysis for this file"
      ),
      error_message: text("Reason the file could not be analysed"),
    },
    ["repository_id", "path", "analysis_status"]
  ),

  "base44/entities/CodeAnnotation.jsonc": schema(
    "CodeAnnotation",
    {
      source_file_id: text("Source file being annotated"),
      start_line: num("First line of the annotated range"),
      end_line: num("Last line of the annotated range"),
      function_name: text("Function or module the range belongs to"),
      kind: choice(
        ["function", "block", "loop", "guard", "return"],
        ["purple", "blue", "sky", "yellow", "gray"],
        "Shape of the annotated range"
      ),
      explanation: text("What this range does, in plain language"),
      node_key: text("Mind map node this range maps to"),
    },
    ["source_file_id", "start_line", "end_line", "explanation"]
  ),

  "base44/entities/MindMapNode.jsonc": schema(
    "MindMapNode",
    {
      source_file_id: text("Source file this node describes"),
      node_key: text("Stable key used to link parents and children"),
      label: text("Short concept name"),
      description: text("How this group of lines works and connects"),
      start_line: num("First line of the group"),
      end_line: num("Last line of the group"),
      parent_key: text("Parent node key, empty for the root"),
      child_keys: { type: "array", items: { type: "string" }, description: "Keys of child nodes" },
      sort_order: num("Display order"),
    },
    ["source_file_id", "node_key", "label", "start_line", "end_line"]
  ),

  "base44/entities/ImprovementSuggestion.jsonc": schema(
    "ImprovementSuggestion",
    {
      source_file_id: text("Source file being improved"),
      title: text("Short imperative summary of the change"),
      original_range: text("Line range in the original, e.g. 8-11"),
      original_code: text("Original snippet"),
      proposed_code: text("Leaner replacement snippet"),
      rationale: text("Why this is better, tied to the mind map"),
      impact: choice(["high", "medium", "low"], ["red", "yellow", "green"], "Estimated payoff"),
      status: choice(
        ["pending", "accepted", "rejected", "follow_up"],
        ["gray", "green", "red", "yellow"],
        "Review decision"
      ),
    },
    ["source_file_id", "title", "rationale"]
  ),

  "base44/entities/ChecklistItem.jsonc": schema(
    "ChecklistItem",
    {
      source_file_id: text("Source file the task belongs to"),
      suggestion_id: text("Improvement suggestion that produced the task"),
      task_text: text("What needs to be done"),
      priority: choice(["high", "medium", "low"], ["red", "yellow", "green"], "Task priority"),
      status: choice(["open", "done"], ["yellow", "green"], "Task state"),
      reviewer: text("Who reviews the change"),
      notes: text("Free-form notes"),
    },
    ["source_file_id", "task_text"]
  ),

  "base44/entities/RecommendedSkill.jsonc": schema(
    "RecommendedSkill",
    {
      source_file_id: text("Source file the skill was derived from"),
      title: text("Name of the practice or skill"),
      description: text("What to learn and how it prevents the error"),
      related_finding: text("The finding in this file that motivated it"),
      learning_status: choice(
        ["not_started", "learned"],
        ["gray", "green"],
        "Whether the reader has picked this up"
      ),
    },
    ["source_file_id", "title", "description"]
  ),
};
