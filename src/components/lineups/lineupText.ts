import type { AutomaticLineup } from "@/store/lineups";

//~ What an empty automatic Lineup says, since movies can't be added to it directly
export const AUTOMATIC_HINT: Record<AutomaticLineup, string> = {
  upNext: "Movies you mark Up Next show up here.",
  watched: "Movies you mark watched show up here.",
};

export const movieCount = (count: number) => `${count} ${count === 1 ? "movie" : "movies"}`;
