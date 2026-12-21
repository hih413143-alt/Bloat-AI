
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { tint } from "@/components/workspace/TabBar";

/**
 * Renders source code with line numbers, tinted grouped ranges and an
 * inline annotation rail. Purely presentational.
 */
export default function CodeView({ code, annotations = [], activeRange, onSelectRange }) {
  const [hovered, setHovered] = useState(null);
  const lines = useMemo(() => (code || "").split("\n"), [code]);

  const coverage = useMemo(() => {
    const map = new Array(lines.length + 1).fill(null);
    annotations.forEach((a, i) => {
      for (let l = a.start_line; l <= Math.min(a.end_line, lines.length); l += 1) {
        if (!map[l]) map[l] = { index: i, annotation: a };
      }
    });
    return map;
  }, [annotations, lines.length]);

  const isActive = (a) =>
    activeRange && activeRange.start_line === a.start_line && activeRange.end_line === a.end_line;

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
          <span className="font-mono">{lines.length}</span> lines
          <span className="text-border">·</span>
          <span className="font-mono">{annotations.length}</span> annotated groups
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {annotations.slice(0, 6).map((a, i) => {
            const t = tint(i);
            return (
              <button
                key={`${a.start_line}-${a.end_line}-${i}`}
                type="button"
                onMouseEnter={() => setHovered(a)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => onSelectRange?.(a)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium transition-all",
                  isActive(a) ? "bg-foreground text-background" : `${t.bg} ${t.text} hover:brightness-95`
                )}
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", t.dot)} />
                {a.start_line === a.end_line ? `L${a.start_line}` : `${a.start_line}–${a.end_line}`}
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto scrollbar-thin">
        <table className="w-full border-collapse font-mono text-[12.5px] leading-[1.65]">
          <tbody>
            {lines.map((line, idx) => {
              const lineNo = idx + 1;
              const cover = coverage[lineNo];
              const t = cover ? tint(cover.index) : null;
              const active = cover && isActive(cover.annotation);
              const highlighted = hovered && cover && hovered === cover.annotation;

              return (
                <tr
                  key={lineNo}
                  className={cn(
                    "group transition-colors",
                    t && t.bg,
                    highlighted && "brightness-[0.97]",
                    active && "ring-1 ring-inset ring-foreground/20"
                  )}
                >
                  <td className="w-12 select-none border-r border-border/60 px-2 text-right align-top text-[11px] tabular-nums text-muted-foreground/70">
                    {lineNo}
                  </td>
                  <td className="w-1 align-top p-0">
                    {t ? <div className={cn("h-full min-h-[1.65em] w-1", t.bar)} /> : null}
                  </td>
                  <td className="whitespace-pre px-3 align-top text-foreground/90">
                    {line || " "}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
