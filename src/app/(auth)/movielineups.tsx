import { useLocalSearchParams } from "expo-router";
import MovieLineupsSheet from "@/components/lineups/MovieLineupsSheet";

const MovieLineupsRoute = () => {
  const { showId } = useLocalSearchParams<{ showId: string }>();
  return <MovieLineupsSheet showId={Number(showId)} />;
};

export default MovieLineupsRoute;
