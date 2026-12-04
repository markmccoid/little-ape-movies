import { View, Text } from "react-native";
import React from "react";
import { Stack } from "expo-router";
import {
  movieDetailGetId,
  movieDetailImageModalOptions,
  useMovieDetailScreenOptions,
} from "@/components/movies/details/movieDetailScreenOptions";

export const unstable_settings = {
  initialRouteName: "index",
};

const SearchLayout = () => {
  const movieDetailOptions = useMovieDetailScreenOptions();
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Search" }} />
      <Stack.Screen
        name="[showId]/index"
        options={movieDetailOptions}
        getId={movieDetailGetId}
      />
      <Stack.Screen name="[showId]/detailimagemodal" options={movieDetailImageModalOptions} />

      <Stack.Screen name="personmovies/[personId]" />
    </Stack>
  );
};

export default SearchLayout;
