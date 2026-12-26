import React from "react";
import { useRouter, type Href } from "expo-router";
import Constants from "expo-constants";
import {
  Button,
  Form,
  Host,
  HStack,
  Image,
  Section,
  Spacer,
  Text,
  Toggle,
} from "@expo/ui/swift-ui";
import {
  buttonStyle,
  contentShape,
  font,
  foregroundStyle,
  shapes,
} from "@expo/ui/swift-ui/modifiers";
import { useColorScheme } from "@/lib/useColorScheme";
import { useAuth } from "@/providers/AuthProvider";
import useMovieStore from "@/store/store.shows";
import { useDataTransfer } from "./useDataTransfer";

const rowLabel = [
  foregroundStyle({ type: "hierarchical", style: "primary" }),
  font({ size: 17 }),
];

// Plain-style buttons only hit-test their visible text/icon; this makes the whole row tappable.
const fullRowHit = [contentShape(shapes.rectangle())];

type RowProps = {
  label: string;
  onPress: () => void;
  icon?: React.ComponentProps<typeof Image>["systemName"];
};

const SettingsRow: React.FC<RowProps> = ({ label, onPress, icon }) => (
  <Button onPress={onPress} modifiers={[buttonStyle("plain")]}>
    <HStack modifiers={fullRowHit}>
      <Text modifiers={rowLabel}>{label}</Text>
      <Spacer />
      <Image systemName={icon ?? "chevron.right"} size={icon ? 16 : 14} color="secondary" />
    </HStack>
  </Button>
);

const SettingsContainer: React.FC = () => {
  const router = useRouter();
  const { colorScheme } = useColorScheme();
  const { exportData, importData } = useDataTransfer();
  const { currentUser, onLogout } = useAuth();
  const debugView = useMovieStore((state) => state.debugView);
  const toggleDebugView = useMovieStore((state) => state.toggleDebugView);
  const open = (href: Href) => () => router.push(href);

  return (
    <Host
      style={{ flex: 1 }}
      useViewportSizeMeasurement
      colorScheme={colorScheme === "light" ? "light" : "dark"}
    >
      <Form>
        <Section>
          <SettingsRow label="Lineups" onPress={open("/(auth)/settings/lineups")} />
          <SettingsRow label="Tags" onPress={open("/(auth)/settings/tagsroute")} />
          <SettingsRow
            label="Saved Filters"
            onPress={open("/(auth)/settings/savedfiltersroute")}
          />
          <SettingsRow label="Quick Sort" onPress={open("/(auth)/settings/quicksortroute")} />
        </Section>
        <Section
          title="Data"
          footer={
            <Text>
              Import replaces this user's movies, tags, lineups, saved filters and quick sorts with
              the contents of the backup file.
            </Text>
          }
        >
          <SettingsRow label="Export Data" onPress={exportData} icon="square.and.arrow.up" />
          <SettingsRow label="Import Data" onPress={importData} icon="square.and.arrow.down" />
        </Section>
        <Section
          title={currentUser?.name ?? "User"}
          footer={<Text>{`Release ${Constants.expoConfig?.version ?? "unknown"}`}</Text>}
        >
          <Toggle
            label="Debug Info on Movies"
            isOn={debugView}
            onIsOnChange={(isOn) => {
              if (isOn !== debugView) toggleDebugView();
            }}
          />
          <Button label="Sign Out" role="destructive" onPress={onLogout} />
        </Section>
      </Form>
    </Host>
  );
};

export default SettingsContainer;
