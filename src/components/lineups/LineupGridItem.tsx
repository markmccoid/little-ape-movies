import { Link } from "expo-router";
import { SymbolView } from "expo-symbols";
import React from "react";
import { Pressable, View } from "react-native";
import MovieImage from "@/components/common/MovieImage";
import { Text } from "@/components/ui/text";
import { useCustomTheme } from "@/lib/colorThemes";
import {
  canReorderShows,
  removeShowFromLineup,
  type Lineup,
  type LineupShow,
} from "@/store/lineups";
import LineupPoster from "./LineupPoster";
import LineupPosterBadge from "./LineupPosterBadge";
import MovieLinkAccessibility from "./MovieLinkAccessibility";

type Props = {
  show: LineupShow;
  lineup: Pick<Lineup, "id" | "name" | "automatic">;
  width: number;
  isEditing?: boolean;
};

//~ A movie in the grid of one Lineup. A long press picks it up to reorder, so there is no
//~ context menu; editing shows the remove buttons instead. Watched can't be reordered, so
//~ its posters keep the menu.
const LineupGridItem = ({ show, lineup, width, isEditing = false }: Props) => {
  const { colors } = useCustomTheme();

  return (
    <View className="gap-1.5">
      {canReorderShows(lineup) ? (
        <MovieLinkAccessibility showId={show.id} label={show.title} disabled={isEditing}>
          <Link href={{ pathname: "/lineups/[showId]", params: { showId: String(show.id) } }} asChild>
            <Link.AppleZoom>
              <Pressable
                disabled={isEditing}
                className="overflow-hidden"
                style={{
                  width,
                  height: width * 1.5,
                  borderRadius: 14,
                  borderCurve: "continuous",
                  backgroundColor: colors.card,
                  opacity: isEditing ? 0.75 : 1,
                }}
              >
                <MovieImage posterURL={show.posterURL} title={show.title} imageWidth={width} />
                <LineupPosterBadge show={show} automatic={lineup.automatic} />
              </Pressable>
            </Link.AppleZoom>
          </Link>
        </MovieLinkAccessibility>
      ) : (
        <LineupPoster show={show} lineup={lineup} width={width} />
      )}
      <Text numberOfLines={1} className="px-1 font-semibold" style={{ width }}>
        {show.title}
      </Text>
      {isEditing && !lineup.automatic && (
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
