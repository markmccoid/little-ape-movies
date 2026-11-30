import React, { useEffect, useRef } from "react";
import { View, StyleSheet, SafeAreaView, Pressable, ScrollView } from "react-native";
import { type DrawerContentComponentProps } from "expo-router/drawer";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { useAuth } from "@/providers/AuthProvider";
import { SymbolView } from "expo-symbols";
import { Link, usePathname, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCustomTheme } from "@/lib/colorThemes";
import { TouchableOpacity } from "react-native-gesture-handler";
import { CheckSquareIcon, FilterIcon } from "../common/Icons";
import { Text } from "@/components/ui/text";
import Constants from "expo-constants";
import useSettingsStore, { useSettingsActions } from "@/store/store.settings";
import useMovieStore, { useMovieActions } from "@/store/store.shows";

const PRESS_SPRING = { damping: 10, mass: 1, stiffness: 100 };

// Shared layout for the drawer's menu rows so icons and labels line up.
const ICON_SIZE = 20;
const ROW_CLASS = "px-4 py-3 flex-row items-center gap-3";
const DrawerRowIcon: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View style={{ width: 26, height: 26, alignItems: "center", justifyContent: "center" }}>
    {children}
  </View>
);

type DrawerActionButtonProps = {
  disabled: boolean;
  onPress: () => void;
  backgroundColor: string;
  label: string;
};

const DrawerActionVisual: React.FC<{
  pressed: boolean;
  backgroundColor: string;
  label: string;
}> = ({ pressed, backgroundColor, label }) => {
  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const didSyncPress = useRef(false);

  useEffect(() => {
    if (!didSyncPress.current) {
      didSyncPress.current = true;
      if (!pressed) {
        return;
      }
    }
    opacity.value = withTiming(pressed ? 0.5 : 1, { duration: 300 });
    scale.value = withSpring(pressed ? 0.95 : 1, PRESS_SPRING);
    translateX.value = withSpring(pressed ? 25 : 0, PRESS_SPRING);
  }, [opacity, pressed, scale, translateX]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }, { translateX: translateX.value }],
  }));

  return (
    <Animated.View
      style={[
        {
          backgroundColor,
          borderWidth: StyleSheet.hairlineWidth,
          paddingVertical: 6,
          paddingHorizontal: 10,
          marginTop: 4,
          borderTopLeftRadius: 10,
          borderBottomLeftRadius: 10,
        },
        animatedStyle,
      ]}
    >
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit={true}
        className="text-primary-foreground text-lg font-semibold"
      >
        {label}
      </Text>
    </Animated.View>
  );
};

const DrawerActionButton: React.FC<DrawerActionButtonProps> = ({
  disabled,
  onPress,
  backgroundColor,
  label,
}) => {
  return (
    <Pressable disabled={disabled} onPress={onPress}>
      {({ pressed }) => (
        <DrawerActionVisual pressed={pressed} backgroundColor={backgroundColor} label={label} />
      )}
    </Pressable>
  );
};

function CustomDrawerContent(props: DrawerContentComponentProps) {
  const [disableButton, setDisableButton] = React.useState(false);
  const toggleDebugView = useMovieActions().toggleDebugView;
  const debugView = useMovieStore((state) => state.debugView);
  const savedQuickSorts = useSettingsStore.getState().savedQuickSorts;
  const savedFilters = useSettingsStore
    .getState()
    .savedFilters.filter((filter) => filter?.favorite);
  const settingsActions = useSettingsActions();
  const { currentUser, onLogout } = useAuth();
  const insets = useSafeAreaInsets();
  const appVersion = Constants.expoConfig?.version;
  const { colors } = useCustomTheme();
  const router = useRouter();
  const currPath = usePathname();

  const navigation = props.navigation;

  const activePath =
    currPath?.includes("home") || currPath?.includes("search") || currPath?.includes("tags")
      ? "home"
      : currPath?.includes("settings")
      ? "settings"
      : "unknown";

  return (
    <View className="flex-1 bg-secondary">
      {/* HEADER */}
      <View className="flex-col p-[20] border-b border-border ">
        <View className="flex-row items-center gap-4" style={{ marginTop: insets.top }}>
          <SymbolView
            name="person.fill"
            type="palette"
            colors={[colors.secondaryForeground, colors.secondaryForeground]}
          />
          <Text className="text-3xl font-bold">{currentUser?.name}</Text>
          {/* DEBUG View On/Off */}
          <Pressable onPress={toggleDebugView}>
            <Text>Debug: {debugView ? "On" : "Off"}</Text>
          </Pressable>
        </View>
        <Text>release {appVersion}</Text>
      </View>
      {/* HOME and SETTINGS Links */}
      <View className="bg-card mb-2">
        <Pressable
          onPress={async () => {
            // For some reason if I'm in the home stack on the details page and go to "/home"
            // it "doubles" up the home screen.  So if I detect I'm in the "home" stack I use go back
            // otherwise, I just go to "/home". NOTE: "./home" is different and doesn't work as expected.
            if (currPath.includes("home")) {
              await router.back();
            } else {
              await router.replace("/home");
            }
            navigation.closeDrawer();
          }}
        >
          <View className={ROW_CLASS}>
            <DrawerRowIcon>
              <SymbolView
                name="house"
                size={ICON_SIZE}
                weight="bold"
                type="palette"
                colors={[colors.text, colors.text]}
              />
            </DrawerRowIcon>
            <Text className="text-lg">Home</Text>
          </View>
        </Pressable>

        {/* Divider Line */}
        <View
          style={{
            height: StyleSheet.hairlineWidth,
            backgroundColor: colors.border,
          }}
        />

        <Link href="/settings" asChild>
          <Pressable>
            <View className={ROW_CLASS}>
              <DrawerRowIcon>
                <SymbolView
                  name="gear"
                  size={ICON_SIZE}
                  weight="bold"
                  type="palette"
                  colors={[colors.text, colors.text]}
                />
              </DrawerRowIcon>
              <Text className="text-lg">Settings</Text>
            </View>
          </Pressable>
        </Link>
      </View>
      {/* Saved Filters ??? */}
      <Pressable
        className=""
        onPress={async () => {
          router.push({ pathname: "/(auth)/(drawer)/settings" });
          // Need the setTimeout so that the first push finishes before this route
          setTimeout(
            () => router.push({ pathname: "/(auth)/(drawer)/settings/savedfiltersroute" }),
            0
          );
        }}
      >
        <View className={`${ROW_CLASS} bg-card border-border border-t-hairline`}>
          <DrawerRowIcon>
            <FilterIcon size={ICON_SIZE} color={colors.primary} />
          </DrawerRowIcon>
          <Text className="text-lg">Saved Filters</Text>
        </View>
      </Pressable>
      <View className="flex-1">
        <ScrollView
          // {...props}
          className="border-t-hairline border-border mt-0 flex-1"
          contentContainerStyle={{
            paddingTop: 0,
            marginLeft: 40,
            // paddingHorizontal: 0,
            // marginHorizontal: 0,
            // backgroundColor: "gray",
            // borderWidth: 1,
          }}
        >
          {savedFilters?.map((filter) => {
            return (
              <DrawerActionButton
                key={filter.id}
                backgroundColor={colors.primary}
                disabled={disableButton}
                label={filter.name}
                onPress={async () => {
                  setDisableButton(true);
                  settingsActions.activateSavedFilter(filter.id);
                  router.replace("./home");
                  await new Promise((resolve) => setTimeout(() => resolve("done"), 50));
                  navigation.closeDrawer();
                  setDisableButton(false);
                }}
              />
            );
          })}
        </ScrollView>
      </View>
      <View className="bg-card">
        <Pressable
          className={ROW_CLASS}
          onPress={async () => {
            router.push({ pathname: "/(auth)/(drawer)/settings" });
            // Need the setTimeout so that the first push finishes before this route
            setTimeout(
              () => router.push({ pathname: "/(auth)/(drawer)/settings/quicksortroute" }),
              0
            );
          }}
        >
          <DrawerRowIcon>
            <SymbolView
              name="slider.horizontal.3"
              size={ICON_SIZE}
              weight="bold"
              type="palette"
              colors={[colors.text, colors.text]}
            />
          </DrawerRowIcon>
          <Text className="text-lg">Quick Sort</Text>
        </Pressable>
      </View>
      <ScrollView
        className="border-t-hairline border-border mt-0 flex-1"
        contentContainerStyle={{
          paddingTop: 0,
          marginLeft: 40,
        }}
      >
        {savedQuickSorts?.map((sort) => {
          return (
            <DrawerActionButton
              key={sort.id}
              backgroundColor={colors.primary}
              disabled={disableButton}
              label={sort.name}
              onPress={async () => {
                setDisableButton(true);
                settingsActions.updateSortSettings(sort.sort);
                router.replace("./home");
                await new Promise((resolve) => setTimeout(() => resolve("done"), 50));
                navigation.closeDrawer();
                setDisableButton(false);
              }}
            />
          );
        })}
      </ScrollView>
      <View style={{ height: insets.bottom + 50 }} className="border-t border-border">
        <TouchableOpacity onPress={onLogout}>
          <View className={ROW_CLASS}>
            <DrawerRowIcon>
              <SymbolView
                name="rectangle.portrait.and.arrow.right.fill"
                size={ICON_SIZE}
                weight="bold"
                type="palette"
                colors={[colors.text, colors.text]}
              />
            </DrawerRowIcon>
            <Text className="text-lg font-semibold">Sign Out</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default CustomDrawerContent;
