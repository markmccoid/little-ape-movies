import type { SQLiteDatabase } from "expo-sqlite";

//~~ ------------------------------------------------------
//~~ Lineups: named rows of Shows on the Lineups tab (see GLOSSARY.md).
//~~ An Automatic Lineup has a row here only for its place and visibility. Its Shows come
//~~ from their watched / Up Next marks, so it never has lineup_shows rows.
//~~ Positions only give the order; removing a Show can leave gaps.
//~~ These functions do not open a transaction. Callers that need one wrap them.
//~~ ------------------------------------------------------
export type AutomaticLineup = "upNext" | "watched";

export type Lineup = {
  id: string;
  name: string;
  showOnHome: boolean;
  // Set only on the two Lineups the app keeps filled by itself
  automatic: AutomaticLineup | null;
  showCount: number;
};

// Only what a poster draws, so the Lineups tab stays light
export type LineupShow = {
  id: number;
  title: string;
  posterURL?: string;
  watched?: number;
  upNext?: number;
};

export type HomeLineup = Lineup & { shows: LineupShow[] };

export type BackupLineup = {
  id: string;
  name: string;
  showOnHome: boolean;
  automatic: AutomaticLineup | null;
  showIds: number[];
};

const AUTOMATIC_LINEUPS: { id: string; name: string; automatic: AutomaticLineup }[] = [
  { id: "auto-up-next", name: "Up Next", automatic: "upNext" },
  { id: "auto-watched", name: "Watched", automatic: "watched" },
];

// Which Shows an Automatic Lineup holds, and their order: Up Next oldest mark first unless the
// User moves them (as in Up Next First), Watched most recent first.
const AUTOMATIC_RULES: Record<AutomaticLineup, { where: string; orderBy: string }> = {
  upNext: { where: "s.up_next IS NOT NULL", orderBy: "s.up_next ASC, s.id ASC" },
  watched: { where: "s.watched IS NOT NULL", orderBy: "s.watched DESC, s.id ASC" },
};

export const isAutomaticLineup = (value: unknown): value is AutomaticLineup =>
  value === "upNext" || value === "watched";

export const createLineupTables = (db: SQLiteDatabase) => {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS lineups (
      user_id TEXT NOT NULL,
      id TEXT NOT NULL,
      name TEXT NOT NULL,
      pos INTEGER NOT NULL,
      show_on_home INTEGER NOT NULL,
      automatic TEXT,
      PRIMARY KEY (user_id, id)
    );
    CREATE TABLE IF NOT EXISTS lineup_shows (
      user_id TEXT NOT NULL,
      lineup_id TEXT NOT NULL,
      show_id INTEGER NOT NULL,
      pos INTEGER NOT NULL,
      PRIMARY KEY (user_id, lineup_id, show_id),
      FOREIGN KEY (user_id, lineup_id) REFERENCES lineups (user_id, id) ON DELETE CASCADE,
      FOREIGN KEY (user_id, show_id) REFERENCES shows (user_id, id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS lineup_shows_by_show ON lineup_shows (user_id, show_id);
  `);
};

const nextLineupPosition = (db: SQLiteDatabase, userId: string) =>
  db.getFirstSync<{ pos: number }>(
    "SELECT COALESCE(MAX(pos), -1) + 1 AS pos FROM lineups WHERE user_id = ?",
    userId
  )?.pos ?? 0;

//~ Gives the User the Automatic Lineups they are missing. Existing ones keep their place.
export const ensureAutomaticLineups = (db: SQLiteDatabase, userId: string) => {
  for (const { id, name, automatic } of AUTOMATIC_LINEUPS) {
    db.runSync(
      `INSERT INTO lineups (user_id, id, name, pos, show_on_home, automatic)
       VALUES (?, ?, ?, ?, 1, ?)
       ON CONFLICT (user_id, id) DO NOTHING`,
      userId,
      id,
      name,
      nextLineupPosition(db, userId),
      automatic
    );
  }
};

//# ======================================================
//# READS
//# ======================================================
type LineupRow = {
  id: string;
  name: string;
  show_on_home: number;
  automatic: string | null;
  member_count: number;
};

const countAutomatic = (db: SQLiteDatabase, userId: string, automatic: AutomaticLineup) =>
  db.getFirstSync<{ total: number }>(
    `SELECT COUNT(*) AS total FROM shows s WHERE s.user_id = ? AND ${AUTOMATIC_RULES[automatic].where}`,
    userId
  )?.total ?? 0;

//~ Every Lineup in its order on the Lineups tab, hidden ones included
export const listLineups = (db: SQLiteDatabase, userId: string): Lineup[] =>
  db
    .getAllSync<LineupRow>(
      `SELECT l.id, l.name, l.show_on_home, l.automatic,
         (SELECT COUNT(*) FROM lineup_shows ls
          WHERE ls.user_id = l.user_id AND ls.lineup_id = l.id) AS member_count
       FROM lineups l
       WHERE l.user_id = ?
       ORDER BY l.pos ASC, l.rowid ASC`,
      userId
    )
    .map((row) => {
      const automatic = isAutomaticLineup(row.automatic) ? row.automatic : null;
      return {
        id: row.id,
        name: row.name,
        showOnHome: row.show_on_home === 1,
        automatic,
        showCount: automatic ? countAutomatic(db, userId, automatic) : row.member_count,
      };
    });

type LineupShowRow = {
  id: number;
  title: string;
  poster_url: string | null;
  watched: number | null;
  up_next: number | null;
};

//~ The Shows in one Lineup, in order. SQLite reads a negative limit as "no limit".
export const listLineupShows = (
  db: SQLiteDatabase,
  userId: string,
  lineup: Pick<Lineup, "id" | "automatic">,
  limit = -1
): LineupShow[] => {
  const columns = "s.id, s.title, s.poster_url, s.watched, s.up_next";
  let rows: LineupShowRow[];
  if (lineup.automatic) {
    const { where, orderBy } = AUTOMATIC_RULES[lineup.automatic];
    rows = db.getAllSync<LineupShowRow>(
      `SELECT ${columns} FROM shows s WHERE s.user_id = ? AND ${where} ORDER BY ${orderBy} LIMIT ?`,
      userId,
      limit
    );
  } else {
    rows = db.getAllSync<LineupShowRow>(
      `SELECT ${columns}
       FROM lineup_shows ls
       JOIN shows s ON s.user_id = ls.user_id AND s.id = ls.show_id
       WHERE ls.user_id = ? AND ls.lineup_id = ?
       ORDER BY ls.pos ASC, s.id ASC
       LIMIT ?`,
      userId,
      lineup.id,
      limit
    );
  }
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    posterURL: row.poster_url ?? undefined,
    watched: row.watched ?? undefined,
    upNext: row.up_next ?? undefined,
  }));
};

//~ The Lineups shown on the Lineups tab, each with its first `showLimit` Shows
export const listHomeLineups = (
  db: SQLiteDatabase,
  userId: string,
  showLimit: number
): HomeLineup[] =>
  listLineups(db, userId)
    .filter((lineup) => lineup.showOnHome)
    .map((lineup) => ({ ...lineup, shows: listLineupShows(db, userId, lineup, showLimit) }));

export const listLineupIdsForShow = (
  db: SQLiteDatabase,
  userId: string,
  showId: number
): string[] =>
  db
    .getAllSync<{ lineup_id: string }>(
      "SELECT lineup_id FROM lineup_shows WHERE user_id = ? AND show_id = ?",
      userId,
      showId
    )
    .map((row) => row.lineup_id);

//# ======================================================
//# WRITES
//# ======================================================
//~ Creates a Lineup (placed last) or updates its name and visibility
export const saveLineup = (
  db: SQLiteDatabase,
  userId: string,
  lineup: { id: string; name: string; showOnHome: boolean }
) => {
  db.runSync(
    `INSERT INTO lineups (user_id, id, name, pos, show_on_home, automatic)
     VALUES (?, ?, ?, ?, ?, NULL)
     ON CONFLICT (user_id, id) DO UPDATE SET
       name = excluded.name, show_on_home = excluded.show_on_home`,
    userId,
    lineup.id,
    lineup.name,
    nextLineupPosition(db, userId),
    lineup.showOnHome ? 1 : 0
  );
};

export const setLineupOnHome = (
  db: SQLiteDatabase,
  userId: string,
  lineupId: string,
  showOnHome: boolean
) => {
  db.runSync(
    "UPDATE lineups SET show_on_home = ? WHERE user_id = ? AND id = ?",
    showOnHome ? 1 : 0,
    userId,
    lineupId
  );
};

//~ The Shows stay in the Library. Automatic Lineups can be hidden but not deleted.
export const deleteLineup = (db: SQLiteDatabase, userId: string, lineupId: string) => {
  db.runSync(
    "DELETE FROM lineups WHERE user_id = ? AND id = ? AND automatic IS NULL",
    userId,
    lineupId
  );
};

export const setLineupPositions = (
  db: SQLiteDatabase,
  userId: string,
  orderedLineupIds: string[]
) => {
  orderedLineupIds.forEach((lineupId, pos) => {
    db.runSync("UPDATE lineups SET pos = ? WHERE user_id = ? AND id = ?", pos, userId, lineupId);
  });
};

//~ Adds Shows to the end of a Lineup, in the order given. Shows already in it stay put,
//~ and an Automatic Lineup is left alone.
export const addShowsToLineup = (
  db: SQLiteDatabase,
  userId: string,
  lineupId: string,
  showIds: number[]
) => {
  for (const showId of showIds) {
    db.runSync(
      `INSERT INTO lineup_shows (user_id, lineup_id, show_id, pos)
       SELECT l.user_id, l.id, s.id,
         (SELECT COALESCE(MAX(ls.pos), -1) + 1 FROM lineup_shows ls
          WHERE ls.user_id = l.user_id AND ls.lineup_id = l.id)
       FROM lineups l
       JOIN shows s ON s.user_id = l.user_id AND s.id = ?
       WHERE l.user_id = ? AND l.id = ? AND l.automatic IS NULL
       ON CONFLICT (user_id, lineup_id, show_id) DO NOTHING`,
      showId,
      userId,
      lineupId
    );
  }
};

export const removeShowFromLineup = (
  db: SQLiteDatabase,
  userId: string,
  lineupId: string,
  showId: number
) => {
  db.runSync(
    "DELETE FROM lineup_shows WHERE user_id = ? AND lineup_id = ? AND show_id = ?",
    userId,
    lineupId,
    showId
  );
};

export const setLineupShowPositions = (
  db: SQLiteDatabase,
  userId: string,
  lineupId: string,
  orderedShowIds: number[]
) => {
  orderedShowIds.forEach((showId, pos) => {
    db.runSync(
      "UPDATE lineup_shows SET pos = ? WHERE user_id = ? AND lineup_id = ? AND show_id = ?",
      pos,
      userId,
      lineupId,
      showId
    );
  });
};

//~ Puts the Shows marked Up Next in this order. The mark's time is only ever used to order
//~ them, so the order is stored there: Up Next First and backups follow it too. The new times
//~ end just before the latest one, so a Show marked later still goes last.
export const setUpNextOrder = (db: SQLiteDatabase, userId: string, orderedShowIds: number[]) => {
  const latest = db.getFirstSync<{ latest: number | null }>(
    "SELECT MAX(up_next) AS latest FROM shows WHERE user_id = ?",
    userId
  )?.latest;
  if (!latest) return;
  orderedShowIds.forEach((showId, pos) => {
    db.runSync(
      "UPDATE shows SET up_next = ? WHERE user_id = ? AND id = ? AND up_next IS NOT NULL",
      latest - orderedShowIds.length + pos,
      userId,
      showId
    );
  });
};

//# ======================================================
//# BACKUP
//# ======================================================
export const exportLineups = (db: SQLiteDatabase, userId: string): BackupLineup[] =>
  listLineups(db, userId).map(({ id, name, showOnHome, automatic }) => ({
    id,
    name,
    showOnHome,
    automatic,
    showIds: automatic ? [] : listLineupShows(db, userId, { id, automatic }).map((show) => show.id),
  }));

//~ Replaces every Lineup. Call after the Shows are in place; ids of Shows that are not in
//~ the Library are skipped. With no Lineups to restore, the User gets the automatic ones.
export const replaceLineups = (
  db: SQLiteDatabase,
  userId: string,
  lineups: BackupLineup[] = []
) => {
  db.runSync("DELETE FROM lineups WHERE user_id = ?", userId);
  lineups.forEach((lineup, pos) => {
    db.runSync(
      `INSERT INTO lineups (user_id, id, name, pos, show_on_home, automatic)
       VALUES (?, ?, ?, ?, ?, ?)`,
      userId,
      lineup.id,
      lineup.name,
      pos,
      lineup.showOnHome ? 1 : 0,
      lineup.automatic
    );
    addShowsToLineup(db, userId, lineup.id, lineup.showIds);
  });
  ensureAutomaticLineups(db, userId);
};
