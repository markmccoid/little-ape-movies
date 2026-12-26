import { router } from "expo-router";
import useSettingsStore, { type FilterCriteria } from "@/store/store.settings";

//~~ ------------------------------------------------------
//~~ Go to the Movies tab with a given filter on. It replaces the Active Filter
//~~ and any title search; the sort is kept.
//~~ ------------------------------------------------------
export const openMovies = (filter: FilterCriteria = {}) => {
  useSettingsStore.getState().actions.replaceFilters(filter);
  router.navigate("/movies");
};

//~ Saved Filters bring their own sort
export const openMoviesWithSavedFilter = (filterId: string) => {
  const { replaceFilters, activateSavedFilter } = useSettingsStore.getState().actions;
  replaceFilters({});
  activateSavedFilter(filterId);
  router.navigate("/movies");
};
