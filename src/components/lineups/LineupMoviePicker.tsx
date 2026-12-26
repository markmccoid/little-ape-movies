import { router, Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import React, { useMemo, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import MovieImage from "@/components/common/MovieImage";
import { Text } from "@/components/ui/text";
import { useCustomTheme } from "@/lib/colorThemes";
import {
  addShowsToLineup,
  removeShowFromLineup,
  useLineup,
  useLineupShows,
} from "@/store/lineups";
import { getCurrentUser } from "@/store/dataAccess/localStorage-users";
import { listShows } from "@/store/dataAccess/movieDatabase";
import { useTags, type ShowItemType } from "@/store/store.shows";
import TagFilterMenu from "./TagFilterMenu";

const findMovies = (titleSearch: string, includeTags: string[], notInLineup: boolean) => {
  const userId = getCurrentUser()?.id;
  if (!userId) return [];
  return listShows(userId, {
    titleSearch,
    // The search and the filters combine
    titleSearchScope: "filteronly",
    watched: "off",
    favorited: "off",
    upNext: "off",
    upNextFirst: false,
    notInLineup,
    // Like the Movies tag filter, a movie must have every chosen tag
    includeTags,
    excludeTags: [],
    includeGenres: [],
    excludeGenres: [],
    sort: [{ field: "title", direction: "asc" }],
  });
};

//~ Tick movies in and out of one Lineup. Each tap is saved right away.
const LineupMoviePicker = ({ lineupId }: { lineupId: string }) => {
  const { colors } = useCustomTheme();
  const lineup = useLineup(lineupId);
  const members = useLineupShows(lineupId);
  const memberIds = useMemo(() => new Set(members.map((show) => show.id)), [members]);
  const tags = useTags();
  const [search, setSearch] = useState("");
  const [unassignedOnly, setUnassignedOnly] = useState(false);
  const [tagIds, setTagIds] = useState<string[]>([]);
  const selectedTags = tags.filter((tag) => tagIds.includes(tag.id));
  const isNarrowed = unassignedOnly || selectedTags.length > 0;

  const toggleTag = (tagId: string) =>
    setTagIds((current) =>
      current.includes(tagId) ? current.filter((id) => id !== tagId) : [...current, tagId]
    );

  // Read once per search or filter on purpose, not through React Query: with
  // "Not in a Lineup" a movie must stay on screen after it is ticked.
  const movies = useMemo(
    () => findMovies(search, tagIds, unassignedOnly),
    [search, tagIds, unassignedOnly]
  );
  const missing = movies.filter((movie) => !memberIds.has(movie.id));

  const renderMovie = ({ item }: { item: ShowItemType }) => {
    const isMember = memberIds.has(item.id);
    return (
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={item.title}
        accessibilityState={{ checked: isMember }}
        onPress={() =>
          isMember ? removeShowFromLineup(lineupId, item.id) : addShowsToLineup(lineupId, [item.id])
        }
        className="flex-row items-center gap-3 px-4 py-1.5 active:opacity-60"
      >
        <View className="overflow-hidden" style={{ borderRadius: 8 }}>
          <MovieImage
            posterURL={item.posterURL}
            // The row shows the title, so a default poster doesn't repeat it
            title=""
            imageWidth={44}
          />
        </View>
        <Text numberOfLines={2} className="flex-1 text-lg">
          {item.title}
        </Text>
        <SymbolView
          name={isMember ? "checkmark.circle.fill" : "circle"}
          size={26}
          tintColor={isMember ? colors.primary : `${colors.text}60`}
        />
      </Pressable>
    );
  };

  return (
    <>
      <Stack.Screen options={{ title: lineup?.name ?? "Add Movies" }} />
      <Stack.SearchBar
        placeholder="Search by title"
        // Under the title. iOS 26 would otherwise float it over the end of the list.
        placement="stacked"
        autoCapitalize="none"
        hideWhenScrolling={false}
        // Keeps the filter buttons in reach while searching
        hideNavigationBar={false}
        onChangeText={(event) => setSearch(event.nativeEvent.text)}
        onCancelButtonPress={() => setSearch("")}
      />
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Menu
          icon="line.3.horizontal.decrease"
          title="Show"
          accessibilityLabel="Filter movies"
        >
          <Stack.Toolbar.MenuAction isOn={!unassignedOnly} onPress={() => setUnassignedOnly(false)}>
            All Movies
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction isOn={unassignedOnly} onPress={() => setUnassignedOnly(true)}>
            Not in a Lineup
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
        <Stack.Toolbar.View hidden={tags.length === 0}>
          <TagFilterMenu
            tags={tags}
            selectedIds={selectedTags.map((tag) => tag.id)}
            onToggle={toggleTag}
            onClear={() => setTagIds([])}
          />
        </Stack.Toolbar.View>
      </Stack.Toolbar>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="checkmark"
          variant="prominent"
          tintColor={colors.primary}
          accessibilityLabel="Done"
          onPress={() => router.back()}
        />
      </Stack.Toolbar>
      <FlatList
        data={movies}
        extraData={memberIds}
        keyExtractor={(movie) => String(movie.id)}
        renderItem={renderMovie}
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={{ paddingBottom: 40 }}
        ListHeaderComponent={
          <View className="flex-row items-center justify-between px-4 pb-2 pt-1">
            <Text className="flex-1 pr-3">
              {unassignedOnly ? "Not in a Lineup" : "All Movies"}
              {selectedTags.length > 0 && `, tagged ${selectedTags.map((t) => t.name).join(" + ")}`}
              {` (${movies.length})`}
            </Text>
            {/* Only for a narrowed list, so one tap can't add the whole library */}
            {isNarrowed && missing.length > 0 && (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  addShowsToLineup(
                    lineupId,
                    missing.map((movie) => movie.id)
                  )
                }
                className="rounded-full bg-primary px-3 py-1.5 active:opacity-70"
              >
                <Text className="font-semibold text-primary-foreground">
                  {`Add All ${missing.length}`}
                </Text>
              </Pressable>
            )}
          </View>
        }
        ListEmptyComponent={<Text className="px-4 pt-10 text-center">No movies found.</Text>}
      />
    </>
  );
};

export default LineupMoviePicker;
