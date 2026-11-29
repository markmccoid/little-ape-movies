import { View, StyleSheet } from "react-native";
import React, { useState } from "react";
import dayjs from "dayjs";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { Eye } from "@/lib/icons/Eye";
import { Text } from "@/components/ui/text";
import { useCustomTheme } from "@/lib/colorThemes";

const hasLiquidGlass = isLiquidGlassAvailable();

// The badge hangs 20% of its height outside the card's top edge, and the same
// distance outside the left edge, so it overhangs the corner evenly and stays
// within the gap between cards / the screen margin.
const OVERHANG = 0.2;

type Props = {
  // unix epoch (seconds) the movie was watched
  watched: number;
  // where the card's top left corner sits inside the badge's parent
  cardTop?: number;
  cardLeft?: number;
};

//~ Small "watched on" pill shown over the top left corner of a movie card.
//~ Uses iOS Liquid Glass when available, otherwise a translucent dark background.
const WatchedBadge = ({ watched, cardTop = 0, cardLeft = 0 }: Props) => {
  const { colors } = useCustomTheme();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const content = (
    <>
      <Eye color="white" fill={colors.includeGreen} size={16} strokeWidth={1.5} />
      <Text className="text-white text-xs font-semibold ml-1" style={styles.text}>
        {dayjs.unix(watched).format("MMM D, YYYY")}
      </Text>
    </>
  );

  return (
    <View
      pointerEvents="none"
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        if (width !== size.width || height !== size.height) setSize({ width, height });
      }}
      style={[
        styles.wrapper,
        {
          top: cardTop - size.height * OVERHANG,
          left: cardLeft - size.height * OVERHANG,
          // hide until measured so it doesn't jump into place
          opacity: size.width ? 1 : 0,
        },
      ]}
    >
      <View style={[styles.pill, styles.tint]}>
        {/* Liquid Glass blur behind the tint when available (iOS 26+) */}
        {hasLiquidGlass && (
          <GlassView
            glassEffectStyle="regular"
            colorScheme="dark"
            style={StyleSheet.absoluteFill}
          />
        )}
        {content}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    zIndex: 10,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: "hidden",
  },
  tint: {
    backgroundColor: hasLiquidGlass ? "rgba(0,0,0,0.3)" : "rgba(0,0,0,0.45)",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255,255,255,0.35)",
  },
  text: {
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

export default WatchedBadge;
