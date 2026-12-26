import { Link, router } from "expo-router";
import { SymbolView } from "expo-symbols";
import React from "react";
import { FlatList, Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import { useCustomTheme } from "@/lib/colorThemes";
import type { HomeLineup } from "@/store/lineups";
import LineupPoster from "./LineupPoster";
import { AUTOMATIC_HINT, movieCount } from "./lineupText";

const POSTER_WIDTH = 116;
const LEAD_POSTER_WIDTH = 150;
const GAP = 12;
const EDGE = 16;

type Props = {
  lineup: HomeLineup;
  // The first row gets larger posters
  isLead: boolean;
};

const LineupRow = ({ lineup, isLead }: Props) => {
  const { colors } = useCustomTheme();
  const width = isLead ? LEAD_POSTER_WIDTH : POSTER_WIDTH;
  const href = {
    pathname: "/lineups/lineup/[lineupId]",
    params: { lineupId: lineup.id },
  } as const;
  const moreCount = lineup.showCount - lineup.shows.length;
  const cardStyle = {
    width,
    height: width * 1.5,
    borderRadius: 14,
    borderCurve: "continuous",
    backgroundColor: `${colors.primary}1A`,
  } as const;

  return (
    <View className="gap-2">
      <Link href={href} asChild>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${lineup.name}, ${movieCount(lineup.showCount)}`}
          accessibilityHint="Opens the whole Lineup"
          className="flex-row items-center gap-1.5 self-start active:opacity-60"
          style={{ paddingHorizontal: EDGE }}
        >
          <Text numberOfLines={1} className="shrink text-2xl font-bold">
            {lineup.name}
          </Text>
          <SymbolView
            name="chevron.right"
            size={16}
            weight="bold"
            tintColor={`${colors.text}80`}
          />
        </Pressable>
      </Link>

      {lineup.shows.length > 0 ? (
        <FlatList
          horizontal
          data={lineup.shows}
          keyExtractor={(show) => String(show.id)}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: EDGE, gap: GAP }}
          renderItem={({ item }) => <LineupPoster show={item} lineup={lineup} width={width} />}
          ListFooterComponent={
            moreCount > 0 ? (
              <Link href={href} asChild>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${moreCount} more in ${lineup.name}, see all`}
                  className="items-center justify-center active:opacity-60"
                  style={cardStyle}
                >
                  <Text className="text-2xl font-bold text-primary">{`+${moreCount}`}</Text>
                  <Text className="font-semibold text-primary">See All</Text>
                </Pressable>
              </Link>
            ) : undefined
          }
        />
      ) : lineup.automatic ? (
        <View
          className="flex-row items-center gap-3 px-4 py-4"
          style={{ ...cardStyle, width: "auto", height: "auto", marginHorizontal: EDGE }}
        >
          <SymbolView
            name={lineup.automatic === "upNext" ? "popcorn" : "eye"}
            size={26}
            tintColor={colors.primary}
          />
          <Text className="flex-1">{AUTOMATIC_HINT[lineup.automatic]}</Text>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Add movies to ${lineup.name}`}
          onPress={() =>
            router.push({ pathname: "/lineupaddmovies", params: { lineupId: lineup.id } })
          }
          className="items-center justify-center gap-1 active:opacity-60"
          style={{ ...cardStyle, marginLeft: EDGE }}
        >
          <SymbolView name="plus" size={26} tintColor={colors.primary} />
          <Text className="font-semibold text-primary">Add Movies</Text>
        </Pressable>
      )}
    </View>
  );
};

export default React.memo(LineupRow);
