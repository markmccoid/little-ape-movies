//~~ ------------------------------------------------------
//~~ Movie detail and person screens are registered in every tab's stack, so opening one
//~~ keeps the user in the tab they are on. These turn the current path into that tab.
//~~ ------------------------------------------------------
const TABS = ["lineups", "movies", "search"] as const;
export type AppTab = (typeof TABS)[number];

export const tabFor = (currentPathname: string): AppTab =>
  TABS.find((tab) => currentPathname.split("/")[1] === tab) ?? "movies";

export const movieDetailPathnameFor = (currentPathname: string) =>
  `/${tabFor(currentPathname)}/[showId]` as const;
