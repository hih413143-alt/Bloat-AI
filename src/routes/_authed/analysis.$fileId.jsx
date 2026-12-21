
import { createFileRoute, Link, notFound, Outlet, useLocation } from "@tanstack/react-router";
import { getAnalysis } from "@/lib/server-fns";
import { analysisRouteApi } from "@/lib/analysisRoute";
import AppHeader from "@/components/workspace/AppHeader";
import TabBar from "@/components/workspace/TabBar";
import { ArrowLeft, Code2, ListChecks, MessageSquare, Network, Wand2 } from "lucide-react";

export const Route = createFileRoute("/_authed/analysis/$fileId")({
  ssr: false,
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData?.file ? `${loaderData.file.path} — Bloat AI` : "Analysis — Bloat AI" }],
  }),
  loader: async ({ params }) => {
    const data = await getAnalysis({ data: { fileId: params.fileId } });
    if (!data) throw notFound();
    return data;
  },
  component: AnalysisLayout,
});

function AnalysisLayout() {
  const { file, repository, suggestions, checklist } = analysisRouteApi.useLoaderData();
  const pathname = useLocation().pathname;

  const tabs = [
    { key: "chat", label: "Chat", icon: MessageSquare, to: "/analysis/$fileId", params: { fileId: file.id } },
    { key: "code", label: "View Code", icon: Code2, to: "/analysis/$fileId/code", params: { fileId: file.id } },
    { key: "map", label: "Mind Map", icon: Network, to: "/analysis/$fileId/map", params: { fileId: file.id } },
    {
      key: "improve",
      label: "Improve",
      icon: Wand2,
      to: "/analysis/$fileId/improve",
      params: { fileId: file.id },
      count: suggestions.filter((s) => s.status === "pending").length,
    },
    {
      key: "checklist",
      label: "Checklist",
      icon: ListChecks,
      to: "/analysis/$fileId/checklist",
      params: { fileId: file.id },
      count: checklist.filter((c) => c.status !== "done").length,
    },
  ];

  const segment = pathname.split("/")[3] || "";
  const active = ["code", "map", "improve", "checklist"].includes(segment) ? segment : "chat";

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
      <AppHeader repository={repository} file={file} />

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-56 shrink-0 flex-col border-r border-border bg-card lg:flex">
          <div className="border-b border-border px-3 py-2.5">
            {repository ? (
              <Link
                to="/repository/$repositoryId"
                params={{ repositoryId: repository.id }}
                className="inline-flex items-center gap-1.5 text-[11.5px] text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="h-3 w-3" /> {repository.name}
              </Link>
            ) : (
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-[11.5px] text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="h-3 w-3" /> Repositories
              </Link>
            )}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto scrollbar-thin px-3 py-3">
            <p className="mb-1 break-all font-mono text-[11px] leading-snug text-foreground/80">{file.path}</p>
            <div className="mb-3 flex flex-wrap gap-1.5 text-[10.5px] text-muted-foreground">
              <span className="rounded bg-secondary px-1.5 py-px">{file.language || "text"}</span>
              <span className="rounded bg-secondary px-1.5 py-px tabular-nums">{file.line_count || 0} lines</span>
            </div>
            {file.summary ? (
              <p className="text-[11.5px] leading-relaxed text-muted-foreground">{file.summary}</p>
            ) : null}
            {file.error_message ? (
              <p className="mt-2 rounded bg-amber-50 px-2 py-1.5 text-[11px] leading-relaxed text-amber-700">
                {file.error_message}
              </p>
            ) : null}
          </div>
          <div className="border-t border-border px-3 py-2.5 text-[10.5px] text-muted-foreground">
            Suggestions never change your repository.
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">
          <div className="shrink-0 border-b border-border bg-card px-3 py-2">
            <TabBar tabs={tabs} active={active} />
          </div>
          <div className="min-h-0 flex-1 overflow-hidden p-3 sm:p-4">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
