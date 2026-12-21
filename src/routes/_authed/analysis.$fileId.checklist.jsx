
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { analysisRouteApi } from "@/lib/analysisRoute";
import ChecklistView from "@/components/workspace/ChecklistView";

export const Route = createFileRoute("/_authed/analysis/$fileId/checklist")({
  ssr: false,
  component: ChecklistTab,
});

function ChecklistTab() {
  const { checklist, skills } = analysisRouteApi.useLoaderData();
  const router = useRouter();

  const toggleItem = async (item) => {
    await base44.entities.ChecklistItem.update(item.id, {
      status: item.status === "done" ? "open" : "done",
    });
    await router.invalidate();
  };

  const toggleSkill = async (skill) => {
    await base44.entities.RecommendedSkill.update(skill.id, {
      learning_status: skill.learning_status === "learned" ? "not_started" : "learned",
    });
    await router.invalidate();
  };

  return (
    <ChecklistView
      items={checklist}
      skills={skills}
      onToggleItem={toggleItem}
      onLearnSkill={toggleSkill}
    />
  );
}
