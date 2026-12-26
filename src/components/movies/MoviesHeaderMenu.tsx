import { router, Stack } from "expo-router";
import React from "react";
import useSettingsStore, { useSettingsActions } from "@/store/store.settings";

const editSavedFilters = () =>
  router.push("/(auth)/settings/savedfiltersroute", { withAnchor: true });
const editQuickSorts = () => router.push("/(auth)/settings/quicksortroute", { withAnchor: true });

//~ Left side of the Movies header: Settings, and the Saved Filters and Quick Sorts
const MoviesHeaderMenu = () => {
  const savedFilters = useSettingsStore((state) => state.savedFilters);
  const quickSorts = useSettingsStore((state) => state.savedQuickSorts);
  const { activateSavedFilter, updateSortSettings } = useSettingsActions();
  const pinnedFilters = savedFilters.filter((filter) => filter.favorite);

  return (
    <Stack.Toolbar placement="left">
      <Stack.Toolbar.Button
        icon="gearshape"
        accessibilityLabel="Settings"
        onPress={() => router.push("/settings")}
      />
      <Stack.Toolbar.Menu icon="bookmark" accessibilityLabel="Saved Filters and Quick Sorts">
        <Stack.Toolbar.Menu inline title="Saved Filters" hidden={pinnedFilters.length === 0}>
          {pinnedFilters.map((filter) => (
            <Stack.Toolbar.MenuAction
              key={filter.id}
              onPress={() => activateSavedFilter(filter.id)}
            >
              {filter.name}
            </Stack.Toolbar.MenuAction>
          ))}
        </Stack.Toolbar.Menu>
        <Stack.Toolbar.Menu inline title="Quick Sorts" hidden={quickSorts.length === 0}>
          {quickSorts.map((quickSort) => (
            <Stack.Toolbar.MenuAction
              key={quickSort.id}
              onPress={() => updateSortSettings(quickSort.sort)}
            >
              {quickSort.name}
            </Stack.Toolbar.MenuAction>
          ))}
        </Stack.Toolbar.Menu>
        <Stack.Toolbar.Menu inline>
          <Stack.Toolbar.MenuAction
            icon="line.3.horizontal.decrease"
            onPress={editSavedFilters}
          >
            Edit Saved Filters
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction icon="arrow.up.arrow.down" onPress={editQuickSorts}>
            Edit Quick Sorts
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
      </Stack.Toolbar.Menu>
    </Stack.Toolbar>
  );
};

export default MoviesHeaderMenu;
