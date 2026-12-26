import {
  Button,
  Form,
  Host,
  Section,
  TextField,
  Toggle,
  useNativeState,
} from "@expo/ui/swift-ui";
import { router, Stack } from "expo-router";
import React, { useState } from "react";
import { Alert } from "react-native";
import { useCustomTheme } from "@/lib/colorThemes";
import {
  addShowsToLineup,
  deleteLineup,
  newLineupId,
  saveLineup,
  useLineup,
} from "@/store/lineups";

type Props = {
  // Missing for a new Lineup
  lineupId?: string;
  // Put this movie in the new Lineup
  showId?: number;
};

//~ Adds or edits one of the User's own Lineups. Automatic Lineups are never opened here.
const LineupEditor = ({ lineupId, showId }: Props) => {
  const { colors, dark } = useCustomTheme();
  const lineup = useLineup(lineupId);
  const [id] = useState(() => lineupId ?? newLineupId());
  // Read when saving. onTextChange can miss the last letter typed, so it isn't used.
  const name = useNativeState(lineup?.name ?? "");
  const [showOnHome, setShowOnHome] = useState(lineup?.showOnHome ?? true);

  const handleSave = () => {
    const trimmedName = name.get().trim();
    if (!trimmedName) {
      Alert.alert("Name Your Lineup", "A Lineup needs a name before it can be saved.");
      return;
    }
    saveLineup({ id, name: trimmedName, showOnHome });
    if (lineupId) return router.back();
    if (showId) {
      addShowsToLineup(id, [showId]);
      return router.back();
    }
    // A new Lineup is empty, so go straight to choosing its movies
    router.replace({ pathname: "/lineupaddmovies", params: { lineupId: id } });
  };

  const handleDelete = () =>
    Alert.alert(`Delete ${lineup?.name}?`, "The movies in it stay in your library.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          router.back();
          deleteLineup(id);
        },
      },
    ]);

  return (
    <>
      <Stack.Screen options={{ title: lineupId ? "Edit Lineup" : "New Lineup" }} />
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button
          icon="xmark"
          accessibilityLabel="Cancel"
          onPress={() => router.back()}
        />
      </Stack.Toolbar>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="checkmark"
          variant="prominent"
          tintColor={colors.primary}
          accessibilityLabel="Save"
          onPress={handleSave}
        />
      </Stack.Toolbar>
      <Host
        style={{ flex: 1 }}
        useViewportSizeMeasurement
        colorScheme={dark ? "dark" : "light"}
        seedColor={colors.primary}
      >
        <Form>
          <Section title="Name">
            <TextField
              text={name}
              placeholder="Date Night, Family Movies…"
              autoFocus={!lineupId}
            />
          </Section>
          <Section>
            <Toggle
              label="Show on Lineups Tab"
              isOn={showOnHome}
              onIsOnChange={setShowOnHome}
            />
            {lineupId ? (
              <Button
                label={`Choose Movies (${lineup?.showCount ?? 0})`}
                systemImage="checklist"
                onPress={() =>
                  router.push({ pathname: "/lineupaddmovies", params: { lineupId } })
                }
              />
            ) : null}
          </Section>
          {lineupId ? (
            <Section>
              <Button label="Delete Lineup" role="destructive" onPress={handleDelete} />
            </Section>
          ) : null}
        </Form>
      </Host>
    </>
  );
};

export default LineupEditor;
