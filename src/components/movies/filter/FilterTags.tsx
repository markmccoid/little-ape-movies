import { View } from "react-native";
import React, { useCallback, useMemo } from "react";
import { useSettingsActions } from "@/store/store.settings";
import useFilterTags from "./useFilterTags";
import TagCloudEnhanced, {
  TagItem as TagItemEnhanced,
} from "@/components/common/TagCloud/TagCloudEnhanced";
import useOptimisticFilterState, {
  cycleFilterState,
  FilterState,
  longPressFilterState,
} from "./useOptimisticFilterState";

/**
 * Tags are merged with the filterCriteria include/exclude lists (useFilterTags) to give each
 * tag a state of "off" | "include" | "exclude".
 * Tap cycles off -> include -> exclude -> off. Long press toggles off <-> exclude.
 * State changes are applied optimistically (useOptimisticFilterState) and committed to the
 * settings store after the chip has repainted.
 */
const FilterTags = () => {
  const mergedTags = useFilterTags();
  const actions = useSettingsActions();

  const storeStates = useMemo(
    () => Object.fromEntries(mergedTags.map((tag) => [tag.id, tag.state])),
    [mergedTags]
  );

  const commit = useCallback(
    (tagId: string, newState: FilterState) => {
      if (newState === "off") {
        actions.updateTagsFilter("include", tagId, "remove");
        actions.updateTagsFilter("exclude", tagId, "remove");
        return;
      }
      // Adding to one list also removes the tag from the other
      actions.updateTagsFilter(newState, tagId, "add");
    },
    [actions]
  );

  const { states, getState, setState } = useOptimisticFilterState(storeStates, commit);

  const handleTagSelect = useCallback(
    async (tagId: string) => setState(tagId, cycleFilterState(getState(tagId))),
    [getState, setState]
  );
  const handleLongPress = useCallback(
    (tagId: string) => setState(tagId, longPressFilterState(getState(tagId))),
    [getState, setState]
  );

  return (
    <View>
      <TagCloudEnhanced>
        {mergedTags.map((tag) => (
          <TagItemEnhanced
            key={tag.id}
            tagId={tag.id}
            tagName={tag.name}
            size="s"
            state={states[tag.id] ?? "off"}
            onToggleTag={handleTagSelect}
            onLongPress={handleLongPress}
            type="threestate"
            immediate
          />
        ))}
      </TagCloudEnhanced>
    </View>
  );
};

export default FilterTags;
