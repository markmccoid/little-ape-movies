import * as Linking from "expo-linking";
import { Link, usePathname, useRouter, type Href } from "expo-router";
import { View } from "react-native";
import React from "react";
import { nativeShareItem } from "@/utils/utils";
import { useMovieActions } from "@/store/store.shows";
import { tabFor } from "@/utils/tabRoutes";

type Props = {
  movieId: number | undefined;
  movieTitle: string | undefined;
  imdbId: string | undefined;
  existsInSaved: boolean;
  isUpNext: boolean;
  children: React.ReactElement;
};

const MDDetailContextMenu = ({
  movieId,
  movieTitle,
  imdbId,
  existsInSaved,
  isUpNext,
  children,
}: Props) => {
  const { toggleUpNext } = useMovieActions();
  const router = useRouter();
  const pathname = usePathname();
  const canShare = movieId != null && !!movieTitle;
  const canPickImage = existsInSaved && movieId != null;
  const canMarkUpNext = existsInSaved && movieId != null;

  const handleShare = () => {
    if (movieId == null || !movieTitle) return;
    const deepLink = Linking.createURL(`/search/${movieId}`, {
      queryParams: { title: movieTitle },
    });
    const shareLines = ["Open and Search in Little Ape Movies ->", deepLink];
    if (imdbId) {
      shareLines.push(`IMDB: http://www.imdb.com/title/${imdbId}`);
    }
    nativeShareItem({ message: shareLines.join("\n") });
  };

  const handlePickImage = () => {
    if (movieId == null) return;
    router.navigate({
      pathname: `/${tabFor(pathname)}/[showId]/detailimagemodal`,
      params: { showId: String(movieId) },
    });
  };

  const preventPosterNavigation = (event: { preventDefault: () => void }) => {
    event.preventDefault();
  };

  if (!canShare && !canPickImage) {
    return children;
  }

  return (
    <Link href={pathname as Href} asChild onPress={preventPosterNavigation}>
      <Link.Trigger>
        <View>{children}</View>
      </Link.Trigger>
      <Link.Menu>
        {canShare ? (
          <Link.MenuAction
            title={`Share ${movieTitle}`}
            icon="square.and.arrow.up"
            onPress={handleShare}
          />
        ) : null}
        {canMarkUpNext ? (
          <Link.MenuAction
            title={isUpNext ? "Remove from Up Next" : "Add to Up Next"}
            icon={isUpNext ? "popcorn" : "popcorn.fill"}
            onPress={() => {
              if (movieId != null) toggleUpNext(movieId, isUpNext ? "off" : "on");
            }}
          />
        ) : null}
        {canMarkUpNext ? (
          <Link.MenuAction
            title="Lineups…"
            icon="rectangle.stack"
            onPress={() =>
              router.push({ pathname: "/movielineups", params: { showId: String(movieId) } })
            }
          />
        ) : null}
        {canPickImage ? (
          <Link.MenuAction title="Pick Image" icon="photo" onPress={handlePickImage} />
        ) : null}
      </Link.Menu>
    </Link>
  );
};

export default MDDetailContextMenu;
