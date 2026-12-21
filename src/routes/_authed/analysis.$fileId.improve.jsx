
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { analysisRouteApi } from "@/lib/analysisRoute";
import ImproveView from "@/components/workspace/ImproveView";

export const Route = createFileRoute("/_authed/analysis/$fileId/improve")({
  ssr: false,
  component: ImproveTab,
});

function ImproveTab() {
  const { file, suggestions, checklist } = analysisRouteApi.useLoaderData();
  const router = useRouter();

  const setStatus = async (suggestion, status) => {
    await base44.entities.ImprovementSuggestion.update(suggestion.id, { status });
    if (status === "accepted" && !checklist.some((c) => c.suggestion_id === suggestion.id)) {
      await base44.entities.ChecklistItem.create({
        source_file_id: file.id,
        suggestion_id: suggestion.id,
        task_text: suggestion.title,
        priority: suggestion.impact || "medium",
        status: "open",
        notes: suggestion.original_range ? `Lines ${suggestion.original_range}` : "",
      });
    }
    await router.invalidate();
  };

  return <ImproveView suggestions={suggestions} onStatus={setStatus} />;
}
