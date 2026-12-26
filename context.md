# Lineups and navigation: changes and decisions

The app now opens on **Lineups**, a set of rows of movies. The drawer is gone. This file records what changed and why. It is a first version to iterate on; see [Open questions](#open-questions).

Status: built on the `feature/lineups` branch (December 2026). Terms are defined in [GLOSSARY.md](GLOSSARY.md).

The design follows Lineups in Little Ape TV. [Differences from Little Ape TV](#differences-from-little-ape-tv) lists where it departs.

## Name

**Lineup** is kept. It works for movies (a festival or a cinema has a lineup), and both apps then use one word for one idea.

| Rejected | Why |
| --- | --- |
| Marquee | Suggests only what is showing now, so it doesn't fit Watched |
| Shelf, Collection | Belong to books, or to the whole Library |
| Watchlist, Queue | Suggest "to watch"; a Lineup can hold anything |

## What the user sees

### Tabs

| Tab | Purpose |
| --- | --- |
| **Lineups** (first) | The rows |
| **Movies** | Every movie, with the existing filters, sort and title search |
| **Add Movie** | The existing TMDB search |

Add Movie keeps the system search role, so iOS places it on its own at the right.

### Lineups tab

- One horizontal row per Lineup. The first row has larger posters.
- A row shows at most **15** movies (`HOME_LINEUP_LIMIT` in `src/store/lineups.ts`), then a card that opens the rest.
- Tapping the name opens the whole Lineup.
- Badges: the watched date in the Watched row; in other rows an eye for watched and popcorn for Up Next.
- Long-pressing a poster offers Mark Watched, Up Next, Lineups… and, in the user's own Lineups, Remove. There is no "remove from Watched", because that would throw away the watched date. Clear the date on the movie's detail screen instead.
- An empty row says how to fill it.

### Automatic Lineups

| Lineup | Holds | Order |
| --- | --- | --- |
| **Up Next** | Movies marked Up Next | Oldest mark first until the user drags them. Up Next First in Movies follows the same order |
| **Watched** | Movies with a watched date | Most recent first |

- Every user has both, including users who existed before this change. They start as the first two rows.
- They can be moved and hidden, but not renamed, deleted or filled by hand.
- Marking a movie watched removes its Up Next mark, as before, so it moves from one row to the other.

### A whole Lineup

- Two-column grid. A long press on a poster always opens its menu, the same as on the Lineups tab.
- **Reorder** (the arrows in the header) switches the grid to dragging. Posters have no link or menu while it is on, so nothing competes with the drag. In the user's own Lineups it also shows the remove badges. The checkmark ends it.
- Before this, a long press dragged in the user's own Lineups but opened the menu in Up Next, where dragging wasn't possible at all.
- Up Next can be reordered too. Watched can't, because it follows the watched dates.
- Automatic Lineups have no add, remove or edit.

### Filling a Lineup

1. **Add Movies** in a Lineup: search by title, narrow to "Not in a Lineup" or to tags, then tick. A movie must have every chosen tag. "Add All" appears only on a narrowed list, so one tap can't add the whole Library.
2. **Lineups…** on a poster's menu, in Lineups or on the detail screen.
3. **The Lineups button** on a movie's detail screen. It is left-aligned with a filled background, matching Add Tags.

Both 2 and 3 open the same sheet, titled "Add {movie title} to Lineups". A long title takes a second line, so "to Lineups" isn't cut off.

"Not in a Lineup" ignores the automatic ones. Otherwise every watched movie would count as already sorted.

### Browsing

The filter button on Lineups opens All Movies, Favorites, By Tag or a pinned Saved Filter in the Movies tab. The choice replaces the current filter. The sort is kept, except that a Saved Filter brings its own.

## Where the drawer went

| It was in the drawer | It is now |
| --- | --- |
| Home | The tabs |
| Settings | Gear button on Lineups and Movies |
| Pinned Saved Filters | Bookmark menu on Movies, filter menu on Lineups |
| Quick Sorts | Bookmark menu on Movies |
| Links to edit Saved Filters and Quick Sorts | Bottom of the bookmark menu, and Settings |
| User name, Debug, Sign Out, release number | Bottom section of Settings |

- **Settings** is a full-screen modal with a close button, so it covers the tab bar and returns to the same place. Its pages use the normal Back button; the old Home button is gone.
- **Tags** moved from a tab to Settings > Tags. The screen itself is unchanged.
- **Settings > Lineups**: drag to set the order, switch a row on or off, add, rename, delete.

## Data

Two tables in the existing SQLite database, created on start. Existing tables are untouched.

```
lineups                                lineup_shows
  user_id, id   PK                       user_id, lineup_id, show_id   PK
  name                                   pos
  pos
  show_on_home
  automatic     'upNext' | 'watched' | null
```

- An Automatic Lineup is stored only for its place and visibility. Its movies are always read from the `watched` and `up_next` marks, so the two can't disagree.
- Dragging in Up Next rewrites the `up_next` times. They are only used for order and never shown, so this needs no new column, and backups keep the order. A movie marked later still goes last.
- Deleting a Lineup deletes its memberships. Deleting a movie removes it from every Lineup.
- New movies and new Lineups go at the end.
- Lineup changes refresh only Lineup queries (`movieKeys.lineups`). Changes to a movie, or to the order of Up Next, refresh both.

### Backups

- Export and Import include Lineups, their order and which are hidden.
- The file version stays 1. A backup made before Lineups still imports.
- Import replaces everything, as before. An old backup has no Lineups, so the user is left with only the two automatic ones.

## Code map

| Area | Where |
| --- | --- |
| Tables, reads and writes | `src/store/dataAccess/lineupDatabase.ts` |
| Hooks and actions | `src/store/lineups.ts` |
| Home, grid, picker, per-movie sheet | `src/components/lineups/` |
| Settings list and editor | `src/components/settings/lineups/` |
| Header of the Movies tab | `src/components/movies/MoviesHeaderMenu.tsx` |
| Opening Movies with a filter | `src/utils/openMovies.ts` |
| Keeping detail screens in their own tab | `src/utils/tabRoutes.ts` |

Routes:

- `(auth)/(drawer)/(tabs)` is now `(auth)/(tabs)`, and `home` is now `movies`. `/search/<id>` links still work.
- The Lineups tab has its own detail, image and person routes. They re-export the Movies ones, so opening a movie stays in the tab.
- The editor, picker and per-movie sheet are in `(auth)`, not in a tab, so any screen can open them.

New dependency: `react-native-sortables`, for the drag grids. It ran in the existing development build without a rebuild. It also installs `react-native-haptic-feedback` as an optional native package, which the next native build will include.

## Lessons

- **The drawer supplied the gesture root.** Without it, anything using gestures crashed, so `src/app/_layout.tsx` now has a `GestureHandlerRootView`.
- **`TextField` in `@expo/ui` can miss a fast keystroke** in `onTextChange`; a Lineup's name lost its last letter. `LineupEditor` reads the field's native state when saving instead.

## Differences from Little Ape TV

- No Prime Time.
- Two automatic Lineups.
- "Not in a Lineup" is only in the picker, not in the Movies filter, and the Lineups tab has no count of unsorted movies.
- The existing glossary was called `CONTEXT.md`. macOS treats that as the same file as `context.md`, so it was renamed to `GLOSSARY.md`, as in the TV repo.

## Known limits

- `react-native-sortables` mounts every card, so Up Next or one of the user's own Lineups with hundreds of movies will open slowly. Watched, which can get long, uses a normal list and doesn't have this problem.

## Open questions

1. Should Up Next allow picking movies, which would mark them?
2. Should there be more automatic Lineups, such as Favorites or one per tag?
3. Should "Not in a Lineup" also be a filter in Movies?
4. Should saving a new movie offer to put it in a Lineup right away?
