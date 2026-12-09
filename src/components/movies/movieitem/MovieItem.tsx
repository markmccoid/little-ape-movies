import { View, Pressable } from "react-native";
import React, { useCallback, useEffect, useReducer } from "react";
import { Link } from "expo-router";
import useMovieStore, { ShowItemType } from "@/store/store.shows";
import { getMovieItemSizing } from "./movieItemHelpers";
import MovieImage from "@/components/common/MovieImage";
import ActionBarContainer from "./actionbar/ActionBarContainer";
import { useCustomTheme } from "@/lib/colorThemes";
import ActionBarDelete from "./actionbar/ActionBarDelete";
import * as Haptics from "expo-haptics";
import DebugOverlay from "./DebugOverlay";
import WatchedBadge from "./WatchedBadge";
import UpNextBadge from "./UpNextBadge";

// const { width: screenWidth, height: screenHeight } = Dimensions.get("window");
// const availableWidth = screenWidth - 20; // Subtract left and right margins
// const numColumns = 2; // For a 2-column layout
// const gapWidth = 10; // Gap between images
// const imageWidth = screenWidth / 2.2; // (availableWidth - (numColumns - 1) * gapWidth) / numColumns;
// const imageHeight = imageWidth * 1.5;
type Props = {
  movie: ShowItemType;
  hideAll: boolean;
  column: 0 | 1;
  // handleHideActionBar: (arg: boolean) => void;
};
const MovieItem = ({ movie, hideAll, column }: Props) => {
  const { imageHeight, imageWidth, verticalMargin, extraHeight, horizontalMargin, gap } =
    getMovieItemSizing();
  const pending = useMovieStore((state) => state.pendingChanges);
  const debugView = useMovieStore((state) => state.debugView);
  const { colors } = useCustomTheme();
  const noPending = Object.keys(pending).length === 0;
  const [actionBarShown, toggleActionBarShown] = useReducer((state) => !state, false);
  const handleActionBarShown = useCallback(() => toggleActionBarShown(), []);

  const handleActionBarToggle = () => {
    if (actionBarShown) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    toggleActionBarShown();
  };
  // console.log("noPending in Movie Item", movie.title, noPending);
  //- when hideAll is true OR there are no pending changes, close the actionBar if it is showing
  useEffect(() => {
    if (hideAll || noPending) {
      if (actionBarShown) {
        toggleActionBarShown();
      }
    }
  }, [hideAll, noPending]);

  return (
    <View
      style={{
        shadowColor: colors.text,
        shadowOffset: {
          width: 1,
          height: 1,
        },
        shadowOpacity: 0.53,
        shadowRadius: 3,
        overflow: "visible",
      }}
    >
      <ActionBarDelete movieId={movie.id} actionBarShown={actionBarShown} />
      <View
        className="relative border-hairline border-border"
        style={{
          borderRadius: 10,
          overflow: "hidden",
          marginVertical: verticalMargin,
          marginRight: column === 0 ? gap : 0,
          height: imageHeight,
        }}
      >
        {debugView && <DebugOverlay movie={movie} width={imageWidth} />}

        {/* ACTION BAR */}
        <ActionBarContainer
          movie={movie}
          isVisible={actionBarShown}
          toggleVisibility={handleActionBarShown}
          column={column}
        />
        {/* The poster is the zoom source: the detail page grows out of it and shrinks back
            into it on dismiss (iOS only; a plain push elsewhere). */}
        <Link
          href={{ pathname: "/(auth)/(drawer)/(tabs)/home/[showId]", params: { showId: movie.id } }}
          asChild
        >
          <Link.AppleZoom>
            <Pressable onLongPress={handleActionBarToggle}>
              <MovieImage
                posterURL={movie?.posterURL}
                imageWidth={imageWidth}
                imageHeight={imageHeight}
                title={movie?.title}
                resizeMode="contain"
              />
            </Pressable>
          </Link.AppleZoom>
        </Link>
      </View>
      {/* Outside the clipped card so it can hang over the card's top/left edge */}
      {!!movie?.watched && <WatchedBadge watched={movie.watched} cardTop={verticalMargin} />}
      {/* Hidden while the action bar is open: its delete button takes this corner,
          and the bar has its own Up Next toggle. */}
      {!!movie?.upNext && !actionBarShown && (
        <UpNextBadge
          movieId={movie.id}
          title={movie.title}
          cardTop={verticalMargin}
          cardRight={column === 0 ? gap : 0}
        />
      )}
    </View>
  );
};

export default React.memo(MovieItem);
