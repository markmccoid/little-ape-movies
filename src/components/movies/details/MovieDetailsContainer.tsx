import {
  Image,
  View,
  ScrollView,
  Text,
  Pressable,
  TouchableOpacity,
} from "react-native";
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from "react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useRouter } from "expo-router";
import { useHeaderHeight } from "expo-router/build/react-navigation/elements/index";
import { MovieDetails, useMovieDetailData, useOMDBData } from "@/store/dataHooks";
import { useMovieActions, useShow } from "@/store/store.shows";
import { movieSearchByTitle_Results } from "@markmccoid/tmdb_api";
import MDImageDescRow from "./MDImageDescRow";
import MDDetails from "./MDDetails";
import MDTitle from "./MDTitle";
import MDRatings from "./MDRatings";
import { eventBus } from "@/store/eventBus";
import MDDeleteButton from "./MDButtonDelete";
import MDButtonAdd from "./MDButtonAdd";
import MDTagsAnim from "./tagMovies/MDTagsAnim";
import MDFavWatched from "./tagMovies/MDFavWatched";
import MDLineupsButton from "./MDLineupsButton";
import HiddenContainers from "./MovieDetailsHiddenContainers";

const MovieDetailsContainer = ({ movieId }: { movieId: number }) => {
  const router = useRouter();

  const movieActions = useMovieActions();
  const { data: savedMovie } = useShow(movieId);
  const storedMovie = savedMovie ?? undefined;

  const existsInSaved = !!storedMovie?.existsInSaved;
  const { movieDetails, isLoading, isError } = useMovieDetailData(movieId);
  const { data: omdbData, isLoading: omdbLoading } = useOMDBData(movieDetails?.imdbId);
  const title = storedMovie?.title || movieDetails?.title || "";

  // The header is transparent: iOS insets the page below it, so the resting
  // contentOffset is -headerHeight.
  const headerHeight = useHeaderHeight();
  const titleHeight = useRef(0);
  const scrollY = useRef(0);
  const [isTitleScrolledAway, setIsTitleScrolledAway] = useState(false);
  // Runs on layout too: the title can load after the page has reported its scroll position.
  const updateTitleScrolledAway = () =>
    setIsTitleScrolledAway(titleHeight.current > 0 && scrollY.current >= titleHeight.current);
  const handleTitleLayout = useCallback((event: LayoutChangeEvent) => {
    titleHeight.current = event.nativeEvent.layout.height;
    updateTitleScrolledAway();
  }, []);
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollY.current = event.nativeEvent.contentOffset.y + headerHeight;
    updateTitleScrolledAway();
  };

  const [shouldRender, setShouldRender] = React.useState(false);

  // determines when the "where to watch" and below items load.
  useEffect(() => {
    requestAnimationFrame(() => {
      setShouldRender(true);
    });
  }, []);

  // console.log("stored", storedMovie, existsInSaved, movieDetails);
  //-- HEADER RIGHT ----------
  const handleAddMovie = useCallback(async () => {
    if (!movieDetails) return;
    await movieActions.addShow(movieDetails);
  }, [movieDetails]);


  //~ Update streaming providers
  useEffect(() => {
    if (!existsInSaved || storedMovie?.id == null) return;
    const idleId = requestIdleCallback(() => {
      eventBus.publish("UPDATE_SHOW_PROVIDERS", storedMovie.id);
    });
    return () => cancelIdleCallback(idleId);
  }, [existsInSaved, storedMovie?.id]);

  return (
    <View className="flex-1">
      {/* Header right: native SF Symbol bar button (delete when saved, add otherwise). */}
      {existsInSaved ? (
        <MDDeleteButton movieId={storedMovie?.id} removeShow={movieActions.removeShow} />
      ) : (
        <MDButtonAdd addShow={handleAddMovie} />
      )}

      <ScrollView
        style={{
          paddingTop: 5,
          flexGrow: 1,
        }}
        // The header and the native tab bar are both translucent; iOS insets the
        // content below the header and above the tab bar.
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: 15 }}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        <MDTitle
          title={title}
          isScrolledAway={isTitleScrolledAway}
          onLayout={handleTitleLayout}
        />
        {/* IMAGE and DESC */}
        <View>
          <MDImageDescRow
            movieDetails={movieDetails as MovieDetails}
            storedMovie={storedMovie}
            existsInSaved={existsInSaved}
            detailsFailed={isError}
            isZoomTarget
          />
        </View>

        {/* MOVIE RATINGS */}
        <View className="mt-[4] mb-[2]">
          <MDRatings movieDetails={movieDetails} omdbData={omdbData} storedMovie={storedMovie} />
        </View>
        {/* MOVIE DETAILS */}
        <View className="my-[2]">
          <MDDetails
            movieDetails={movieDetails}
            omdbData={omdbData}
            existsInSaved={existsInSaved}
            detailsLoading={isLoading}
            omdbLoading={omdbLoading}
          />
        </View>

        {existsInSaved && (
          <View key={storedMovie?.id} className="my-[2]">
            <MDTagsAnim storedMovie={storedMovie} existsInSaved={existsInSaved} />
            {/* WATCHED / FAVORITE */}
            <View className="mx-2 mt-[4]">
              <MDFavWatched storedMovie={storedMovie} />
            </View>
            <MDLineupsButton movieId={movieId} />
          </View>
        )}
        {/* shouldRender is set inside requestAnimationFrame */}
        {shouldRender && <HiddenContainers movieId={movieId} />}
      </ScrollView>
    </View>
  );
};

// export default MovieDetailsContainer;
export default React.memo(MovieDetailsContainer);
