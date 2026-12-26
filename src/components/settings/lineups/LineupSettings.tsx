import { router, Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import React, { useCallback } from "react";
import { Pressable, Switch, View } from "react-native";
import Animated, { useAnimatedRef } from "react-native-reanimated";
import Sortable, { type SortableGridRenderItem } from "react-native-sortables";
import { movieCount } from "@/components/lineups/lineupText";
import { Text } from "@/components/ui/text";
import { useCustomTheme } from "@/lib/colorThemes";
import { updateLineupOnHome, updateLineupOrder, useLineups, type Lineup } from "@/store/lineups";

const LineupSettingsItem = ({ lineup }: { lineup: Lineup }) => {
  const { colors } = useCustomTheme();
  const isAutomatic = !!lineup.automatic;
  return (
    <View
      className="flex-row items-center gap-3 px-3 py-3"
      style={{ backgroundColor: colors.card, borderRadius: 18, borderCurve: "continuous" }}
    >
      <Sortable.Handle>
        <View accessible className="p-1" accessibilityLabel={`Reorder ${lineup.name}`}>
          <SymbolView name="line.3.horizontal" size={20} tintColor={`${colors.text}80`} />
        </View>
      </Sortable.Handle>
      <Pressable
        accessibilityRole={isAutomatic ? "text" : "button"}
        accessibilityHint={isAutomatic ? undefined : "Edits this Lineup"}
        disabled={isAutomatic}
        onPress={() => router.push({ pathname: "/lineupeditor", params: { lineupId: lineup.id } })}
        className="flex-1 active:opacity-60"
      >
        <Text numberOfLines={1} className="text-lg font-semibold">
          {lineup.name}
        </Text>
        <Text className="text-sm opacity-70">
          {isAutomatic
            ? `Automatic · ${movieCount(lineup.showCount)}`
            : movieCount(lineup.showCount)}
        </Text>
      </Pressable>
      <Switch
        accessibilityLabel={`Show ${lineup.name} on the Lineups tab`}
        value={lineup.showOnHome}
        // Switch sets its own alignSelf on iOS
        style={{ alignSelf: "center" }}
        trackColor={{ true: colors.primary }}
        onValueChange={(showOnHome) => updateLineupOnHome(lineup.id, showOnHome)}
      />
    </View>
  );
};

//~ Every Lineup in its order on the Lineups tab: drag to reorder, switch to show or hide
const LineupSettings = () => {
  const { colors } = useCustomTheme();
  const scrollableRef = useAnimatedRef<Animated.ScrollView>();
  const lineups = useLineups();
  const renderItem = useCallback<SortableGridRenderItem<Lineup>>(
    ({ item }) => <LineupSettingsItem lineup={item} />,
    []
  );

  return (
    <>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="plus"
          accessibilityLabel="New Lineup"
          onPress={() => router.push("/lineupeditor")}
        />
      </Stack.Toolbar>
      <Animated.ScrollView
        ref={scrollableRef}
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={{ padding: 16, paddingBottom: 60 }}
      >
        <Text className="px-1 pb-3 text-sm opacity-70">
          Drag to set the order on the Lineups tab. The switch shows or hides a Lineup there.
          Automatic Lineups fill themselves from the movies you mark.
        </Text>
        <Sortable.Grid
          columns={1}
          data={lineups}
          renderItem={renderItem}
          keyExtractor={(lineup) => lineup.id}
          rowGap={10}
          customHandle
          hapticsEnabled
          scrollableRef={scrollableRef}
          onDragEnd={({ indexToKey }) => updateLineupOrder(indexToKey)}
        />
      </Animated.ScrollView>
    </>
  );
};

export default LineupSettings;
