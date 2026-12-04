# Little Ape Movies

A personal movie-tracking app. People on one device each keep their own collection of movies, tags and viewing preferences.

## Language

### People and their data

**User**:
A local profile on the device that owns a Library and Preferences. There is no account or password.
_Avoid_: Account, login

**Library**:
Everything a User has collected: their Shows, Tags, which Tags are applied to which Shows, and each Show's watched, favorited and rating state.
_Avoid_: Movies, collection, database

**Show**:
One movie saved in a User's Library.
_Avoid_: Movie item, title

**Tag**:
A User-defined label that can be applied to Shows in that User's Library.

**Preferences**:
A User's saved ways of viewing their Library: Saved Filters, Quick Sorts, the sort order, the Default Filter and the search grid size. Does not include the Active Filter.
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
