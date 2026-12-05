import React from "react";
import { useRouter } from "expo-router";
import { Button, Form, Host, HStack, Image, Section, Spacer, Text } from "@expo/ui/swift-ui";
import {
  buttonStyle,
  contentShape,
  font,
  foregroundStyle,
  shapes,
} from "@expo/ui/swift-ui/modifiers";
import { useColorScheme } from "@/lib/useColorScheme";
import { useDataTransfer } from "./useDataTransfer";

const rowLabel = [
  foregroundStyle({ type: "hierarchical", style: "primary" }),
  font({ size: 17 }),
];

// Plain-style buttons only hit-test their visible text/icon; this makes the whole row tappable.
const fullRowHit = [contentShape(shapes.rectangle())];

const SettingsContainer: React.FC = () => {
  const router = useRouter();
  const { colorScheme } = useColorScheme();
  const { exportData, importData } = useDataTransfer();

  const openSavedFilters = () => {
    router.push({ pathname: "/(auth)/(drawer)/settings/savedfiltersroute" });
  };

  const openQuickSorts = () => {
    router.push({ pathname: "/(auth)/(drawer)/settings/quicksortroute" });
  };

  return (
    <Host
      style={{ flex: 1 }}
      useViewportSizeMeasurement
      colorScheme={colorScheme === "light" ? "light" : "dark"}
    >
      <Form>
        <Section>
          <Button onPress={openSavedFilters} modifiers={[buttonStyle("plain")]}>
            <HStack modifiers={fullRowHit}>
              <Text modifiers={rowLabel}>Saved Filters</Text>
              <Spacer />
              <Image systemName="chevron.right" size={14} color="secondary" />
            </HStack>
          </Button>
          <Button onPress={openQuickSorts} modifiers={[buttonStyle("plain")]}>
            <HStack modifiers={fullRowHit}>
              <Text modifiers={rowLabel}>Quick Sort</Text>
              <Spacer />
              <Image systemName="chevron.right" size={14} color="secondary" />
            </HStack>
          </Button>
        </Section>
        <Section
          title="Data"
          footer={
            <Text>
              Import replaces this user's movies, tags, saved filters and quick sorts with the
              contents of the backup file.
            </Text>
          }
        >
          <Button onPress={exportData} modifiers={[buttonStyle("plain")]}>
            <HStack modifiers={fullRowHit}>
              <Text modifiers={rowLabel}>Export Data</Text>
              <Spacer />
              <Image systemName="square.and.arrow.up" size={16} color="secondary" />
            </HStack>
          </Button>
          <Button onPress={importData} modifiers={[buttonStyle("plain")]}>
            <HStack modifiers={fullRowHit}>
              <Text modifiers={rowLabel}>Import Data</Text>
              <Spacer />
              <Image systemName="square.and.arrow.down" size={16} color="secondary" />
            </HStack>
          </Button>
        </Section>
      </Form>
    </Host>
  );
};

export default SettingsContainer;
