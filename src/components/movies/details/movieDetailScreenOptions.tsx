import { Text, Pressable } from "react-native";
import React from "react";
import { useRouter, type NativeStackNavigationOptions } from "expo-router";
import { ChevronLeft } from "@/lib/icons/ChevronLeft";
import { useCustomTheme } from "@/lib/colorThemes";

// The movie detail screens are registered directly in the home and search stacks
// ("[showId]/index" and "[showId]/detailimagemodal") rather than in a nested
// [showId] stack. expo-router's zoom transition only reaches the route the push
// lands on, and a nested stack would leave the zoom id on its inner index route.

/** One detail screen per movie: pushing a movie that is already open goes back to it. */
export const movieDetailGetId = ({ params }: { params?: Record<string, any> }) => {
  const showId = params?.showId;
  if (typeof showId === "string" || typeof showId === "number") {
    return String(showId);
  }
  return undefined;
};

export const useMovieDetailScreenOptions = (): NativeStackNavigationOptions => {
  const router = useRouter();
  const { colors } = useCustomTheme();
  return {
    headerShown: true,
    title: "",
    // iOS 26+ defaults to a transparent Liquid Glass header and lays the
    // screen underneath it. Keep the bar opaque so details start below it.
    headerTransparent: false,
    headerShadowVisible: false,
    headerStyle: { backgroundColor: colors.background },
    headerLeft: () => (
      <Pressable onPress={() => router.back()} className="flex-row ml-[-10] items-center">
        <ChevronLeft size={30} />
        <Text className="text-xl text-primary ">Back</Text>
      </Pressable>
    ),
  };
};

export const movieDetailImageModalOptions: NativeStackNavigationOptions = {
  presentation: "modal",
  title: "Change Image",
};
