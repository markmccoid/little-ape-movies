import React, { useState } from "react";
import { StyleSheet } from "react-native";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { useQuery } from "@tanstack/react-query";
import { getImageColors, type ImageColors } from "@/utils/color.utils";
import { useCustomTheme } from "@/lib/colorThemes";


/**
 * Saved movies carry posterColors from when they were added. Search results and
 * recommendations don't, so extract them on the fly (cached per poster URL).
 */
export const usePosterColors = (posterURL: string | undefined, stored: ImageColors | undefined) => {
  const { data } = useQuery({
    queryKey: ["posterColors", posterURL],
    queryFn: async () => (await getImageColors(posterURL!)) ?? null,
    enabled: !stored && !!posterURL,
    staleTime: Infinity,
    gcTime: 1000 * 60 * 30,
  });
  return stored ?? data ?? undefined;
};

const withAlpha = (hex: string, alpha: number) =>
  `${hex.slice(0, 7)}${Math.round(alpha * 255)
    .toString(16)
    .padStart(2, "0")}`;

//~ ---- Color tuning -----------------------------------------------------------
// The extractor returns raw swatches; "primary" is often pure black and
// "background" pure white. Pick the most colorful swatches and reset their
// lightness per theme so the page is tinted but body text stays readable.
type Hsl = { h: number; s: number; l: number };

const hexToHsl = (hex: string): Hsl | null => {
  const m = /^#?([0-9a-f]{6})/i.exec(hex);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  return { h, s, l };
};

const hslToHex = ({ h, s, l }: Hsl) => {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] =
    h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  const to = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
};

const tone = (hsl: Hsl, l: number, maxS: number) => hslToHex({ h: hsl.h, s: Math.min(hsl.s, maxS), l });

type Tones = { top: string; mid: string; glow: string };

export const buildTones = (
  swatches: ImageColors | undefined,
  scheme: "light" | "dark",
  fallbackAccent: string
): Tones | null => {
  if (!swatches) return null;
  const candidates = [
    swatches.detail?.color,
    swatches.secondary?.color,
    swatches.primary?.color,
    swatches.background?.color,
    swatches.darkestColor,
  ]
    .map((c) => (c ? hexToHsl(c) : null))
    .filter((c): c is Hsl => !!c)
    // Weight saturation by how far from black/white the swatch is.
    .map((c) => ({ c, score: c.s * (1 - Math.abs(2 * c.l - 1)) }))
    .sort((a, b) => b.score - a.score);

  // Black-and-white posters get the app accent so the page isn't plain gray.
  const lead = candidates[0] && candidates[0].score > 0.08 ? candidates[0].c : hexToHsl(fallbackAccent);
  if (!lead) return null;
  // Second hue only if it's colorful and clearly different; else a neighbour of the lead.
  const other = candidates.find(
    (x) => x.score > 0.08 && Math.min(Math.abs(x.c.h - lead.h), 360 - Math.abs(x.c.h - lead.h)) > 25
  )?.c ?? { ...lead, h: (lead.h + 25) % 360 };

  return scheme === "dark"
    ? { top: tone(lead, 0.3, 0.65), mid: tone(lead, 0.2, 0.5), glow: tone(other, 0.42, 0.75) }
    : { top: tone(lead, 0.6, 0.75), mid: tone(lead, 0.74, 0.6), glow: tone(other, 0.6, 0.8) };
};

type Props = {
  posterURL: string | undefined;
  storedColors: ImageColors | undefined;
};

/**
 * Full-bleed poster-colored background for the movie detail page: the poster's
 * lead color fades into the theme background, with a soft glow of a second hue.
 * Until colors exist the screen's own background shows; colors that arrive after
 * mount (search results extract them on the fly) fade in.
 */
const MDPosterBackground = ({ posterURL, storedColors }: Props) => {
  const { colors: theme, dark } = useCustomTheme();
  const swatches = usePosterColors(posterURL, storedColors);
  const tones = buildTones(swatches, dark ? "dark" : "light", theme.primary);
  const [readyOnMount] = useState(() => tones != null);
  const reduceMotion = useReducedMotion();
  if (!tones) return null;

  const entering = readyOnMount || reduceMotion ? undefined : FadeIn.duration(450);
  return (
    <Animated.View entering={entering} pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={[tones.top, tones.mid, theme.background]}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />
      {/* A soft glow from the top-right corner keeps it from reading as a flat band. */}
      <LinearGradient
        colors={[withAlpha(tones.glow, 0.45), withAlpha(tones.glow, 0)]}
        start={{ x: 1, y: 0 }}
        end={{ x: 0.35, y: 0.45 }}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
};

export default MDPosterBackground;
