
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { analysisRouteApi } from "@/lib/analysisRoute";
import CodeView from "@/components/workspace/CodeView";
import AnnotationList from "@/components/workspace/AnnotationList";

export const Route = createFileRoute("/_authed/analysis/$fileId/code")({
  ssr: false,
  validateSearch: (search) => ({
    from: search.from ? Number(search.from) : undefined,
    to: search.to ? Number(search.to) : undefined,
  }),
  component: CodeTab,
});

function CodeTab() {
  const { file, annotations } = analysisRouteApi.useLoaderData();
  const { from, to } = Route.useSearch();
  const [activeRange, setActiveRange] = useState(
    from ? { start_line: from, end_line: to || from } : null
  );

  return (
    <div className="grid h-full min-h-0 gap-3 lg:grid-cols-[1.65fr_1fr]">
      <CodeView
        code={file.content || ""}
        annotations={annotations}
        activeRange={activeRange}
        onSelectRange={setActiveRange}
      />
      <AnnotationList annotations={annotations} activeRange={activeRange} onSelectRange={setActiveRange} />
    </div>
  );
}
