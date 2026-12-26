import { useState } from "react";
import { Alert, type AlertButton } from "react-native";
import { useRouter } from "expo-router";
import dayjs from "dayjs";
import * as DocumentPicker from "expo-document-picker";
import * as Sharing from "expo-sharing";
import { File, Paths } from "expo-file-system";
import { useAuth } from "@/providers/AuthProvider";
import type { User } from "@/store/dataAccess/localStorage-users";
import { countUserLibrary } from "@/store/dataAccess/movieDatabase";
import { useMovieActions } from "@/store/movieLibrary";
import {
  activateDefaultFilter,
  applyBackup,
  BackupError,
  backupFileName,
  buildBackup,
  parseBackup,
  type Backup,
} from "@/store/backup";

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

// Resolves with the key of the button pressed. Dismissing counts as "cancel".
const ask = <K extends string>(
  title: string,
  message: string,
  buttons: { key: K; text: string; style?: AlertButton["style"] }[]
) =>
  new Promise<K | "cancel">((resolve) => {
    Alert.alert(
      title,
      message,
      buttons.map(({ key, text, style }) => ({ text, style, onPress: () => resolve(key) })),
      { cancelable: true, onDismiss: () => resolve("cancel") }
    );
  });

const notify = (title: string, message: string) =>
  new Promise<void>((resolve) => {
    Alert.alert(title, message, [{ text: "OK", onPress: () => resolve() }], {
      onDismiss: () => resolve(),
    });
  });

const describeBackup = (backup: Backup) => {
  const date = dayjs(backup.exportedAt);
  const when = date.isValid() ? `exported ${date.format("MMM D, YYYY")}` : "unknown date";
  const contents = `${plural(backup.library.shows.length, "movie")}, ${plural(
    backup.library.tags.length,
    "tag"
  )}`;
  return `the backup of "${backup.userName}" (${when}): ${contents}`;
};

const errorMessage = (error: unknown) =>
  error instanceof BackupError
    ? error.message
    : `Something went wrong. ${error instanceof Error ? error.message : ""}`.trim();

export const useDataTransfer = () => {
  const { currentUser } = useAuth();
  const { commitPendingChanges } = useMovieActions();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  // Shares the backup file. Resolves when the share sheet closes; iOS does not
  // report whether the user actually saved it.
  const shareBackup = async (user: User) => {
    if (!(await Sharing.isAvailableAsync())) {
      throw new BackupError("Sharing is not available on this device.");
    }
    commitPendingChanges();
    const backup = buildBackup(user);
    const file = new File(Paths.cache, backupFileName(user));
    if (file.exists) file.delete();
    file.create();
    await file.write(JSON.stringify(backup));
    await Sharing.shareAsync(file.uri, {
      mimeType: "application/json",
      UTI: "public.json",
      dialogTitle: "Export Little Ape Movies Data",
    });
  };

  const exportData = async () => {
    if (!currentUser || busy) return;
    setBusy(true);
    try {
      await shareBackup(currentUser);
    } catch (error) {
      await notify("Export Failed", errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  // Asks before replacing. A user who Has Data gets the stern warning, with a
  // chance to export first; after exporting they are asked again.
  const confirmReplace = async (user: User, backup: Backup): Promise<boolean> => {
    const existing = countUserLibrary(user.id);
    const hasData = existing.shows > 0 || existing.tags > 0;

    if (!hasData) {
      const answer = await ask(
        "Import Backup?",
        `Load ${describeBackup(backup)} into "${user.name}"?`,
        [
          { key: "cancel", text: "Cancel", style: "cancel" },
          { key: "import", text: "Import" },
        ]
      );
      return answer === "import";
    }

    while (true) {
      const answer = await ask(
        "⚠️ Erase All Your Data?",
        `Importing will PERMANENTLY DELETE everything "${user.name}" has: ` +
          `${plural(existing.shows, "movie")}, ${plural(existing.tags, "tag")}, ` +
          `and all lineups, saved filters, quick sorts and sort settings.\n\n` +
          `It will be replaced by ${describeBackup(backup)}.\n\n` +
          `This cannot be undone. Export your current data first if you might want it back.`,
        [
          { key: "export", text: "Export First" },
          { key: "replace", text: "Erase and Replace", style: "destructive" },
          { key: "cancel", text: "Cancel", style: "cancel" },
        ]
      );
      if (answer !== "export") return answer === "replace";
      try {
        await shareBackup(user);
      } catch (error) {
        await notify("Export Failed", errorMessage(error));
      }
    }
  };

  const importData = async () => {
    if (!currentUser || busy) return;
    setBusy(true);
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: ["application/json", "public.json"],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (picked.canceled || !picked.assets?.[0]) return;

      const backup = parseBackup(await new File(picked.assets[0].uri).text());
      if (!(await confirmReplace(currentUser, backup))) return;

      applyBackup(currentUser, backup);
      const { library, preferences } = backup;
      const ownLineups = (library.lineups ?? []).filter((lineup) => !lineup.automatic);
      await notify(
        "Import Complete",
        `Imported ${plural(library.shows.length, "movie")}, ${plural(library.tags.length, "tag")}, ` +
          `${plural(ownLineups.length, "lineup")}, ` +
          `${plural(preferences.savedFilters.length, "saved filter")} and ` +
          `${plural(preferences.savedQuickSorts.length, "quick sort")}.`
      );
      activateDefaultFilter();
      router.dismissTo("/movies");
    } catch (error) {
      await notify("Import Failed", `${errorMessage(error)}\n\nYour existing data was not changed.`);
    } finally {
      setBusy(false);
    }
  };

  return { exportData, importData, busy };
};
