import Constants from "expo-constants";
import dayjs from "dayjs";
import type { ProviderInfo } from "@markmccoid/tmdb_api";
import type { User } from "./dataAccess/localStorage-users";
import {
  parseProviders,
  parseShows,
  parseTags,
  readUserLibrary,
  replaceUserLibrary,
} from "./dataAccess/movieDatabase";
import { isAutomaticLineup, type BackupLineup } from "./dataAccess/lineupDatabase";
import type { ShowItemType, Tag } from "./movieTypes";
import useSettingsStore, {
  type SavedFilter,
  type SavedQuickSort,
  type SortField,
} from "./store.settings";
import useMovieUiStore from "./store.movieUi";
import { queryClient } from "./queryClient";
import { eventBus } from "./eventBus";

// A Backup holds one User's Library and Preferences (see GLOSSARY.md).
export const BACKUP_FORMAT = "little-ape-movies-backup";
export const BACKUP_VERSION = 1;

export type BackupPreferences = {
  searchColumns: 2 | 3;
  sortSettings: SortField[];
  upNextFirst: boolean;
  savedFilters: SavedFilter[];
  defaultFilter: string;
  savedQuickSorts: SavedQuickSort[];
};

export type Backup = {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  appVersion: string;
  userName: string;
  library: {
    shows: ShowItemType[];
    tags: Tag[];
    streamingProviders: ProviderInfo[];
    // Missing in backups made before Lineups existed
    lineups?: BackupLineup[];
  };
  preferences: BackupPreferences;
};

export class BackupError extends Error {}

//~~ BUILD ----------------------------------------------
export const buildBackup = (user: User): Backup => {
  const library = readUserLibrary(user.id);
  const settings = useSettingsStore.getState();
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    appVersion: Constants.expoConfig?.version ?? "unknown",
    userName: user.name,
    library: {
      shows: library.shows,
      tags: library.tagArray,
      streamingProviders: library.streamingProviders,
      lineups: library.lineups,
    },
    preferences: {
      searchColumns: settings.searchColumns,
      sortSettings: settings.sortSettings,
      upNextFirst: settings.upNextFirst,
      savedFilters: settings.savedFilters,
      defaultFilter: settings.defaultFilter,
      savedQuickSorts: settings.savedQuickSorts,
    },
  };
};

export const backupFileName = (user: User, date = new Date()) => {
  const safeName = user.name.replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "user";
  const day = dayjs(date).format("YYYY-MM-DD");
  return `little-ape-movies-${safeName}-${day}.json`;
};

//~~ PARSE / VALIDATE ----------------------------------------------
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const invalid = (detail: string) =>
  new BackupError(`This file is not a valid Little Ape Movies backup (${detail}).`);

const isSortField = (value: unknown): value is SortField =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.index === "number" &&
  typeof value.active === "boolean" &&
  (value.sortDirection === "asc" || value.sortDirection === "desc") &&
  typeof value.sortField === "string" &&
  typeof value.title === "string" &&
  (value.type === "alpha" || value.type === "date" || value.type === "number");

const isStringArrayOrMissing = (value: unknown) =>
  value === undefined || (Array.isArray(value) && value.every((v) => typeof v === "string"));

const isInclusionOrMissing = (value: unknown) =>
  value === undefined || value === "off" || value === "include" || value === "exclude";

const isSavedFilter = (value: unknown): value is SavedFilter =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.name === "string" &&
  typeof value.index === "number" &&
  (value.favorite === undefined || typeof value.favorite === "boolean") &&
  isRecord(value.filter) &&
  isInclusionOrMissing(value.filter.filterIsWatched) &&
  isInclusionOrMissing(value.filter.filterIsFavorited) &&
  isInclusionOrMissing(value.filter.filterIsUpNext) &&
  (value.upNextFirst === undefined || typeof value.upNextFirst === "boolean") &&
  isStringArrayOrMissing(value.filter.includeTags) &&
  isStringArrayOrMissing(value.filter.excludeTags) &&
  isStringArrayOrMissing(value.filter.includeGenres) &&
  isStringArrayOrMissing(value.filter.excludeGenres) &&
  Array.isArray(value.sort) &&
  value.sort.every(isSortField);

const isQuickSort = (value: unknown): value is SavedQuickSort =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.index === "number" &&
  typeof value.name === "string" &&
  Array.isArray(value.sort) &&
  value.sort.every(isSortField);

const isBackupLineup = (value: unknown): value is BackupLineup =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.name === "string" &&
  typeof value.showOnHome === "boolean" &&
  (value.automatic === null || isAutomaticLineup(value.automatic)) &&
  Array.isArray(value.showIds) &&
  value.showIds.every((showId) => typeof showId === "number");

const parseLineups = (value: unknown): BackupLineup[] | undefined => {
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || !value.every(isBackupLineup)) throw invalid("lineups");
  if (new Set(value.map((lineup) => lineup.id)).size !== value.length) {
    throw invalid("duplicate lineup");
  }
  return value;
};

const parsePreferences = (value: unknown): BackupPreferences => {
  if (!isRecord(value)) throw invalid("preferences are missing");
  const { searchColumns, sortSettings, upNextFirst, savedFilters, defaultFilter, savedQuickSorts } =
    value;
  if (searchColumns !== 2 && searchColumns !== 3) throw invalid("search columns");
  if (!Array.isArray(sortSettings) || !sortSettings.every(isSortField)) {
    throw invalid("sort settings");
  }
  if (!Array.isArray(savedFilters) || !savedFilters.every(isSavedFilter)) {
    throw invalid("saved filters");
  }
  if (typeof defaultFilter !== "string") throw invalid("default filter");
  // Backups made before Up Next existed have no upNextFirst.
  if (upNextFirst !== undefined && typeof upNextFirst !== "boolean") throw invalid("up next");
  if (!Array.isArray(savedQuickSorts) || !savedQuickSorts.every(isQuickSort)) {
    throw invalid("quick sorts");
  }
  return {
    searchColumns,
    sortSettings,
    upNextFirst: upNextFirst ?? false,
    savedFilters,
    defaultFilter,
    savedQuickSorts,
  };
};

// Checks the whole file. Any problem rejects it, so nothing is half-imported.
export const parseBackup = (raw: string): Backup => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw invalid("not JSON");
  }
  if (!isRecord(parsed) || parsed.format !== BACKUP_FORMAT) throw invalid("unknown format");
  if (typeof parsed.version !== "number") throw invalid("missing version");
  if (parsed.version > BACKUP_VERSION) {
    throw new BackupError(
      "This backup was made by a newer version of Little Ape Movies. Update the app and try again."
    );
  }
  if (!isRecord(parsed.library)) throw invalid("library is missing");

  let shows: ShowItemType[];
  let tags: Tag[];
  let streamingProviders: ProviderInfo[];
  try {
    shows = parseShows(parsed.library.shows);
    tags = parseTags(parsed.library.tags);
    streamingProviders = parseProviders(parsed.library.streamingProviders);
  } catch {
    throw invalid("a movie or tag is malformed");
  }
  const tagIds = new Set<string>();
  for (const tag of tags) {
    if (tagIds.has(tag.id)) throw invalid("duplicate tag");
    tagIds.add(tag.id);
  }

  return {
    format: BACKUP_FORMAT,
    version: parsed.version,
    exportedAt: typeof parsed.exportedAt === "string" ? parsed.exportedAt : "",
    appVersion: typeof parsed.appVersion === "string" ? parsed.appVersion : "unknown",
    userName: typeof parsed.userName === "string" ? parsed.userName : "unknown",
    library: {
      shows,
      tags,
      streamingProviders,
      lineups: parseLineups(parsed.library.lineups),
    },
    preferences: parsePreferences(parsed.preferences),
  };
};

//~~ APPLY ----------------------------------------------
// Replaces the user's whole Library and Preferences. Never merges.
export const applyBackup = (user: User, backup: Backup) => {
  replaceUserLibrary(user.id, {
    shows: backup.library.shows,
    tagArray: backup.library.tags,
    streamingProviders: backup.library.streamingProviders,
    lineups: backup.library.lineups,
  });

  useMovieUiStore.getState().clearPendingChanges();
  // The Active Filter belonged to the old data, so it is cleared rather than imported.
  useSettingsStore.setState({
    ...backup.preferences,
    filterCriteria: {},
    titleSearchValue: undefined,
    titleSearchScope: "all",
  });

  // reset (not remove) so mounted lists refetch the new library straight away.
  void queryClient.resetQueries({ queryKey: ["library"] });
  eventBus.publish("TAG_SEARCH_RESULTS");
};

export const activateDefaultFilter = () => {
  const { defaultFilter, actions } = useSettingsStore.getState();
  if (defaultFilter) actions.activateSavedFilter(defaultFilter);
};
