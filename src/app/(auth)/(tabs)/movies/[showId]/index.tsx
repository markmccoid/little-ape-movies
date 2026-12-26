import React, { useEffect } from "react";
import { useLocalSearchParams, useNavigation, type NativeStackNavigationOptions } from "expo-router";
import MovieDetailsContainer from "@/components/movies/details/MovieDetailsContainer";
import { View, Text, Image, Dimensions, ScrollView } from "react-native";
import { useShow } from "@/store/store.shows";
import MDPosterBackground from "@/components/movies/details/MDPosterBackground";
import MDImageDescRow from "@/components/movies/details/MDImageDescRow";
import { useMovieDetailData } from "@/store/dataHooks";
const { width, height: screenHeight } = Dimensions.get("window");

const MovieDetailMovies = () => {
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

      {/* <MovieDetailsContainer movieId={parseInt(showId, 10)} /> */}
      {shouldRender && <MovieDetailsContainer movieId={parseInt(showId, 10)} />}
    </View>
  );
};

export default MovieDetailMovies;
