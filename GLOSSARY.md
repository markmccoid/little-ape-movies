# Little Ape Movies

A personal movie-tracking app. People on one device each keep their own collection of movies, tags, lineups and viewing preferences.

This file defines the words. [context.md](context.md) records the design decisions.

## Language

### People and their data

**User**:
A local profile on the device that owns a Library and Preferences. There is no account or password.
_Avoid_: Account, login

**Library**:
Everything a User has collected: their Shows, Tags, which Tags are applied to which Shows, their Lineups, and each Show's watched, favorited, Up Next and rating state.
_Avoid_: Movies, collection, database

**Show**:
One movie saved in a User's Library.
_Avoid_: Movie item, title

**Tag**:
A User-defined label that can be applied to Shows in that User's Library.

**Up Next**:
A mark on a Show the User plans to watch soon, shown as a popcorn badge. Giving the Show a watched date removes the mark. Shows with the mark fill the Up Next Lineup.
_Avoid_: Queue, watchlist, pinned

**Lineup**:
A named, ordered row of Shows on the Lineups tab. A Show can be in any number of Lineups. Removing it from one never removes it from the Library.
_Avoid_: List, shelf, playlist, collection

**Automatic Lineup**:
One of the two Lineups the app fills by itself: Up Next (Shows marked Up Next) and Watched (Shows with a watched date). It can be moved and hidden, but not renamed, deleted or filled by hand. The User can reorder the Shows in Up Next; Watched follows its dates.
_Avoid_: Smart lineup, system lineup

**Up Next First**:
A Preference that sorts Shows marked Up Next ahead of all others, before the regular sort order applies.

**Preferences**:
A User's saved ways of viewing their Library: Saved Filters, Quick Sorts, the sort order, Up Next First, the Default Filter and the search grid size. Does not include the Active Filter.
_Avoid_: Settings (the Settings screen is broader than this)

**Active Filter**:
The filter and title search applied to the Library at this moment. It is transient view state, not part of Preferences.

### Moving data between devices

**Backup**:
A JSON file holding one User's Library and Preferences, produced by Export and consumed by Import.
_Avoid_: Dump, snapshot

**Export**:
Writing the signed-in User's Library and Preferences to a Backup and handing it to the iOS share sheet.

**Import**:
Replacing the signed-in User's entire Library and Preferences with the contents of a Backup. Never merges.
_Avoid_: Restore, merge, sync

**Has Data**:
A User has at least one Show or at least one Tag. Only a User who Has Data gets the destructive Import warning.
