import { View, ActivityIndicator, FlatList, StyleSheet } from "react-native";
import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import { useNavigation, type NativeStackNavigationOptions } from "expo-router";
import { useHeaderHeight } from "expo-router/build/react-navigation/elements/index";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { Host, Picker, Text as SwiftText } from "@expo/ui/swift-ui";
import { labelsHidden, pickerStyle, tag } from "@expo/ui/swift-ui/modifiers";
import { usePersonCredits, type PersonTVCredit } from "@/store/query.search";
import type { MovieSearchResults } from "@/store/store.search";
import { useMovieActions } from "@/store/store.shows";
import useSettingsStore from "@/store/store.settings";
import useImageSize from "@/hooks/useImageSize";
import { useColorScheme } from "@/lib/useColorScheme";
import { useCustomTheme } from "@/lib/colorThemes";
import SearchResult from "@/components/search/SearchResult";
import FetchNotice from "@/components/common/FetchNotice";
import { Text } from "@/components/ui/text";
import PersonProfile, { PERSON_PROFILE_HEIGHT } from "./PersonProfile";
import PersonTVShowItem from "./PersonTVShowItem";

type CreditType = "movies" | "tv";
type CreditItem =
  { kind: "movie"; movie: MovieSearchResults } | { kind: "tv"; show: PersonTVCredit };

// Same spacing as the search grid so SearchResult cards line up.
const CONTAINER_PADDING = 15;
const BOTTOM_MARGIN = 10;
const MOVIE_EXTRA_HEIGHT = 20;
const PICKER_HEIGHT = 48;
const HEADER_HEIGHT = PERSON_PROFILE_HEIGHT + PICKER_HEIGHT;

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList<CreditItem>);

type Props = {
  personId: number;
  /** Name and photo from the tapped card, so the header draws before the details load. */
  personName?: string;
  personImage?: string;
};

const PersonContainer = ({ personId, personName, personImage }: Props) => {
  const navigation = useNavigation();
  const { colors } = useCustomTheme();
  const { colorScheme } = useColorScheme();
  const { personDetails, movies, tvShows, isLoading, isError } = usePersonCredits(personId);
  const movieActions = useMovieActions();
  const numColumns = useSettingsStore((state) => state.searchColumns);
  const { imageWidth, imageHeight } = useImageSize(numColumns, CONTAINER_PADDING);
  const [creditType, setCreditType] = useState<CreditType>("movies");
  const listRef = useRef<FlatList<CreditItem>>(null);
  // The header is transparent: iOS insets the list below it, so the resting
  // contentOffset is -headerHeight. scrollY is measured from that resting point.
  const headerHeight = useHeaderHeight();
  const scrollY = useSharedValue(0);

  const title = personDetails?.name ?? personName ?? "";
  useLayoutEffect(() => {
    const options: NativeStackNavigationOptions = { title };
    navigation.setOptions(options);
  }, [navigation, title]);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y + headerHeight;
    },
  });

  // The profile scrolls away with the list; the Movies/TV picker then stays pinned on top.
  const headerStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: -interpolate(
          scrollY.value,
          [0, PERSON_PROFILE_HEIGHT],
          [0, PERSON_PROFILE_HEIGHT],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const handleCreditTypeChange = (next: string | number | null) => {
    if ((next !== "movies" && next !== "tv") || next === creditType) return;
    // Keep the header where it is (collapsed stays collapsed) and start the new list at its top.
    const offset = Math.min(scrollY.value, PERSON_PROFILE_HEIGHT);
    setCreditType(next);
    requestAnimationFrame(() =>
      listRef.current?.scrollToOffset({
        offset: offset - headerHeight,
        animated: false,
      })
    );
  };

  const data: CreditItem[] =
    creditType === "movies"
      ? movies.map((movie) => ({ kind: "movie", movie }))
      : tvShows.map((show) => ({ kind: "tv", show }));

  const renderItem = useCallback(
    ({ item }: { item: CreditItem }) => {
      if (item.kind === "movie") {
        return (
          <SearchResult
            movie={item.movie}
            onAddMovie={movieActions.addShow}
            onRemoveMovie={movieActions.removeShow}
            numColumns={numColumns}
            spacing={{
              bottomMargin: BOTTOM_MARGIN,
              extraHeight: MOVIE_EXTRA_HEIGHT,
            }}
          />
        );
      }
      return (
        <PersonTVShowItem
          show={item.show}
          imageWidth={imageWidth}
          imageHeight={imageHeight}
          bottomMargin={BOTTOM_MARGIN}
        />
      );
    },
    [movieActions, numColumns, imageWidth, imageHeight]
  );

  return (
    <View className="flex-1 overflow-hidden">
      <AnimatedFlatList
        ref={listRef}
        data={data}
        renderItem={renderItem}
        keyExtractor={(item) =>
          item.kind === "movie" ? `m-${item.movie.id}` : `t-${item.show.tvShowId}`
        }
        numColumns={numColumns}
        key={numColumns}
        columnWrapperStyle={{ justifyContent: "space-between" }}
        contentContainerStyle={{
          paddingHorizontal: CONTAINER_PADDING,
          paddingTop: HEADER_HEIGHT + 8,
        }}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator className="py-6" />
          ) : isError ? (
            <FetchNotice message="Couldn't load this person's credits." />
          ) : (
            <Text className="text-center opacity-70 py-6">
              {creditType === "movies" ? "No movies found." : "No TV shows found."}
            </Text>
          )
        }
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        // Native tab bar floats over the list; let iOS add the bottom inset.
        contentInsetAdjustmentBehavior="automatic"
        // RN clamps scrollTo to the list's own contentInset, ignoring the header
        // inset iOS adds; without this, scrolling to -headerHeight lands at 0.
        scrollToOverflowEnabled
      />

      {/* Clips the profile as it slides up, so it never shows through the glass nav bar. */}
      <View pointerEvents="box-none" style={[styles.headerClip, { top: headerHeight }]}>
        <Animated.View
          style={[
            headerStyle,
            styles.header,
            { backgroundColor: colors.background, borderBottomColor: colors.border },
          ]}
        >
          <View style={{ height: PERSON_PROFILE_HEIGHT }}>
            <PersonProfile
              name={title}
              photoURL={personImage || personDetails?.profileImage}
              person={personDetails}
              detailsFailed={isError}
              scrollY={scrollY}
              collapseDistance={PERSON_PROFILE_HEIGHT}
            />
          </View>
          <View className="px-3 justify-center" style={{ height: PICKER_HEIGHT }}>
            <Host
              colorScheme={colorScheme === "light" ? "light" : "dark"}
              style={{ width: "100%", height: 32 }}
            >
              <Picker
                label="Credits"
                selection={creditType}
                onSelectionChange={handleCreditTypeChange}
                modifiers={[pickerStyle("segmented"), labelsHidden()]}
              >
                <SwiftText modifiers={[tag("movies")]}>
                  {isLoading ? "Movies" : `Movies (${movies.length})`}
                </SwiftText>
                <SwiftText modifiers={[tag("tv")]}>
                  {isLoading ? "TV Shows" : `TV Shows (${tvShows.length})`}
                </SwiftText>
              </Picker>
            </Host>
          </View>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerClip: {
    position: "absolute",
    left: 0,
    right: 0,
    height: HEADER_HEIGHT,
    overflow: "hidden",
  },
  header: {
    height: HEADER_HEIGHT,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});

export default PersonContainer;
