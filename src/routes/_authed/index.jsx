
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import AppHeader from "@/components/workspace/AppHeader";
import ConnectRepository from "@/components/workspace/ConnectRepository";
import { ArrowUpRight, FileCode2, Github, Layers, Network } from "lucide-react";

export const Route = createFileRoute("/_authed/")({
  ssr: false,
  head: () => ({ meta: [{ title: "Repositories — Bloat AI" }] }),
  loader: async () => {
    const [repos, recent] = await Promise.all([
      base44.entities.Repository.list({ sort: "-updated_date", limit: 50 }),
      base44.entities.SourceFile.filter({ analysis_status: "ready" }, { sort: "-updated_date", limit: 6 }),
    ]);
    return { repos: repos.items, recent: recent.items };
  },
  component: HomePage,
});

function HomePage() {
  const { repos, recent } = Route.useLoaderData();
  const router = useRouter();

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <AppHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="animate-in-up">
          <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.02em] sm:text-[30px]">
            Read the whole file, line by line.
          </h1>
          <p className="mt-1.5 max-w-xl text-[13.5px] leading-relaxed text-muted-foreground">
            Bloat AI annotates every line and function, groups them into a mind map, then proposes the code you can
            delete — and the skills that stop the same bug coming back.
          </p>
        </div>

        <div className="mt-7 grid gap-4 lg:grid-cols-[1fr_320px]">
          <section className="animate-in-up" style={{ animationDelay: "60ms" }}>
            <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Start an analysis
            </h2>
            <ConnectRepository onDone={() => router.invalidate()} />
          </section>

          <aside className="animate-in-up space-y-2" style={{ animationDelay: "120ms" }}>
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              How the workspace is laid out
            </h2>
            {[
              { icon: FileCode2, title: "View Code", text: "Every line and function, paired with its annotation." },
              { icon: Network, title: "Mind Map", text: "Related ranges grouped, with how they connect." },
              { icon: Layers, title: "Improve", text: "Leaner replacements, side by side, with reasons." },
            ].map((item) => (
              <div key={item.title} className="flex gap-2.5 rounded-lg border border-border bg-card p-3">
                <item.icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-[12.5px] font-semibold tracking-tight text-foreground">{item.title}</p>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">{item.text}</p>
                </div>
              </div>
            ))}
          </aside>
        </div>

        {repos.length > 0 ? (
          <section className="mt-9 animate-in-up" style={{ animationDelay: "160ms" }}>
            <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Repositories
            </h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {repos.map((repo) => (
                <Link
                  key={repo.id}
                  to="/repository/$repositoryId"
                  params={{ repositoryId: repo.id }}
                  className="group flex items-start gap-2.5 rounded-lg border border-border bg-card p-3 transition-all hover:-translate-y-px hover:shadow-sm"
                >
                  <Github className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold tracking-tight text-foreground">
                      {repo.owner}/{repo.name}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                      {repo.provider === "paste" ? "pasted code" : repo.branch}
                    </p>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {recent.length > 0 ? (
          <section className="mt-8 animate-in-up" style={{ animationDelay: "200ms" }}>
            <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Recent analyses
            </h2>
            <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
              {recent.map((file) => (
                <Link
                  key={file.id}
                  to="/analysis/$fileId/code"
                  params={{ fileId: file.id }}
                  className="flex items-center gap-2.5 px-3 py-2.5 transition-colors hover:bg-secondary/60"
                >
                  <FileCode2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-foreground/85">
                    {file.path}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                    {file.line_count || 0} lines
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </main>
    </div>
  );
}
