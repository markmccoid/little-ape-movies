import { View, Text, Pressable, useColorScheme } from "react-native";
import React from "react";
import SettingsContainer from "@/components/settings/SettingsContainer";
import { Stack, useRouter } from "expo-router";

const Settings = () => {
  const router = useRouter();
  return (
    <View className="flex-1">
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button
          icon="xmark"
          accessibilityLabel="Close Settings"
          onPress={() => router.back()}
        />
      </Stack.Toolbar>
      <SettingsContainer />
    </View>
  );
};

export default Settings;
