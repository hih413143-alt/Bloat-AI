
import { cn } from "@/lib/utils";
import { Check, Minus, X } from "lucide-react";

const IMPACT = {
  high: "bg-rose-50 text-rose-700",
  medium: "bg-amber-50 text-amber-700",
  low: "bg-sky-50 text-sky-700",
};

export default function ImproveView({ suggestions = [], onStatus }) {
  if (!suggestions.length) {
    return (
      <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border bg-card p-8 text-center">
        <p className="max-w-xs text-[13px] text-muted-foreground">
          No improvement proposals for this file yet.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full space-y-3 overflow-y-auto scrollbar-thin pr-1">
      {suggestions.map((s, i) => (
        <div
          key={s.id}
          className="animate-in-up rounded-xl border border-border bg-card p-4"
          style={{ animationDelay: `${i * 50}ms` }}
        >
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded bg-secondary px-1.5 py-px font-mono text-[10.5px] tabular-nums text-muted-foreground">
              lines {s.original_range}
            </span>
            {s.impact ? (
              <span className={cn("rounded px-1.5 py-px text-[10.5px] font-medium capitalize", IMPACT[s.impact])}>
                {s.impact} impact
              </span>
            ) : null}
            {s.status && s.status !== "pending" ? (
              <span className="rounded bg-secondary px-1.5 py-px text-[10.5px] font-medium capitalize text-muted-foreground">
                {s.status}
              </span>
            ) : null}
            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={() => onStatus?.(s, "accepted")}
                className="flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-1 text-[11px] font-medium text-white transition-opacity hover:opacity-90"
              >
                <Check className="h-3 w-3" strokeWidth={3} /> Accept
              </button>
              <button
                type="button"
                onClick={() => onStatus?.(s, "rejected")}
                className="flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="h-3 w-3" strokeWidth={3} /> Reject
              </button>
              <button
                type="button"
                onClick={() => onStatus?.(s, "follow_up")}
                className="flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <Minus className="h-3 w-3" strokeWidth={3} /> Follow up
              </button>
            </div>
          </div>

          <p className="mb-3 text-[13.5px] font-semibold tracking-tight text-foreground">{s.title}</p>

          <div className="grid gap-2 md:grid-cols-2">
            <div className="min-w-0 rounded-lg border border-border bg-rose-50/40 p-2.5">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-rose-700/70">Original</p>
              <pre className="overflow-x-auto whitespace-pre font-mono text-[11.5px] leading-relaxed text-foreground/80 scrollbar-thin">
                {s.original_code}
              </pre>
            </div>
            <div className="min-w-0 rounded-lg border border-emerald-200 bg-emerald-50/50 p-2.5">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-700/80">Proposed</p>
              <pre className="overflow-x-auto whitespace-pre font-mono text-[11.5px] leading-relaxed text-foreground/80 scrollbar-thin">
                {s.proposed_code}
              </pre>
            </div>
          </div>

          <p className="mt-2.5 text-[12.5px] leading-relaxed text-muted-foreground">{s.rationale}</p>
        </div>
      ))}
    </div>
  );
}
