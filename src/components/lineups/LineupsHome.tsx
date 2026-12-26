import { router, Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { Text } from "@/components/ui/text";
import { useCustomTheme } from "@/lib/colorThemes";
import { useHomeLineups } from "@/store/lineups";
import useSettingsStore from "@/store/store.settings";
import { useTags } from "@/store/store.shows";
import { openMovies, openMoviesWithSavedFilter } from "@/utils/openMovies";
import LineupRow from "./LineupRow";

const newLineup = () => router.push("/lineupeditor");
const editLineups = () => router.push("/(auth)/settings/lineups", { withAnchor: true });

const LineupsHome = () => {
  const { colors } = useCustomTheme();
  const lineups = useHomeLineups();
  const tags = useTags();
  const savedFilters = useSettingsStore((state) => state.savedFilters);
  const pinnedFilters = savedFilters.filter((filter) => filter.favorite);

  return (
    <>
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button
          icon="gearshape"
          accessibilityLabel="Settings"
          onPress={() => router.push("/settings")}
        />
      </Stack.Toolbar>
      <Stack.Toolbar placement="right">
        {/* The way out of Lineups: each choice opens Movies already filtered */}
        <Stack.Toolbar.Menu
          icon="line.3.horizontal.decrease"
          title="Browse Movies"
          accessibilityLabel="Browse Movies"
        >
          <Stack.Toolbar.MenuAction icon="film" onPress={() => openMovies()}>
            All Movies
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction
            icon="sparkles"
            onPress={() => openMovies({ filterIsFavorited: "include" })}
          >
            Favorites
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.Menu icon="tag" title="By Tag" hidden={tags.length === 0}>
            {tags.map((tag) => (
              <Stack.Toolbar.MenuAction
                key={tag.id}
                onPress={() => openMovies({ includeTags: [tag.id] })}
              >
                {tag.name}
              </Stack.Toolbar.MenuAction>
            ))}
          </Stack.Toolbar.Menu>
          <Stack.Toolbar.Menu inline title="Saved Filters" hidden={pinnedFilters.length === 0}>
            {pinnedFilters.map((filter) => (
              <Stack.Toolbar.MenuAction
                key={filter.id}
                onPress={() => openMoviesWithSavedFilter(filter.id)}
              >
                {filter.name}
              </Stack.Toolbar.MenuAction>
            ))}
          </Stack.Toolbar.Menu>
        </Stack.Toolbar.Menu>
        <Stack.Toolbar.Menu icon="ellipsis" accessibilityLabel="Lineup options">
          <Stack.Toolbar.MenuAction icon="plus" onPress={newLineup}>
            New Lineup
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction icon="list.bullet" onPress={editLineups}>
            Edit Lineups
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>

      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 24, gap: 26 }}
      >
        {lineups.map((lineup, index) => (
          // Rows slide into place when one is hidden, shown or reordered
          <Animated.View key={lineup.id} layout={LinearTransition.duration(300)}>
            <LineupRow lineup={lineup} isLead={index === 0} />
          </Animated.View>
        ))}
        {/* The two automatic Lineups always exist, so an empty screen means all are hidden */}
        {lineups.length === 0 && (
          <View className="items-center gap-3 px-8 pt-24">
            <SymbolView name="rectangle.stack" size={54} tintColor={colors.primary} />
            <Text className="text-center text-2xl font-bold">Every Lineup Is Hidden</Text>
            <Text className="text-center">Turn one on to see it here.</Text>
            <Pressable
              accessibilityRole="button"
              onPress={editLineups}
              className="mt-2 rounded-full bg-primary px-6 py-3 active:opacity-70"
            >
              <Text className="text-lg font-semibold text-primary-foreground">Edit Lineups</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </>
  );
};

export default LineupsHome;
