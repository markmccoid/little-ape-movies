import type { NativeStackNavigationOptions } from "expo-router";

// The movie detail screens are registered directly in each tab's stack (lineups, movies, search)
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

export const movieDetailScreenOptions: NativeStackNavigationOptions = {
  headerShown: true,
  title: "",
  // Transparent like LAABS book detail: the poster-colored background runs up
  // under the bar, and the detail ScrollView insets its content below it.
  headerTransparent: true,
  headerShadowVisible: false,
  // Native back button, chevron only.
  headerBackButtonDisplayMode: "minimal",
};

export const movieDetailImageModalOptions: NativeStackNavigationOptions = {
  presentation: "modal",
  title: "Change Image",
};
