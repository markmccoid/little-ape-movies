import React from "react";
import { Stack } from "expo-router";
import NestedStackDrawerToggle from "@/components/common/NestedStackDrawerToggle";
import { useMovies } from "@/store/store.shows";
import {
  movieDetailGetId,
  movieDetailImageModalOptions,
  movieDetailScreenOptions,
} from "@/components/movies/details/movieDetailScreenOptions";
const HomeLayout = () => {
  const { filteredCount, isLoading } = useMovies();
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          // Transparent Liquid Glass header; the grid scrolls under it and
          // MoviesContainer insets its content (and the pull-down search) below it.
          headerTransparent: true,
          headerShadowVisible: false,
          headerShown: true,
          title: isLoading ? "Movies" : `${filteredCount} Movies`,
          headerLeft: () => <NestedStackDrawerToggle />,
        }}
      />
      <Stack.Screen
        name="[showId]/index"
        options={movieDetailScreenOptions}
        getId={movieDetailGetId}
      />
      <Stack.Screen name="[showId]/detailimagemodal" options={movieDetailImageModalOptions} />
      <Stack.Screen name="filtermodal" options={{ presentation: "modal", headerShown: false }} />
    </Stack>
  );
};

export default HomeLayout;
