import React, { useEffect } from "react";
import { useLocalSearchParams, useNavigation, type NativeStackNavigationOptions } from "expo-router";
import MovieDetailsContainer from "@/components/movies/details/MovieDetailsContainer";
import { View, Text, Image, Dimensions } from "react-native";
import { useShow } from "@/store/store.shows";
import MDPosterBackground from "@/components/movies/details/MDPosterBackground";
import { useMovieDetailData } from "@/store/dataHooks";
import MDImageDescRow from "@/components/movies/details/MDImageDescRow";
const { width, height: screenHeight } = Dimensions.get("window");

const MovieDetailSearch = () => {
  // Local, not global: global params follow whichever route is focused, so while a
  // person or another movie is pushed on top, this hidden screen would lose its showId
  // and re-render blank, then rebuild when the user comes back.
  const { showId } = useLocalSearchParams<{ showId: string }>();
  const { data: savedMovie } = useShow(parseInt(showId));
  const storedMovie = savedMovie ?? undefined;

  const { movieDetails, isLoading, isError } = useMovieDetailData(parseInt(showId));
  const [shouldRender, setShouldRender] = React.useState(false);
  const navigation = useNavigation();

  // Title shows in the transparent header; set it once the movie's title is known.
  const title = storedMovie?.title || movieDetails?.title || "";
  useEffect(() => {
    const options: NativeStackNavigationOptions = { title };
    navigation.setOptions(options);
  }, [title]);

  useEffect(() => {
    requestAnimationFrame(() => {
      setShouldRender(true);
    });
  }, []);

  return (
    <View className="flex-1" style={{ minHeight: screenHeight }}>
      <MDPosterBackground
        posterURL={storedMovie?.posterURL || movieDetails?.posterURL}
        storedColors={storedMovie?.posterColors}
      />
      <View className="opacity-0 h-0">
        <MDImageDescRow
          movieDetails={movieDetails}
          storedMovie={storedMovie}
          existsInSaved={!!storedMovie?.existsInSaved}
          detailsFailed={isError}
        />
      </View>
      {shouldRender && <MovieDetailsContainer movieId={parseInt(showId, 10)} />}
    </View>
  );

  // - Title is set in MovieDetailsContainer useFocusEffect()
  // if (!isLoading && !omdbLoading) {
  //   return <MovieDetailsContainer movieId={parseInt(showId, 10)} />;
  // }
};

export default MovieDetailSearch;
