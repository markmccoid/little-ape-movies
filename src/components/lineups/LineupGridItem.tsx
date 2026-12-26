import { SymbolView } from "expo-symbols";
import React from "react";
import { Pressable, View } from "react-native";
import MovieImage from "@/components/common/MovieImage";
import { Text } from "@/components/ui/text";
import { useCustomTheme } from "@/lib/colorThemes";
import { removeShowFromLineup, type Lineup, type LineupShow } from "@/store/lineups";
import LineupPoster from "./LineupPoster";
import LineupPosterBadge from "./LineupPosterBadge";

type Props = {
  show: LineupShow;
  lineup: Pick<Lineup, "id" | "name" | "automatic">;
  width: number;
  isReordering?: boolean;
};

//~ A movie in the grid of one Lineup. While reordering it is a plain picture: with no link
//~ and no menu, nothing else can answer the long press that picks it up.
const LineupGridItem = ({ show, lineup, width, isReordering = false }: Props) => {
  const { colors } = useCustomTheme();

  return (
    <View className="gap-1.5">
      {isReordering ? (
        <View
          accessible
          accessibilityLabel={show.title}
          className="overflow-hidden"
          style={{
            width,
            height: width * 1.5,
            borderRadius: 14,
            borderCurve: "continuous",
            backgroundColor: colors.card,
            opacity: 0.75,
          }}
        >
          <MovieImage posterURL={show.posterURL} title={show.title} imageWidth={width} />
          <LineupPosterBadge show={show} automatic={lineup.automatic} />
        </View>
      ) : (
        <LineupPoster show={show} lineup={lineup} width={width} />
      )}
      <Text numberOfLines={1} className="px-1 font-semibold" style={{ width }}>
        {show.title}
      </Text>
      {isReordering && !lineup.automatic && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${show.title} from this Lineup`}
          hitSlop={12}
          onPress={() => removeShowFromLineup(lineup.id, show.id)}
          className="absolute right-2 top-2 active:opacity-60"
        >
          <SymbolView
            name="minus.circle.fill"
            type="palette"
            colors={["white", colors.deleteRed]}
            size={30}
          />
        </Pressable>
      )}
    </View>
  );
};

export default React.memo(LineupGridItem);
