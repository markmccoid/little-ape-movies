import { useLocalSearchParams } from "expo-router";
import LineupGrid from "@/components/lineups/LineupGrid";

const LineupRoute = () => {
  const { lineupId } = useLocalSearchParams<{ lineupId: string }>();
  return <LineupGrid lineupId={lineupId} />;
};

export default LineupRoute;
