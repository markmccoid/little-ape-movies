import { Button, Form, Host, Section, Toggle } from "@expo/ui/swift-ui";
import { router, Stack } from "expo-router";
import React from "react";
import { useWindowDimensions } from "react-native";
import { Text } from "@/components/ui/text";
import { useCustomTheme } from "@/lib/colorThemes";
import {
  addShowsToLineup,
  removeShowFromLineup,
  useLineups,
  useShowLineupIds,
} from "@/store/lineups";
import { useShow } from "@/store/store.shows";

//~ Which of the User's own Lineups one movie is in. Up Next and Watched follow the movie's
//~ marks, which have their own controls.
const MovieLineupsSheet = ({ showId }: { showId: number }) => {
  const { colors, dark } = useCustomTheme();
  const lineups = useLineups().filter((lineup) => !lineup.automatic);
  const lineupIds = useShowLineupIds(showId);
  const { width } = useWindowDimensions();
  const { data: show } = useShow(showId);
  const title = show ? `Add ${show.title} to Lineups` : "Add to Lineups";

  return (
    <>
      <Stack.Screen
        options={{
          title,
          // The standard title has one line, which would cut "to Lineups" off a long name
          headerTitle: () => (
            <Text
              accessibilityRole="header"
              numberOfLines={2}
              className="text-center text-base font-semibold leading-5"
              style={{ maxWidth: width - 64 }}
            >
              {title}
            </Text>
          ),
        }}
      />
      <Host
        style={{ flex: 1 }}
        useViewportSizeMeasurement
        colorScheme={dark ? "dark" : "light"}
        seedColor={colors.primary}
      >
        <Form>
          {lineups.length > 0 ? (
            <Section>
              {lineups.map((lineup) => (
                <Toggle
                  key={lineup.id}
                  label={lineup.name}
                  isOn={lineupIds.includes(lineup.id)}
                  onIsOnChange={(isOn) =>
                    isOn
                      ? addShowsToLineup(lineup.id, [showId])
                      : removeShowFromLineup(lineup.id, showId)
                  }
                />
              ))}
            </Section>
          ) : null}
          <Section>
            <Button
              label="New Lineup"
              systemImage="plus"
              onPress={() =>
                router.push({
                  pathname: "/lineupeditor",
                  params: { showId: String(showId) },
                })
              }
            />
          </Section>
        </Form>
      </Host>
    </>
  );
};

export default MovieLineupsSheet;
