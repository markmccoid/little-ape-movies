import React from "react";
import { NativeTabs } from "expo-router/native-tabs";
import { useCustomTheme } from "@/lib/colorThemes";

export const unstable_settings = {
  // Ensure any route can link back to `/`
  initialRouteName: "home",
};

// System tab bar (UITabBarController): Liquid Glass on iOS 26+, shrinks while
// scrolling down, and Search is the system search tab placed on its own.
const Layout = () => {
  const { colors } = useCustomTheme();
  return (
    <NativeTabs tintColor={colors.primary} minimizeBehavior="onScrollDown">
      <NativeTabs.Trigger name="home">
        <NativeTabs.Trigger.Icon sf={{ default: "film", selected: "film.fill" }} />
        <NativeTabs.Trigger.Label>Movies</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="search" role="search">
        <NativeTabs.Trigger.Icon sf="magnifyingglass" />
        <NativeTabs.Trigger.Label>Search</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="tags">
        <NativeTabs.Trigger.Icon sf={{ default: "tag", selected: "tag.fill" }} />
        <NativeTabs.Trigger.Label>Tags</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
};

export default Layout;
