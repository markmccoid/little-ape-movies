import { router, Stack, useNavigation } from "expo-router";
import { SymbolView } from "expo-symbols";
import React, { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedRef } from "react-native-reanimated";
import Sortable, { type SortableGridRenderItem } from "react-native-sortables";
import { Text } from "@/components/ui/text";
import { useCustomTheme } from "@/lib/colorThemes";
import {
  canReorderShows,
  updateLineupShowOrder,
  useLineup,
  useLineupShows,
  type Lineup,
  type LineupShow,
} from "@/store/lineups";
import LineupGridItem from "./LineupGridItem";
import { AUTOMATIC_HINT } from "./lineupText";

const EDGE = 16;
const COLUMN_GAP = 14;
const ROW_GAP = 18;

type GridProps = { lineup: Lineup; shows: LineupShow[]; width: number };

//~ Watched is ordered by date, so this is a plain list. It can hold every movie the User has
//~ watched, and FlatList only mounts what is near the screen.
const WatchedGrid = ({ lineup, shows, width }: GridProps) => {
  const { colors } = useCustomTheme();
  return (
    <FlatList
      data={shows}
      numColumns={2}
      keyExtractor={(show) => String(show.id)}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: colors.background }}
      columnWrapperStyle={{ gap: COLUMN_GAP }}
      contentContainerStyle={{
        paddingHorizontal: EDGE,
        paddingTop: 8,
        paddingBottom: 24,
        gap: ROW_GAP,
      }}
      renderItem={({ item }) => <LineupGridItem show={item} lineup={lineup} width={width} />}
    />
  );
};

//~ Up Next or the User's own Lineup. Posters only move while reordering; at any other time a
//~ long press belongs to their menu. Both use this one grid, so it keeps its scroll position.
//~ Every card is mounted (react-native-sortables does not virtualize).
const SortableLineupGrid = ({
  lineup,
  shows,
  width,
  isReordering,
}: GridProps & { isReordering: boolean }) => {
  const { colors } = useCustomTheme();
  const scrollableRef = useAnimatedRef<Animated.ScrollView>();
  const renderItem = useCallback<SortableGridRenderItem<LineupShow>>(
    ({ item }) => (
      <LineupGridItem show={item} lineup={lineup} width={width} isReordering={isReordering} />
    ),
    [lineup, width, isReordering]
  );

  return (
    <Animated.ScrollView
      ref={scrollableRef}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingHorizontal: EDGE, paddingTop: 8, paddingBottom: 24 }}
    >
      <Sortable.Grid
        columns={2}
        data={shows}
        renderItem={renderItem}
        keyExtractor={(show) => String(show.id)}
        rowGap={ROW_GAP}
        columnGap={COLUMN_GAP}
        scrollableRef={scrollableRef}
        sortEnabled={isReordering}
        hapticsEnabled
        onDragEnd={({ indexToKey }) => updateLineupShowOrder(lineup, indexToKey.map(Number))}
      />
    </Animated.ScrollView>
  );
};

//~ A whole Lineup, two across
const LineupGrid = ({ lineupId }: { lineupId: string }) => {
  const { colors } = useCustomTheme();
  const lineup = useLineup(lineupId);
  const shows = useLineupShows(lineupId);
  const [isReordering, setIsReordering] = useState(false);
  const navigation = useNavigation();
  const { width: windowWidth } = useWindowDimensions();
  const width = (windowWidth - EDGE * 2 - COLUMN_GAP) / 2;

  // Deleted from the editor, which opens on top of this screen
  const isDeleted = !lineup;
  useEffect(() => {
    if (isDeleted) navigation.goBack();
  }, [isDeleted, navigation]);
  if (!lineup) return null;

  const addMovies = () => router.push({ pathname: "/lineupaddmovies", params: { lineupId } });

  return (
    <>
      <Stack.Screen options={{ title: isReordering ? "Drag to Reorder" : lineup.name }} />
      {canReorderShows(lineup) && (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Button
            icon="plus"
            accessibilityLabel="Add Movies"
            hidden={isReordering || !!lineup.automatic}
            onPress={addMovies}
          />
          <Stack.Toolbar.Button
            icon={isReordering ? "checkmark" : "arrow.up.arrow.down"}
            accessibilityLabel={
              isReordering
                ? "Done"
                : lineup.automatic
                  ? "Reorder Movies"
                  : "Reorder or Remove Movies"
            }
            hidden={shows.length === 0 && !isReordering}
            onPress={() => setIsReordering((reordering) => !reordering)}
          />
          <Stack.Toolbar.Button
            icon="slider.horizontal.3"
            accessibilityLabel="Edit Lineup"
            hidden={isReordering || !!lineup.automatic}
            onPress={() => router.push({ pathname: "/lineupeditor", params: { lineupId } })}
          />
        </Stack.Toolbar>
      )}
      {shows.length === 0 ? (
        <View className="flex-1 items-center justify-center gap-3 bg-background px-8">
          <SymbolView name="popcorn" size={54} tintColor={colors.primary} />
          <Text className="text-2xl font-bold">No Movies Yet</Text>
          {lineup.automatic ? (
            <Text className="text-center">{AUTOMATIC_HINT[lineup.automatic]}</Text>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={addMovies}
              className="rounded-full bg-primary px-6 py-3 active:opacity-70"
            >
              <Text className="text-lg font-semibold text-primary-foreground">Add Movies</Text>
            </Pressable>
          )}
        </View>
      ) : canReorderShows(lineup) ? (
        <SortableLineupGrid
          lineup={lineup}
          shows={shows}
          width={width}
          isReordering={isReordering}
        />
      ) : (
        <WatchedGrid lineup={lineup} shows={shows} width={width} />
      )}
    </>
  );
};

export default LineupGrid;
