import React from "react";
import { Stack } from "expo-router";
import { getCurrentUser } from "@/store/dataAccess/localStorage-users";

// Keeps the tabs beneath Settings and the Lineup screens, so Back has somewhere to go
export const unstable_settings = {
  anchor: "(tabs)",
};

const AuthLayout = () => {
  React.useEffect(() => {
    console.log("Auth Login", getCurrentUser());
    return () => console.log("Auth LOGOUT", getCurrentUser());
  }, []);
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false, title: "Lineups" }} />
      <Stack.Screen
        name="settings"
        options={{ headerShown: false, presentation: "fullScreenModal" }}
      />
      {/* Lineup screens live here so every tab and Settings can open them */}
      <Stack.Screen name="lineupeditor" options={{ presentation: "modal", title: "Lineup" }} />
      <Stack.Screen
        name="lineupaddmovies"
        options={{ presentation: "modal", title: "Add Movies", headerTransparent: true }}
      />
      <Stack.Screen
        name="movielineups"
        options={{
          presentation: "formSheet",
          title: "Lineups",
          sheetAllowedDetents: [0.5, 1],
          sheetGrabberVisible: true,
        }}
      />
    </Stack>
  );
};

export default AuthLayout;
