import React from "react";
import { Stack } from "expo-router";
import { useCustomTheme } from "@/lib/colorThemes";

// Puts Settings beneath a screen pushed with `withAnchor`, so Back has somewhere to go
export const unstable_settings = {
  anchor: "index",
};

const SettingsLayout = () => {
  const { colors } = useCustomTheme();
  return (
    <Stack
      screenOptions={{
        // iOS 26+ defaults to a transparent Liquid Glass header and lays the
        // screen underneath it. Keep the bar opaque so settings start below it.
        headerTransparent: false,
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: "Settings",
        }}
      />
      <Stack.Screen name="lineups" options={{ title: "Lineups" }} />
      <Stack.Screen name="tagsroute" options={{ title: "Tags" }} />
      <Stack.Screen
        name="savedfiltersroute"
        options={{
          title: "Saved Filters",
        }}
      />
      <Stack.Screen
        name="quicksortroute"
        options={{
          title: "Quick Sorts",
        }}
      />
    </Stack>
  );
};

export default SettingsLayout;
