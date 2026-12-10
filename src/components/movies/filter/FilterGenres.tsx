import { View } from "react-native";
import React, { useCallback, useMemo } from "react";
import GenreCloudEnhanced, { GenreItem } from "@/components/common/TagCloud/GenreCloudEnhanced";
import useFilterGenres from "./useFilterGenres";
import { useSettingsActions } from "@/store/store.settings";
import useOptimisticFilterState, {
  cycleFilterState,
  FilterState,
  longPressFilterState,
} from "./useOptimisticFilterState";

/**
 * Tap cycles off -> include -> exclude -> off. Long press toggles off <-> exclude.
 * State changes are applied optimistically (useOptimisticFilterState) and committed to the
 * settings store after the chip has repainted.
 */
const FilterGenres = () => {
  const genres = useFilterGenres();
  const actions = useSettingsActions();

  const storeStates = useMemo(
    () => Object.fromEntries(genres.map((g) => [g.genre, g.state])),
    [genres]
  );

  const commit = useCallback(
    (genre: string, newState: FilterState) => {
      if (newState === "off") {
        actions.updateGenresFilter("include", genre, "remove");
        actions.updateGenresFilter("exclude", genre, "remove");
        return;
      }
      // Adding to one list also removes the genre from the other
      actions.updateGenresFilter(newState, genre, "add");
    },
    [actions]
  );

  const { states, getState, setState } = useOptimisticFilterState(storeStates, commit);

  const handleGenreSelect = useCallback(
    async (genre: string) => setState(genre, cycleFilterState(getState(genre))),
    [getState, setState]
  );
  const handleLongPress = useCallback(
    (genre: string) => setState(genre, longPressFilterState(getState(genre))),
    [getState, setState]
  );

  return (
    <View>
      <GenreCloudEnhanced>
        {genres.map((genre) => (
          <GenreItem
            key={genre.genre}
            tagId={genre.genre}
            tagName={genre.genre}
            state={states[genre.genre] ?? "off"}
            size="s"
            onToggleTag={handleGenreSelect}
            onLongPress={handleLongPress}
          />
        ))}
      </GenreCloudEnhanced>
    </View>
  );
};

export default FilterGenres;
