import { View } from "react-native";
import React from "react";
import { useCustomTheme } from "@/lib/colorThemes";

/**
 * Translucent "glass" fill shared by every data group on the movie detail page
 * (image row, ratings, details, tags, and the collapsible section bars), so the
 * poster-colored background shows through them evenly.
 */
export const useDetailPanelColors = () => {
  const { dark } = useCustomTheme();
  return dark
    ? { panel: "#0000004d", bar: "#00000040", border: "#ffffff26" }
    : { panel: "#ffffff40", bar: "#ffffff33", border: "#00000026" };
};

const MDBackground = () => {
  const { panel } = useDetailPanelColors();
  return (
    <View
      style={{
        backgroundColor: panel,
        borderRadius: 10,
        shadowColor: "#000000",
        shadowOffset: {
          width: 0,
          height: 0,
        },
        shadowOpacity: 0.25,
        shadowRadius: 2,
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        position: "absolute",
      }}
    />
  );
};

export default MDBackground;
