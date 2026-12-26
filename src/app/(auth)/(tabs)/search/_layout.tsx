import { View, Text } from "react-native";
import React from "react";
import { Stack } from "expo-router";
import {
  movieDetailGetId,
  movieDetailImageModalOptions,
  movieDetailScreenOptions,
} from "@/components/movies/details/movieDetailScreenOptions";
import { personScreenGetId, personScreenOptions } from "@/components/person/personRoutes";

export const unstable_settings = {
  initialRouteName: "index",
};

const SearchLayout = () => {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Add Movie" }} />
      <Stack.Screen
        name="[showId]/index"
        options={movieDetailScreenOptions}
        getId={movieDetailGetId}
      />
      <Stack.Screen name="[showId]/detailimagemodal" options={movieDetailImageModalOptions} />
      <Stack.Screen
        name="person/[personId]"
        options={personScreenOptions}
        getId={personScreenGetId}
      />
    </Stack>
  );
};

export default SearchLayout;
