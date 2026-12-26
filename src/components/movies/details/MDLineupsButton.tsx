import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import React from "react";
import { Pressable } from "react-native";
import { Text } from "@/components/ui/text";
import { useCustomTheme } from "@/lib/colorThemes";
import { useLineups, useShowLineupIds } from "@/store/lineups";

//~ Names the User's own Lineups a saved movie is in; tap to change them. Styled like the
//~ Add Tags button above it.
const MDLineupsButton = ({ movieId }: { movieId: number }) => {
  const { colors } = useCustomTheme();
  const lineupIds = useShowLineupIds(movieId);
  const names = useLineups()
    .filter((lineup) => lineupIds.includes(lineup.id))
    .map((lineup) => lineup.name);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={names.length ? `Lineups: ${names.join(", ")}` : "Add to a Lineup"}
      accessibilityHint="Changes which Lineups this movie is in"
      onPress={() => router.push({ pathname: "/movielineups", params: { showId: String(movieId) } })}
      className="mx-2 mt-2 max-w-full flex-row items-center gap-2 self-start rounded-lg border-hairline bg-secondary px-3 py-1.5 active:opacity-70"
    >
      <SymbolView name="rectangle.stack" size={22} tintColor={colors.secondaryForeground} />
      <Text numberOfLines={1} className="shrink text-base font-semibold text-secondary-foreground">
        {names.length ? names.join(", ") : "Add to a Lineup"}
      </Text>
    </Pressable>
  );
};

export default MDLineupsButton;
