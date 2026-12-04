import React from "react";
import { Stack } from "expo-router";

const TagsLayout = () => {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          // Transparent Liquid Glass header, matching the Movies screen.
          // TagMaintContainer pads its list below the header.
          headerTransparent: true,
          headerShadowVisible: false,
        }}
      />
    </Stack>
  );
};

export default TagsLayout;
