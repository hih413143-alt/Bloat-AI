
import { cn } from "@/lib/utils";
import { tint } from "@/components/workspace/TabBar";
import { Braces, CornerDownRight, Repeat, ShieldAlert, Undo2 } from "lucide-react";

const KIND_ICON = {
  function: Braces,
  block: CornerDownRight,
  loop: Repeat,
  guard: ShieldAlert,
  return: Undo2,
};

export default function AnnotationList({ annotations = [], activeRange, onSelectRange }) {
  if (!annotations.length) {
    return (
      <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border bg-card p-6 text-center">
        <p className="max-w-[220px] text-[13px] text-muted-foreground">
          No annotations yet. Run an analysis to explain every line and function.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-2 overflow-y-auto scrollbar-thin pr-1">
      {annotations.map((a, i) => {
        const t = tint(i);
        const Icon = KIND_ICON[a.kind] || CornerDownRight;
        const active =
          activeRange && activeRange.start_line === a.start_line && activeRange.end_line === a.end_line;

        return (
          <button
            key={`${a.start_line}-${a.end_line}-${i}`}
            type="button"
            onClick={() => onSelectRange?.(a)}
            className={cn(
              "animate-in-fade rounded-lg border p-3 text-left transition-all hover:-translate-y-px hover:shadow-sm",
              active ? "border-foreground/25 bg-card shadow-sm" : "border-border bg-card"
            )}
          >
            <div className="mb-1.5 flex items-center gap-2">
              <span className={cn("flex h-5 w-5 items-center justify-center rounded", t.bg, t.text)}>
                <Icon className="h-3 w-3" strokeWidth={2.2} />
              </span>
              <span className="rounded bg-secondary px-1.5 py-px font-mono text-[10.5px] font-medium tabular-nums text-muted-foreground">
                {a.start_line === a.end_line ? `line ${a.start_line}` : `lines ${a.start_line}–${a.end_line}`}
              </span>
              <span className="ml-auto truncate font-mono text-[10.5px] text-muted-foreground/80">
                {a.function_name}
              </span>
            </div>
            <span className="block text-[12.5px] leading-relaxed text-foreground/80">{a.explanation}</span>
          </button>
        );
      })}
    </div>
  );
}
