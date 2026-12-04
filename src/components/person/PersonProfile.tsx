import { View, ScrollView, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import React from "react";
import { Image } from "expo-image";
import * as Linking from "expo-linking";
import { Link } from "expo-router";
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import { Text } from "@/components/ui/text";
import { IMDBIcon } from "@/components/common/Icons";
import { useCustomTheme } from "@/lib/colorThemes";
import { getProfileImage } from "@/utils/utils";
import type { PersonInfo } from "@/store/query.search";

const PHOTO_WIDTH = 110;
const PHOTO_HEIGHT = PHOTO_WIDTH * 1.5;
// Close to the cast card's corners, so the zoom doesn't have to reshape them much.
const PHOTO_RADIUS = 20;

type Props = {
  name: string;
  /** Photo URL. The tapped card's photo is passed in so the header (and zoom target)
   *  can draw before the person's details have loaded. */
  photoURL: string | undefined;
  /** Undefined while the details are loading. */
  person: PersonInfo | undefined;
  detailsFailed: boolean;
  scrollY: SharedValue<number>;
  collapseDistance: number;
};

// tmdb_api returns birthday/deathDay as { date, epoch (seconds), formatted } or undefined.
const formatYear = (value: unknown) => {
  const epoch = (value as { epoch?: number } | undefined)?.epoch;
  if (typeof epoch !== "number" || Number.isNaN(epoch)) return undefined;
  return new Date(epoch * 1000).getFullYear();
};

const openPersonIMDB = (imdbId: string | undefined) => {
  if (!imdbId) return;
  Linking.openURL(`imdb:///name/${imdbId}`).catch(() => {
    Linking.openURL(`https://www.imdb.com/name/${imdbId}/`);
  });
};

/** Photo (tap opens IMDb), life dates and biography. Shrinks away as the credits scroll. */
const PersonProfile = ({
  name,
  photoURL,
  person,
  detailsFailed,
  scrollY,
  collapseDistance,
}: Props) => {
  const { colors } = useCustomTheme();
  const photoSource = photoURL ? { uri: photoURL } : getProfileImage(name);

  const born = formatYear(person?.birthday);
  const died = formatYear(person?.deathDay);
  const lifeLine = born ? `${born}${died ? ` – ${died}` : ""}` : undefined;
  const subtitle = [lifeLine, person?.placeOfBirth].filter(Boolean).join(" · ");

  const photoStyle = useAnimatedStyle(() => {
    const scale = interpolate(scrollY.value, [0, collapseDistance], [1, 0.4], Extrapolation.CLAMP);
    return {
      transform: [{ scale }],
      opacity: interpolate(scrollY.value, [0, collapseDistance * 0.8], [1, 0], Extrapolation.CLAMP),
    };
  });

  return (
    <View className="flex-row px-3 pt-3 pb-2" style={{ gap: 12, flex: 1 }}>
      <Animated.View style={[photoStyle, { transformOrigin: "top left" }]}>
        <Pressable
          onPress={() => openPersonIMDB(person?.imdbId)}
          accessibilityRole="link"
          accessibilityLabel={`Open ${name} on IMDb`}
        >
          {/* Landing spot for the zoom from a cast or person-search card (iOS only;
              does nothing when the screen wasn't opened from a Link.AppleZoom source). */}
          <Link.AppleZoomTarget>
            <Image
              source={photoSource}
              style={{
                width: PHOTO_WIDTH,
                height: PHOTO_HEIGHT,
                borderRadius: PHOTO_RADIUS,
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: colors.border,
              }}
              contentFit="cover"
            />
          </Link.AppleZoomTarget>
          {person?.imdbId ? (
            <View
              className="absolute bottom-[6] right-[6] rounded-md overflow-hidden"
              style={{ backgroundColor: "black" }}
            >
              <IMDBIcon color={colors.imdbYellow} size={26} />
            </View>
          ) : null}
        </Pressable>
      </Animated.View>

      <View className="flex-1">
        {subtitle ? (
          <Text className="text-sm font-semibold opacity-70 mb-1" numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
        {person ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 8 }}
          >
            <Text className="text-sm leading-5">
              {person.biography || "No biography available."}
            </Text>
          </ScrollView>
        ) : detailsFailed ? (
          <Text className="text-sm opacity-70">Couldn't load this person's details.</Text>
        ) : (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator />
          </View>
        )}
      </View>
    </View>
  );
};

export default PersonProfile;
export const PERSON_PROFILE_HEIGHT = PHOTO_HEIGHT + 20;
