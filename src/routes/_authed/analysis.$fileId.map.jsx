
import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { analysisRouteApi } from "@/lib/analysisRoute";
import MindMapView from "@/components/workspace/MindMapView";

export const Route = createFileRoute("/_authed/analysis/$fileId/map")({
  ssr: false,
  component: MapTab,
});

function MapTab() {
  const { file, nodes } = analysisRouteApi.useLoaderData();
  const [activeRange, setActiveRange] = useState(null);
  const navigate = useNavigate();

  const select = (range) => {
    setActiveRange(range);
    navigate({
      to: "/analysis/$fileId/code",
      params: { fileId: file.id },
      search: { from: range.start_line, to: range.end_line },
    });
  };

  return <MindMapView nodes={nodes} activeRange={activeRange} onSelectRange={select} />;
}
