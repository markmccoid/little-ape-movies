import React, { useCallback, useState, useEffect, useLayoutEffect } from "react";
import { FlatList, Pressable, View } from "react-native";
import Animated, {
  FadeIn,
  useSharedValue,
  useAnimatedScrollHandler,
  runOnJS,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import { ShowItemType, useMovies } from "@/store/store.shows";
import MovieItem from "./movieitem/MovieItem";
import MovieAnimatedView from "./movieitem/MovieAnimatedView";

import { getMovieItemSizing } from "./movieitem/movieItemHelpers";
import { useFocusEffect, useRouter } from "expo-router";
import { Text } from "@/components/ui/text";
import MovieSearch from "./MovieSearch";
import useSettingsStore, { FilterStatus } from "@/store/store.settings";
import { useSearchStore } from "@/store/store.search";
import { SymbolView } from "expo-symbols";
import { useCustomTheme } from "@/lib/colorThemes";
import { match, P } from "ts-pattern";
import { FilterIcon } from "../common/Icons";
// Not re-exported from "expo-router" itself; same context the native stack header fills.
import { useHeaderHeight } from "expo-router/build/react-navigation/elements/index";

const MoviesContainer = () => {
  // get the itemHeight for building our getItemLayout
  // If you want to change the layout, ONLY do it in th egetMovieItemSizing function
  const router = useRouter();
  const titleSearchValue = useSettingsStore((state) => state.titleSearchValue);
  const getFilterStatus = useSettingsStore((state) => state.actions.getFilterStatus);
  const { setSearch } = useSearchStore((state) => state.actions);
  const { horizontalMargin, itemHeight } = getMovieItemSizing();
  const { filteredMovies: movies, isLoading: moviesLoading } = useMovies();
  const { colors } = useCustomTheme();
  // The header is transparent: iOS insets the list below it, so the resting
  // contentOffset is -headerHeight. Measure pulls from that resting point.
  const headerHeight = useHeaderHeight();
  const flatListRef = React.useRef<FlatList>(null);
  const [hideAll, setHideAll] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const scrollY = useSharedValue(0);
  const animHeight = useSharedValue(0);
  const searchY = useSharedValue(-40);
  // Use to determine message to show when no movies are found
  const filterStatus = getFilterStatus();
  const [noMoviesText, setNoMoviesText] = useState<{ text: string; action: "filter" | "search" }>({
    text: "",
    action: "search",
  });
  //!! Effect used to determine what text to display when no movies are found
  //!! In Process - using ts-pattern to determine what text to display when no movies are found
  //!!
  //!!
  useEffect(() => {
    /**
     * checking for
     *  "No movies match your filters/change filter?"  movieCount === 0 & filterStatus === active & titleSearchValue: P.union(undefined, ""),
     *  "No movies in library, Search and Add a Movie" movieCount === 0 & filterStatus === inactive & searchOpen === false
     *  "No movies found in library Search" movieCount === 0 & filterStatus === inactive & searchOpen === true
     */
    const filterTest: {
      searchOpen: boolean;
      filterStatus: FilterStatus;
      titleSearchValue: string | undefined;
      movieCount: number;
    } = {
      searchOpen,
      filterStatus,
      titleSearchValue,
      movieCount: movies.length,
    };
    // Using ts-pattern to determine what text to display when no movies are found
    const matchTest = match(filterTest)
      .with(
        {
          movieCount: 0,
          filterStatus: { overallStatus: "active" },
          titleSearchValue: P.union(undefined, ""),
        },
        () => ({ text: "No movies match your filters", action: "filter" })
      )
      .with(
        {
          movieCount: 0,
          filterStatus: { overallStatus: "inactive" },
          searchOpen: false,
        },
        () => ({ text: "No movies in library, Search and Add a Movie", action: "search" })
      )
      .with(
        {
          movieCount: 0,
          searchOpen: true,
        },
        () => ({
          text: "Movie not found in your library",
          action: "search",
        })
      )
      .with({ filterStatus: { overallStatus: "inactive" } }, () => ({
        text: "Active Inactive",
        action: "search",
      }))
      .otherwise(() => `Other no match`) as { text: string; action: "filter" | "search" };
    //Set the state
    setNoMoviesText(matchTest);
  }, [movies.length, titleSearchValue]);

  // Closing the search removes its 40pt from the top of the list, which shifts the
  // grid up. Under the glass header that leaves the first row half hidden, so once
  // the scroll settles after a close, glide back to the top if still near it.
  const snapAfterClose = useSharedValue(false);
  const SNAP_RANGE = 160;
  const scrollToRest = () => {
    flatListRef.current?.scrollToOffset({ offset: -headerHeight, animated: true });
  };
  const settle = (offsetY: number) => {
    "worklet";
    if (!snapAfterClose.value) return;
    snapAfterClose.value = false;
    if (offsetY > 0 && offsetY < SNAP_RANGE) runOnJS(scrollToRest)();
  };
  // A drag can end with or without momentum after it; if no momentum end has
  // settled things shortly after the drag, settle from the current position.
  const settleAfterDrag = () => {
    setTimeout(() => {
      if (!snapAfterClose.value) return;
      snapAfterClose.value = false;
      if (scrollY.value > 0 && scrollY.value < SNAP_RANGE) scrollToRest();
    }, 400);
  };

  // Only a user's pull should drag the search bar out. iOS also moves contentOffset
  // on its own (inset changes when tabs switch or the tab bar minimizes), and those
  // scroll events must not leave the bar peeking out below the header.
  const isDragging = useSharedValue(false);

  const scrollHandler = useAnimatedScrollHandler({
    onBeginDrag: () => {
      isDragging.value = true;
    },
    onEndDrag: () => {
      isDragging.value = false;
      if (snapAfterClose.value) runOnJS(settleAfterDrag)();
    },
    onMomentumEnd: (event) => {
      settle(event.contentOffset.y + headerHeight);
    },
    onScroll: (event) => {
      const offsetY = event.contentOffset.y + headerHeight;
      scrollY.value = offsetY;
      animHeight.value = offsetY * -1;

      if (offsetY < -30) {
        runOnJS(setSearchOpen)(true);
        // searchY.value = withTiming(3);
        // return;
      } else if (offsetY > 25 && !titleSearchValue) {
        if (searchOpen) snapAfterClose.value = true;
        runOnJS(setSearchOpen)(false);
        searchY.value = withTiming(-40);
        return;
      }

      if (searchOpen) {
        searchY.value = withTiming(3);
      } else if (isDragging.value) {
        // Follow the pull, but never past fully revealed.
        searchY.value = Math.min(-40 + animHeight.value, 0);
      } else {
        // Bounce-back after release, or a system-driven offset change: tuck it away.
        searchY.value = withTiming(-40);
      }
    },
  });

  const handleSetVisible = (opening: boolean) => {
    setSearchOpen(opening);
    if (!opening) {
      searchY.value = withTiming(-40);
      if (scrollY.value < SNAP_RANGE) scrollToRest();
    } else {
      searchY.value = withTiming(0);
    }
  };
  const getItemLayout = (data: any, index: number) => ({
    length: itemHeight,
    offset: itemHeight * index,
    index,
  });

  // Read inside the focus effect without re-running it whenever search toggles.
  const searchOpenRef = React.useRef(searchOpen);
  searchOpenRef.current = searchOpen;

  useFocusEffect(
    React.useCallback(() => {
      // Coming back from another tab: if the search is closed, make sure it is
      // fully hidden in case an inset change nudged it while we were away.
      if (!searchOpenRef.current) {
        isDragging.value = false;
        searchY.value = -40;
      }
      setTimeout(() => setHideAll(false), 0);
      return () => {
        setTimeout(() => setHideAll(true), 0);
      };
    }, [])
  );

  const renderItem = useCallback(
    ({ item, index }: { item: ShowItemType; index: number }) => {
      const column = (index % 2) as 0 | 1;
      return (
        <MovieAnimatedView index={index} scrollY={scrollY}>
          <Animated.View entering={FadeIn.duration(500)}>
            <MovieItem movie={item} hideAll={hideAll} column={column} />
          </Animated.View>
        </MovieAnimatedView>
      );
    },
    [hideAll, movies]
  );

  const hStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: searchY.value }],
    };
  });
  const listStyle = useAnimatedStyle(() => {
    // console.log("Flatlist PAdding", searchY.value);
    return {
      paddingTop: searchY.value + 40,
    };
  });

  return (
    <View className="flex-1 z-10">
      {/* The glass header doesn't hide anything behind it, so clip the search bar to a
          strip just below the header: it slides out from the header's edge as you pull. */}
      <View
        pointerEvents="box-none"
        className="w-full absolute z-20 overflow-hidden"
        style={{ top: headerHeight, height: 50 }}
      >
        <Animated.View style={[hStyle]} className="w-full absolute">
          <MovieSearch isVisible={searchOpen} handleSetVisible={handleSetVisible} searchY={searchY} />
        </Animated.View>
      </View>

      {movies.length === 0 && !moviesLoading && (
        <View className="flex-1 justify-center items-center">
          <Pressable
            onPress={() => {
              if (noMoviesText.action === "search") {
                router.push("/(auth)/(drawer)/(tabs)/search");
                setSearch(titleSearchValue);
                return;
              }
              // send to filter route
              router.push("/(auth)/(drawer)/(tabs)/home/filtermodal");
            }}
            className="justify-center items-center"
          >
            <Text className="text-xl font-semibold mb-2">{noMoviesText.text}</Text>
            <View className="flex-row border border-border items-center px-2 py-1 rounded-lg bg-secondary">
              {noMoviesText.action === "search" ? (
                <View className="p-2 flex-row items-center">
                  <SymbolView name="popcorn" size={50} tintColor={colors.primary} />
                  <Text className="text-xl font-semibold ml-3">Search?</Text>
                </View>
              ) : (
                <View className="p-2 flex-row items-center">
                  <FilterIcon color={colors.primary} size={50} />
                  <Text className="text-xl font-semibold ml-3">Change Filter?</Text>
                </View>
              )}
            </View>
          </Pressable>
        </View>
      )}
      <Animated.FlatList
        data={movies}
        ref={flatListRef}
        renderItem={renderItem}
        // extraData={hideActionBar}
        // keyExtractor={(item, index) => index.toString()}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        style={[listStyle, { zIndex: 10 }]}
        // Native tab bar floats over the list; let iOS add the bottom inset.
        contentInsetAdjustmentBehavior="automatic"
        // RN clamps scrollTo to the list's own contentInset, ignoring the header
        // inset iOS adds; without this, scrolling to the resting -headerHeight
        // offset lands at 0, under the header.
        scrollToOverflowEnabled
        columnWrapperStyle={{ marginHorizontal: horizontalMargin }}
        onScroll={scrollHandler}
        getItemLayout={getItemLayout}
        keyboardDismissMode="on-drag"
      />
      {/* <MovieSearch isVisible={showSearch} handleSetVisible={handleSetVisible} scrollY={scrollY} /> */}
    </View>
  );
};

export default React.memo(MoviesContainer);
