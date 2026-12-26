import { useQuery } from "@tanstack/react-query";
import uuid from "react-native-uuid";
import { getCurrentUser } from "./dataAccess/localStorage-users";
import * as lineupDb from "./dataAccess/lineupDatabase";
import type { HomeLineup, Lineup, LineupShow } from "./dataAccess/lineupDatabase";
import { getMovieDatabase, withMovieTransaction } from "./dataAccess/movieDatabase";
import { movieKeys } from "./movieLibrary";
import { queryClient } from "./queryClient";

export type { AutomaticLineup, HomeLineup, Lineup, LineupShow } from "./dataAccess/lineupDatabase";

// Shows per row on the Lineups tab; the rest are on the Lineup's own screen
export const HOME_LINEUP_LIMIT = 15;

//~~ ------------------------------------------------------
//~~ Reads. The key sits under ["library", userId], so any Show change (watched, Up Next,
//~~ a new poster) also refreshes the Lineups. SQLite reads are synchronous, so
//~~ initialData fills the first render and no screen starts blank.
//~~ ------------------------------------------------------
const useLineupQuery = <T extends object>(name: string, param: string | number, read: (userId: string) => T) => {
  const userId = getCurrentUser()?.id ?? "";
  const { data } = useQuery({
    queryKey: [...movieKeys.lineups(userId), name, param],
    queryFn: () => read(userId),
    initialData: () => read(userId),
  });
  return data;
};

//~ The rows on the Lineups tab
export const useHomeLineups = (): HomeLineup[] =>
  useLineupQuery("home", "", (userId) =>
    lineupDb.listHomeLineups(getMovieDatabase(), userId, HOME_LINEUP_LIMIT)
  );

//~ Every Lineup, hidden ones included
export const useLineups = (): Lineup[] =>
  useLineupQuery("all", "", (userId) => lineupDb.listLineups(getMovieDatabase(), userId));

export const useLineup = (lineupId: string | undefined) =>
  useLineups().find((lineup) => lineup.id === lineupId);

//~ Every Show in one Lineup
export const useLineupShows = (lineupId: string): LineupShow[] =>
  useLineupQuery("shows", lineupId, (userId) => {
    const db = getMovieDatabase();
    const lineup = lineupDb.listLineups(db, userId).find(({ id }) => id === lineupId);
    return lineup ? lineupDb.listLineupShows(db, userId, lineup) : [];
  });

//~ The User's own Lineups that hold this Show. Automatic Lineups are never listed.
export const useShowLineupIds = (showId: number): string[] =>
  useLineupQuery("forShow", showId, (userId) =>
    lineupDb.listLineupIdsForShow(getMovieDatabase(), userId, showId)
  );

//~~ ------------------------------------------------------
//~~ Writes. Only the Lineup queries are refreshed: Lineups never change the Movies list,
//~~ except for the order of Up Next.
//~~ ------------------------------------------------------
const write = <A extends unknown[]>(
  task: (db: ReturnType<typeof getMovieDatabase>, userId: string, ...args: A) => void
) => {
  return (...args: A) => {
    const userId = getCurrentUser()?.id;
    if (!userId) throw new Error("Lineups could not be updated.");
    withMovieTransaction(() => task(getMovieDatabase(), userId, ...args));
    queryClient.invalidateQueries({ queryKey: movieKeys.lineups(userId) });
  };
};

export const newLineupId = () => uuid.v4() as string;

export const saveLineup = write(lineupDb.saveLineup);
export const deleteLineup = write(lineupDb.deleteLineup);
export const updateLineupOnHome = write(lineupDb.setLineupOnHome);
export const updateLineupOrder = write(lineupDb.setLineupPositions);
export const addShowsToLineup = write(lineupDb.addShowsToLineup);
export const removeShowFromLineup = write(lineupDb.removeShowFromLineup);

//~ Watched always follows its dates; every other Lineup can be put in order by hand
export const canReorderShows = (lineup: Pick<Lineup, "automatic">) =>
  lineup.automatic !== "watched";

const updateOwnLineupShowOrder = write(lineupDb.setLineupShowPositions);
const updateUpNextOrder = write(lineupDb.setUpNextOrder);

export const updateLineupShowOrder = (
  lineup: Pick<Lineup, "id" | "automatic">,
  orderedShowIds: number[]
) => {
  if (!canReorderShows(lineup)) return;
  if (!lineup.automatic) {
    updateOwnLineupShowOrder(lineup.id, orderedShowIds);
    return;
  }
  updateUpNextOrder(orderedShowIds);
  // Up Next First sorts the Movies list by the same marks
  queryClient.invalidateQueries({ queryKey: ["library", getCurrentUser()?.id] });
};
