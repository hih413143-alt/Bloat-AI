
import { cn } from "@/lib/utils";
import { tint } from "@/components/workspace/TabBar";
import { CornerDownRight } from "lucide-react";

function flatten(nodes) {
  const mapped = nodes.map((n) => ({
    ...n,
    id: n.node_key || n.id,
    parent: n.parent_key || n.parent || "",
    children: n.child_keys || n.children || [],
  }));
  const byId = new Map(mapped.map((n) => [n.id, n]));
  const ordered = [];
  const seen = new Set();
  const walk = (node, depth) => {
    if (!node || seen.has(node.id)) return;
    seen.add(node.id);
    ordered.push({ node, depth });
    node.children.forEach((childId) => walk(byId.get(childId), depth + 1));
  };
  mapped.filter((n) => !n.parent || !byId.has(n.parent)).forEach((n) => walk(n, 0));
  mapped.forEach((n) => walk(n, 0));
  return ordered;
}

export default function MindMapView({ nodes = [], activeRange, onSelectRange }) {
  if (!nodes.length) {
    return (
      <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border bg-card p-8 text-center">
        <p className="max-w-xs text-[13px] text-muted-foreground">
          The mind map appears after an analysis groups your code into related ranges.
        </p>
      </div>
    );
  }

  const rows = flatten(nodes);

  return (
    <div className="h-full overflow-y-auto scrollbar-thin">
      <div className="mx-auto max-w-3xl space-y-2 pb-6">
        {rows.map(({ node, depth }, i) => {
          const t = tint(i);
          const active =
            activeRange && activeRange.start_line === node.start_line && activeRange.end_line === node.end_line;

          return (
            <div key={node.id} className="animate-in-up" style={{ animationDelay: `${i * 40}ms` }}>
              <div className={cn("flex items-stretch", depth > 0 && "pl-6")}>
                {depth > 0 ? (
                  <div className="mr-3 flex w-4 shrink-0 items-start justify-center pt-4">
                    <CornerDownRight className="h-3.5 w-3.5 text-border" strokeWidth={2.5} />
                  </div>
                ) : null}
                <button
                  type="button"
                  onClick={() => onSelectRange?.({ start_line: node.start_line, end_line: node.end_line })}
                  className={cn(
                    "group flex-1 rounded-xl border bg-card p-4 text-left transition-all hover:-translate-y-px hover:shadow-md",
                    active ? "border-foreground/30 shadow-md" : "border-border"
                  )}
                >
                  <div className="mb-2 flex items-center gap-2">
                    <span className={cn("h-2 w-2 rounded-full", t.dot)} />
                    <span className="text-[13.5px] font-semibold tracking-tight text-foreground">
                      {node.label}
                    </span>
                    <span
                      className={cn(
                        "rounded px-1.5 py-px font-mono text-[10.5px] font-medium tabular-nums",
                        t.bg,
                        t.text
                      )}
                    >
                      {node.start_line === node.end_line
                        ? `L${node.start_line}`
                        : `L${node.start_line}–${node.end_line}`}
                    </span>
                  </div>
                  <span className="block text-[12.5px] leading-relaxed text-muted-foreground">
                    {node.description}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
