
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Check, Copy, Download, FileCode2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { entitySchemas } from "@/lib/entitySchemas";

const FILES = import.meta.glob(
  [
    "/src/**/*.{js,jsx,css}",
    "!/src/**/*.server.js",
    "/package.json",
    "/tailwind.config.js",
    "/vite.config.js",
  ],
  { query: "?raw", import: "default", eager: true }
);

export const Route = createFileRoute("/_authed/source")({
  ssr: false,
  head: () => ({ meta: [{ title: "Source code — Bloat AI" }] }),
  component: SourcePage,
});

const bytes = (n) => (n < 1024 ? `${n} B` : `${Math.round(n / 1024)} KB`);

function SourcePage() {
  const entries = useMemo(() => {
    const list = Object.entries(FILES).map(([path, content]) => ({
      path: path.replace(/^\//, ""),
      content: String(content),
    }));
    Object.entries(entitySchemas).forEach(([path, content]) => list.push({ path, content }));
    return list.sort((a, b) => a.path.localeCompare(b.path));
  }, []);

  const bundle = useMemo(
    () => entries.map((f) => `===== ${f.path} =====\n\n${f.content.trimEnd()}\n`).join("\n"),
    [entries]
  );

  const [copied, setCopied] = useState(false);

  const download = () => {
    const blob = new Blob([bundle], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "bloat-ai-source.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(bundle);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-1 flex items-center gap-2">
        <FileCode2 className="h-4 w-4 text-muted-foreground" strokeWidth={2} />
        <h1 className="text-[17px] font-semibold tracking-tight text-foreground">App source</h1>
      </div>
      <p className="text-[13px] leading-relaxed text-muted-foreground">
        Every file in one text file — {entries.length} files, {bytes(new Blob([bundle]).size)}. Each
        file starts with a <code className="font-mono text-[11.5px]">===== path =====</code> line.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={download}>
          <Download className="mr-1.5 h-3.5 w-3.5" /> Download all
        </Button>
        <Button size="sm" variant="outline" onClick={copy}>
          {copied ? (
            <Check className="mr-1.5 h-3.5 w-3.5" />
          ) : (
            <Copy className="mr-1.5 h-3.5 w-3.5" />
          )}
          {copied ? "Copied" : "Copy all"}
        </Button>
      </div>

      <div className="mt-5 rounded-xl border border-border bg-card p-3">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Included files
        </p>
        <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
          {entries.map((f) => (
            <li key={f.path} className="flex items-center justify-between gap-2 font-mono text-[11.5px]">
              <span className="truncate text-foreground/75">{f.path}</span>
              <span className="shrink-0 tabular-nums text-muted-foreground">
                {bytes(new Blob([f.content]).size)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-muted-foreground">
        This is the app's own code. Sign-in, the database and the AI calls run on Base44's backend, so
        the files alone won't run as a standalone project without replacing those pieces.
      </p>
    </div>
  );
}
