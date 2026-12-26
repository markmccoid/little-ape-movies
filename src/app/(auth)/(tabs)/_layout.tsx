import React from "react";
import { NativeTabs } from "expo-router/native-tabs";
import { useCustomTheme } from "@/lib/colorThemes";

export const unstable_settings = {
  // Ensure any route can link back to `/`
  anchor: "lineups",
};

// System tab bar (UITabBarController): Liquid Glass on iOS 26+, shrinks while
// scrolling down, and Add Movie is the system search tab placed on its own.
const Layout = () => {
  const { colors } = useCustomTheme();
  return (
    <NativeTabs tintColor={colors.primary} minimizeBehavior="onScrollDown">
      <NativeTabs.Trigger name="lineups">
        <NativeTabs.Trigger.Icon
          sf={{ default: "rectangle.stack", selected: "rectangle.stack.fill" }}
        />
        <NativeTabs.Trigger.Label>Lineups</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="movies">
        <NativeTabs.Trigger.Icon sf={{ default: "film", selected: "film.fill" }} />
        <NativeTabs.Trigger.Label>Movies</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="search" role="search">
        <NativeTabs.Trigger.Icon sf="plus.magnifyingglass" />
        <NativeTabs.Trigger.Label>Add Movie</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
};

export default Layout;
