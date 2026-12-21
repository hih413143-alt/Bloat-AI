
import { useMemo, useState } from "react";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { analyzeFile, listRepositoryFiles } from "@/lib/server-fns";
import AppHeader from "@/components/workspace/AppHeader";
import { AlertCircle, ArrowLeft, CheckCircle2, FileCode2, Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authed/repository/$repositoryId")({
  ssr: false,
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData?.repo
          ? `${loaderData.repo.owner}/${loaderData.repo.name} — Bloat AI`
          : "Repository — Bloat AI",
      },
    ],
  }),
  loader: async ({ params }) => {
    const repo = await base44.entities.Repository.get(params.repositoryId).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
    if (!repo) throw notFound();

    if (repo.provider === "paste") {
      const analysed = await base44.entities.SourceFile.filter(
        { repository_id: repo.id },
        { sort: "-updated_date", limit: 100 }
      );
      return { repo, files: [], analysed: analysed.items };
    }

    const { files } = await listRepositoryFiles({ data: { repositoryId: repo.id } });
    const analysed = await base44.entities.SourceFile.filter({ repository_id: repo.id }, { limit: 200 });
    return { repo, files, analysed: analysed.items };
  },
  component: RepositoryPage,
});

function RepositoryPage() {
  const { repo, files, analysed } = Route.useLoaderData();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [busyPath, setBusyPath] = useState(null);
  const [error, setError] = useState("");

  const readyByPath = useMemo(() => {
    const map = new Map();
    analysed.forEach((f) => {
      if (f.analysis_status === "ready") map.set(f.path, f);
    });
    return map;
  }, [analysed]);

  const visible = useMemo(() => {
    const list = repo.provider === "paste" ? analysed.map((f) => ({ path: f.path, language: f.language })) : files;
    const q = query.trim().toLowerCase();
    return q ? list.filter((f) => f.path.toLowerCase().includes(q)) : list;
  }, [files, analysed, repo.provider, query]);

  const open = async (file) => {
    const existing = readyByPath.get(file.path);
    if (existing) {
      navigate({ to: "/analysis/$fileId/code", params: { fileId: existing.id } });
      return;
    }
    setBusyPath(file.path);
    setError("");
    try {
      const { fileId } = await analyzeFile({
        data: { repositoryId: repo.id, path: file.path, language: file.language },
      });
      navigate({ to: "/analysis/$fileId/code", params: { fileId } });
    } catch (e) {
      setError(e?.message || "This file could not be analysed.");
    } finally {
      setBusyPath(null);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <AppHeader repository={repo} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-7 sm:px-6">
        <Link
          to="/"
          className="mb-4 inline-flex items-center gap-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All repositories
        </Link>

        <h1 className="font-mono text-[18px] font-semibold tracking-tight">
          {repo.owner}/{repo.name}
        </h1>
        <p className="mt-1 text-[12.5px] text-muted-foreground">
          {repo.provider === "paste" ? "Pasted code" : `Branch ${repo.branch}`} · {visible.length} analysable files
          {repo.description ? ` · ${repo.description}` : ""}
        </p>

        <div className="mt-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a file…"
              className="h-9 pl-8 text-[12.5px]"
            />
          </div>
        </div>

        {error ? (
          <p className="mt-3 flex items-start gap-1.5 rounded-md bg-destructive/8 px-2.5 py-2 text-[12px] leading-relaxed text-destructive">
            <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" /> {error}
          </p>
        ) : null}

        <div className="mt-3 overflow-hidden rounded-xl border border-border bg-card">
          {visible.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <p className="text-[13px] font-medium text-foreground">No analysable files here</p>
              <p className="mx-auto mt-1 max-w-sm text-[12px] leading-relaxed text-muted-foreground">
                Bloat AI reads source files in supported languages. Try another repository, or paste code directly.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {visible.map((file) => {
                const done = readyByPath.get(file.path);
                const isBusy = busyPath === file.path;
                return (
                  <li key={file.path}>
                    <button
                      type="button"
                      onClick={() => open(file)}
                      disabled={!!busyPath}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-secondary/60 disabled:opacity-60"
                    >
                      {isBusy ? (
                        <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-primary" />
                      ) : done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      ) : (
                        <FileCode2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      )}
                      <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-foreground/85">
                        {file.path}
                      </span>
                      <span className="shrink-0 text-[10.5px] uppercase tracking-wide text-muted-foreground">
                        {isBusy ? "annotating…" : done ? "open" : file.language || ""}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
