import React from "react";
import { Stack } from "expo-router";
import { useCustomTheme } from "@/lib/colorThemes";
import {
  movieDetailGetId,
  movieDetailImageModalOptions,
  movieDetailScreenOptions,
} from "@/components/movies/details/movieDetailScreenOptions";
import { personScreenGetId, personScreenOptions } from "@/components/person/personRoutes";

export const unstable_settings = {
  anchor: "index",
};

const LineupsLayout = () => {
  const { colors } = useCustomTheme();
  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen
        name="index"
        options={{
          title: "Lineups",
          // The rows scroll under the bar, so iOS 26 can draw its glass buttons and edge fade
          headerTransparent: true,
          headerLargeTitleEnabled: true,
          headerLargeTitleStyle: { color: colors.text },
        }}
      />
      <Stack.Screen
        name="lineup/[lineupId]"
        options={{
          title: "",
          headerTransparent: true,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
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

export default LineupsLayout;
