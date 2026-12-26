import { Link, router } from "expo-router";
import React from "react";
import { Pressable } from "react-native";
import MovieImage from "@/components/common/MovieImage";
import { useCustomTheme } from "@/lib/colorThemes";
import { removeShowFromLineup, type Lineup, type LineupShow } from "@/store/lineups";
import { useMovieActions } from "@/store/store.shows";
import LineupPosterBadge from "./LineupPosterBadge";
import MovieLinkAccessibility from "./MovieLinkAccessibility";

type Props = {
  show: LineupShow;
  lineup: Pick<Lineup, "id" | "name" | "automatic">;
  width: number;
};

//~ A movie in a Lineup. Tap zooms into its detail screen; a long press opens the menu.
const LineupPoster = ({ show, lineup, width }: Props) => {
  const { colors } = useCustomTheme();
  const { toggleUpNext, toggleWatched } = useMovieActions();
  const showId = String(show.id);

  return (
    <MovieLinkAccessibility showId={show.id} label={show.title}>
      <Link href={{ pathname: "/lineups/[showId]", params: { showId } }} asChild>
        <Link.Trigger withAppleZoom>
          <Pressable
            className="overflow-hidden"
            style={{
              width,
              height: width * 1.5,
              borderRadius: 14,
              borderCurve: "continuous",
              backgroundColor: colors.card,
            }}
          >
            <MovieImage posterURL={show.posterURL} title={show.title} imageWidth={width} />
            <LineupPosterBadge show={show} automatic={lineup.automatic} />
          </Pressable>
        </Link.Trigger>
        <Link.Menu title={show.title}>
          {!show.watched ? (
            <Link.MenuAction icon="eye" onPress={() => toggleWatched(show.id, "on")}>
              Mark Watched
            </Link.MenuAction>
          ) : null}
          <Link.MenuAction
            icon={show.upNext ? "popcorn" : "popcorn.fill"}
            onPress={() => toggleUpNext(show.id, show.upNext ? "off" : "on")}
          >
            {show.upNext ? "Remove from Up Next" : "Add to Up Next"}
          </Link.MenuAction>
          <Link.MenuAction
            icon="rectangle.stack"
            onPress={() => router.push({ pathname: "/movielineups", params: { showId } })}
          >
            Lineups…
          </Link.MenuAction>
          {!lineup.automatic ? (
            <Link.MenuAction
              icon="minus.circle"
              destructive
              onPress={() => removeShowFromLineup(lineup.id, show.id)}
            >
              {`Remove from ${lineup.name}`}
            </Link.MenuAction>
          ) : null}
        </Link.Menu>
      </Link>
    </MovieLinkAccessibility>
  );
};

export default React.memo(LineupPoster);
