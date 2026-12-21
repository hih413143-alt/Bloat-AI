
import { cn } from "@/lib/utils";
import { Check, Circle, CircleDot, GraduationCap } from "lucide-react";

const PRIORITY = { high: "text-rose-600", medium: "text-amber-600", low: "text-sky-600" };

export default function ChecklistView({ items = [], skills = [], onToggleItem, onLearnSkill }) {
  return (
    <div className="grid h-full min-h-0 gap-4 overflow-y-auto scrollbar-thin lg:grid-cols-[1.35fr_1fr]">
      <section className="min-w-0">
        <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Refactoring checklist
        </h3>
        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-6 text-center text-[12.5px] text-muted-foreground">
            Accept an improvement to add it here as a task.
          </div>
        ) : (
          <ul className="space-y-1.5">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-start gap-2.5 rounded-lg border border-border bg-card p-3 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onToggleItem?.(item)}
                  className={cn(
                    "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                    item.status === "done"
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-border hover:border-foreground/40"
                  )}
                >
                  {item.status === "done" ? <Check className="h-2.5 w-2.5" strokeWidth={4} /> : null}
                </button>
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "text-[12.5px] leading-snug text-foreground/85",
                      item.status === "done" && "text-muted-foreground line-through"
                    )}
                  >
                    {item.task_text}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-[10.5px] text-muted-foreground">
                    <span className={cn("font-medium capitalize", PRIORITY[item.priority])}>{item.priority}</span>
                    {item.reviewer ? (
                      <>
                        <span className="text-border">·</span>
                        <span>{item.reviewer}</span>
                      </>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="min-w-0">
        <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          <GraduationCap className="h-3.5 w-3.5" /> Skills to prevent repeats
        </h3>
        {skills.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-6 text-center text-[12.5px] text-muted-foreground">
            Recommended skills appear with each analysis.
          </div>
        ) : (
          <ul className="space-y-1.5">
            {skills.map((skill) => (
              <li key={skill.id} className="rounded-lg border border-border bg-card p-3">
                <div className="mb-1 flex items-start gap-2">
                  <p className="flex-1 text-[12.5px] font-semibold leading-snug text-foreground">{skill.title}</p>
                  <button
                    type="button"
                    onClick={() => onLearnSkill?.(skill)}
                    className={cn(
                      "flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[10.5px] font-medium transition-colors",
                      skill.learning_status === "learned"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-secondary text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {skill.learning_status === "learned" ? (
                      <CircleDot className="h-2.5 w-2.5" strokeWidth={3} />
                    ) : (
                      <Circle className="h-2.5 w-2.5" strokeWidth={3} />
                    )}
                    {skill.learning_status === "learned" ? "Learned" : "Mark learned"}
                  </button>
                </div>
                <p className="text-[12px] leading-relaxed text-muted-foreground">{skill.description}</p>
                {skill.related_finding ? (
                  <p className="mt-1.5 border-l-2 border-border pl-2 text-[11px] italic text-muted-foreground/80">
                    {skill.related_finding}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
