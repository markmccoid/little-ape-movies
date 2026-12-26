import { router } from "expo-router";
import React, { type PropsWithChildren } from "react";
import { View } from "react-native";

type Props = PropsWithChildren<{ showId: number; label: string }>;

//~ expo-router's zoom link hides its content from VoiceOver, so this view around it
//~ is the element VoiceOver finds and opens.
const MovieLinkAccessibility = ({ showId, label, children }: Props) => (
  <View
    accessible
    accessibilityRole="link"
    accessibilityLabel={label}
    onAccessibilityTap={() =>
      router.push({ pathname: "/lineups/[showId]", params: { showId: String(showId) } })
    }
  >
    {children}
  </View>
);

export default MovieLinkAccessibility;
