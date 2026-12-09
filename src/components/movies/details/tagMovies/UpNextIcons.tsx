import { View } from "react-native";
import React from "react";
import PopcornIcon from "@/components/common/PopcornIcon";

// The popcorn box is taller than wide; this keeps it inside the round chip.
const ICON_SCALE = 0.85;

// Same round chip as the Watched / Favorited icons, so they sit together in the action bar.
export const UpNext = ({ size = 22 }) => (
  <View
    key="upnext"
    className="rounded-full border-hairline border-black z-10 bg-secondary p-[3] items-center justify-center"
    style={{ width: size + 6, height: size + 6 }}
  >
    <PopcornIcon size={size * ICON_SCALE} variant="marked" />
  </View>
);

export const NotUpNext = ({ size = 22 }) => (
  <View
    key="notupnext"
    className="rounded-full border-hairline border-black z-10 bg-secondary p-[3] items-center justify-center"
    style={{ width: size + 6, height: size + 6 }}
  >
    <PopcornIcon size={size * ICON_SCALE} variant="unmarked" />
  </View>
);
