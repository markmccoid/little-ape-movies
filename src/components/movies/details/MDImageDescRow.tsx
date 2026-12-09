import { View, Text, ScrollView, StyleSheet, ActivityIndicator, Pressable } from "react-native";
import React from "react";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { MovieDetails } from "@/store/dataHooks";
import useDetailImageSize from "@/hooks/useDetailImageSize";
import { ShowItemType, useMovieActions } from "@/store/store.shows";
import AnimDetailImage from "./AnimDetailImage";
import { Link } from "expo-router";

import MDDetailContextMenu from "./MDDetailContextMenu";
import MDBackground from "./MDBackground";
import { useCustomTheme } from "@/lib/colorThemes";
import { Favorited } from "./tagMovies/FavoriteIcons";
import { Watched } from "./tagMovies/WatchedIcons";
import { UpNext } from "./tagMovies/UpNextIcons";
import FetchNotice from "@/components/common/FetchNotice";

type Props = {
  existsInSaved: boolean;
  movieDetails: MovieDetails | undefined;
  storedMovie: ShowItemType | undefined;
  detailsFailed: boolean;
  /** Marks this row's poster as the landing spot for the zoom transition from a movie card.
   *  Only the visible row sets it; the detail routes also render a hidden pre-warm copy. */
  isZoomTarget?: boolean;
};

const MDImageDescRow = ({
  existsInSaved,
  movieDetails,
  storedMovie,
  detailsFailed,
  isZoomTarget = false,
}: Props) => {
  const posterURL = storedMovie?.posterURL || movieDetails?.posterURL;
  const actions = useMovieActions();
  const { colors } = useCustomTheme();
  return (
    <Animated.View
      entering={FadeIn}
      style={{
        flexDirection: "row",
        justifyContent: existsInSaved ? "flex-start" : "flex-end",
      }}
    >
      <View className="flex-row flex-1 py-2 pl-2">
        <MDBackground />

        <MDDetailContextMenu
          movieId={storedMovie?.id || movieDetails?.id}
          movieTitle={storedMovie?.title || movieDetails?.title}
          imdbId={movieDetails?.imdbId}
          existsInSaved={existsInSaved}
          isUpNext={!!storedMovie?.upNext}
        >
          <View className="relative">
            {/* Favorite Star */}
            {storedMovie?.favorited && (
              <Animated.View
                entering={FadeIn}
                exiting={FadeOut}
                className="absolute z-10 bottom-[-5] left-[-5]"
              >
                <Pressable onPress={() => actions.toggleFavorited(storedMovie.id)}>
                  {/* {!!storedMovie?.favorited && <MotiFavorited />} */}
                  <Favorited />
                </Pressable>
              </Animated.View>
            )}
            {/* Watched Eye */}
            {storedMovie?.watched && (
              <Animated.View
                entering={FadeIn}
                exiting={FadeOut}
                className="absolute z-10 bottom-[-5] right-[-5]"
              >
                <Pressable onPress={() => actions.toggleWatched(storedMovie.id)}>
                  <Watched />
                </Pressable>
              </Animated.View>
            )}
            {/* Up Next Popcorn */}
            {!!storedMovie?.upNext && (
              <Animated.View
                entering={FadeIn}
                exiting={FadeOut}
                className="absolute z-10 top-[-5] right-[-5]"
              >
                <Pressable onPress={() => actions.toggleUpNext(storedMovie.id, "off")}>
                  <UpNext />
                </Pressable>
              </Animated.View>
            )}
            {/* Poster IMAGE */}
            {isZoomTarget ? (
              // Does nothing unless the screen was opened from a Link.AppleZoom source.
              <Link.AppleZoomTarget>
                <AnimDetailImage existsInSaved={existsInSaved} posterURL={posterURL} />
              </Link.AppleZoomTarget>
            ) : (
              <AnimDetailImage existsInSaved={existsInSaved} posterURL={posterURL} />
            )}
          </View>
        </MDDetailContextMenu>

        <View className="flex-1" key={2}>
          {movieDetails?.id ? (
            <Overview overview={movieDetails?.overview} />
          ) : detailsFailed ? (
            <FetchNotice message="Couldn't load movie details." />
          ) : (
            <View className="flex-1 justify-center items-center">
              <ActivityIndicator size="large" />
            </View>
          )}
        </View>
      </View>
    </Animated.View>
  );
};

const Overview = ({ overview }: { overview: string | undefined }) => {
  const { imageWidth, imageHeight } = useDetailImageSize();
  const { colors } = useCustomTheme();

  return (
    <ScrollView
      style={{ maxHeight: imageHeight, marginLeft: 8, marginRight: 3, paddingTop: 4 }}
      contentContainerStyle={{ paddingBottom: 10 }}
    >
      <Animated.Text
        style={{ fontSize: 16, color: colors.text }}
        // entering={FadeInRight.duration(700)}
      >
        {overview}
      </Animated.Text>
    </ScrollView>
    // <View className="border border-red-600">
    //   <Text lineBreakMode="tail" numberOfLines={5}>
    //     {overview}
    //   </Text>
    // </View>
  );
};

export default MDImageDescRow;
