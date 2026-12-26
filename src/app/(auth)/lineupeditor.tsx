import { useLocalSearchParams } from "expo-router";
import LineupEditor from "@/components/settings/lineups/LineupEditor";

const LineupEditorRoute = () => {
  const { lineupId, showId } = useLocalSearchParams<{ lineupId?: string; showId?: string }>();
  return <LineupEditor lineupId={lineupId} showId={showId ? Number(showId) : undefined} />;
};

export default LineupEditorRoute;
