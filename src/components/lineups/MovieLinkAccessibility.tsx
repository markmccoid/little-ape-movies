import { router } from "expo-router";
import React, { type PropsWithChildren } from "react";
import { View } from "react-native";

type Props = PropsWithChildren<{ showId: number; label: string; disabled?: boolean }>;

//~ expo-router's zoom link hides its content from VoiceOver, so this view around it
//~ is the element VoiceOver finds and opens.
const MovieLinkAccessibility = ({ showId, label, disabled = false, children }: Props) => (
  <View
    accessible
    accessibilityRole="link"
    accessibilityLabel={label}
    accessibilityState={{ disabled }}
    onAccessibilityTap={() => {
      if (!disabled) {
        router.push({ pathname: "/lineups/[showId]", params: { showId: String(showId) } });
      }
    }}
  >
    {children}
  </View>
);

export default MovieLinkAccessibility;
