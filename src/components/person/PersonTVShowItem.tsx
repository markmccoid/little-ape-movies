import { View, Pressable, Alert } from "react-native";
import React from "react";
import * as Linking from "expo-linking";
import { rawTVGetExternalIds } from "@markmccoid/tmdb_api";
import MovieImage from "@/components/common/MovieImage";
import { Text } from "@/components/ui/text";
import { useCustomTheme } from "@/lib/colorThemes";
import type { PersonTVCredit } from "@/store/query.search";

// Little Ape TV's share deep link: opens Search with the title filled in, then the show detail.
const LITTLE_APE_TV_SCHEME = "little-ape-tv";

const openShowIMDB = async (tvShowId: number) => {
  try {
    const externalIds = (await rawTVGetExternalIds(String(tvShowId))) as {
      data?: { imdb_id?: string | null };
    };
    const imdbId = externalIds?.data?.imdb_id;
    if (!imdbId) throw new Error("No IMDb id");
    await Linking.openURL(`imdb:///title/${imdbId}`).catch(() =>
      Linking.openURL(`https://www.imdb.com/title/${imdbId}/`)
    );
  } catch {
    Alert.alert("Not Available", "Couldn't find a link for this show.");
  }
};

/** Open the show in Little Ape TV; fall back to IMDb when that app isn't installed. */
const openShow = async (show: PersonTVCredit) => {
  const url = `${LITTLE_APE_TV_SCHEME}://share/${show.tvShowId}?title=${encodeURIComponent(
    show.name
  )}`;
  try {
    await Linking.openURL(url);
  } catch {
    await openShowIMDB(show.tvShowId);
  }
};

type Props = {
  show: PersonTVCredit;
  imageWidth: number;
  imageHeight: number;
  bottomMargin: number;
};

export const TV_ITEM_FOOTER_HEIGHT = 40;

const PersonTVShowItem = ({ show, imageWidth, imageHeight, bottomMargin }: Props) => {
  const { colors } = useCustomTheme();
  const year = show.firstAirDate?.epoch
    ? new Date(show.firstAirDate.epoch * 1000).getFullYear()
    : undefined;
  const episodes = show.episodeCount
    ? `${show.episodeCount} ep${show.episodeCount === 1 ? "" : "s"}`
    : undefined;
  const detailLine = [year, episodes].filter(Boolean).join(" · ");

  return (
    <Pressable
      onPress={() => openShow(show)}
      accessibilityRole="link"
      accessibilityLabel={`${show.name}, open in Little Ape TV`}
      className="border-hairline bg-card active:opacity-70"
      style={{
        width: imageWidth,
        marginBottom: bottomMargin,
        overflow: "hidden",
        borderRadius: 10,
        shadowColor: colors.border,
        shadowOffset: { width: 0.5, height: 0.5 },
        shadowOpacity: 0.8,
        shadowRadius: 1,
      }}
    >
      <MovieImage
        imageWidth={imageWidth}
        imageHeight={imageHeight}
        posterURL={show.posterURL}
        title={show.name}
        resizeMode="cover"
        imageStyle={{ borderRadius: 0 }}
      />
      {detailLine ? (
        <View className="absolute top-[4] right-[4] rounded-md bg-card/90 px-[5] py-[1] border-hairline">
          <Text className="text-xs font-semibold">{detailLine}</Text>
        </View>
      ) : null}
      <View
        className="border-t-hairline justify-center px-[5]"
        style={{ height: TV_ITEM_FOOTER_HEIGHT }}
      >
        <Text className="text-sm font-semibold" numberOfLines={1}>
          {show.name}
        </Text>
        <Text className="text-xs opacity-70" numberOfLines={1}>
          {show.characterName ? `as ${show.characterName}` : " "}
        </Text>
      </View>
    </Pressable>
  );
};

export default React.memo(PersonTVShowItem);
