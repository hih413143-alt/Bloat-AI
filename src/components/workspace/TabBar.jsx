
import { Link } from "@tanstack/react-router";

export const NODE_TINTS = [
  { bg: "bg-indigo-50", ring: "ring-indigo-200", dot: "bg-indigo-400", text: "text-indigo-700", bar: "bg-indigo-400" },
  { bg: "bg-teal-50", ring: "ring-teal-200", dot: "bg-teal-400", text: "text-teal-700", bar: "bg-teal-400" },
  { bg: "bg-amber-50", ring: "ring-amber-200", dot: "bg-amber-400", text: "text-amber-700", bar: "bg-amber-400" },
  { bg: "bg-rose-50", ring: "ring-rose-200", dot: "bg-rose-400", text: "text-rose-700", bar: "bg-rose-400" },
  { bg: "bg-sky-50", ring: "ring-sky-200", dot: "bg-sky-400", text: "text-sky-700", bar: "bg-sky-400" },
  { bg: "bg-violet-50", ring: "ring-violet-200", dot: "bg-violet-400", text: "text-violet-700", bar: "bg-violet-400" },
];

export function tint(index) {
  return NODE_TINTS[index % NODE_TINTS.length];
}

export default function TabBar({ tabs, active, onChange }) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto scrollbar-thin">
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        const className = `group relative flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors ${
          isActive
            ? "bg-foreground text-background"
            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
        }`;
        const inner = (
          <>
            {tab.icon ? <tab.icon className="h-3.5 w-3.5" strokeWidth={2} /> : null}
            <span>{tab.label}</span>
            {tab.count != null && tab.count > 0 ? (
              <span
                className={`rounded-full px-1.5 py-px text-[10px] font-semibold tabular-nums ${
                  isActive ? "bg-background/20 text-background" : "bg-secondary text-muted-foreground"
                }`}
              >
                {tab.count}
              </span>
            ) : null}
          </>
        );

        if (tab.to) {
          return (
            <Link key={tab.key} to={tab.to} params={tab.params} className={className}>
              {inner}
            </Link>
          );
        }
        return (
          <button key={tab.key} type="button" onClick={() => onChange?.(tab.key)} className={className}>
            {inner}
          </button>
        );
      })}
    </div>
  );
}
