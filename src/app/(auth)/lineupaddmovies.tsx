import { useLocalSearchParams } from "expo-router";
import LineupMoviePicker from "@/components/lineups/LineupMoviePicker";

const LineupAddMoviesRoute = () => {
  const { lineupId } = useLocalSearchParams<{ lineupId: string }>();
  return <LineupMoviePicker lineupId={lineupId} />;
};

export default LineupAddMoviesRoute;
