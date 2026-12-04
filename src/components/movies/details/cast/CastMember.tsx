import { View, Dimensions, Image, Text, Pressable } from "react-native";
import React, { useState } from "react";
import { movieCredits_typedef } from "@markmccoid/tmdb_api";
import { Link, usePathname } from "expo-router";
import { getProfileImage } from "@/utils/utils";
import { personPathnameFor } from "@/components/person/personRoutes";

const { width, height } = Dimensions.get("window");
// Images 300 x 450
// width *1.5 to get height
// Pull code from LAAB to use hash to pull same one same name each time
const sideMargin = 10; // Margin on each side of the screen
const gapBetweenImages = 10; // Gap between each image
const borderWidth = 2; // Both sides, so 1 borderwidth should be 2 here
const numberOfImages = 3; // Number of images to tile across

// Calculate total margins and gaps
const totalSideMargins = sideMargin * 2 + borderWidth * numberOfImages;
const totalGaps = gapBetweenImages * (numberOfImages - 1);

// Calculate available width for images
const availableWidthForImages = width - totalSideMargins - totalGaps - borderWidth;

// Calculate width of each image
const imageWidth = availableWidthForImages / numberOfImages;
const imageHeight = imageWidth * 1.5;

type Props = {
  castInfo: movieCredits_typedef["data"]["cast"][number];
};
const CastMember = ({ castInfo }: Props) => {
  const pathname = usePathname();
  // const castPicURL =  getProfileImage(castInfo.name)
  const isDefaultImage = !castInfo?.profileURL;
  const castPicURL = castInfo?.profileURL
    ? { uri: castInfo.profileURL }
    : getProfileImage(castInfo.name);

  return (
    <View className="px-[5] my-[4]">
      {/* The photo is the zoom source: the person page grows out of it and shrinks back
          into it on dismiss (iOS only; a plain push elsewhere). The pathname keeps the push
          in the current tab's stack (Home or Search), like movie detail. */}
      <Link
        href={{
          pathname: personPathnameFor(pathname),
          params: {
            personId: String(castInfo.personId),
            personName: castInfo.name,
            // Lets the person page draw this same photo before its details load.
            ...(castInfo.profileURL ? { personImage: castInfo.profileURL } : {}),
          },
        }}
        asChild
      >
        <Link.AppleZoom>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${castInfo?.name}, view movies and TV shows`}
          >
            <View
              className="bg-white"
              style={{
                borderRadius: 30,
                borderColor: "red",
                borderWidth: isDefaultImage ? 1 : 0,
                shadowColor: "#000000",
                shadowOffset: {
                  width: 0,
                  height: 0,
                },
                shadowOpacity: 0.8,
                shadowRadius: 4,
              }}
            >
              <Image
                source={castPicURL}
                style={{
                  width: imageWidth,
                  height: imageHeight,
                  resizeMode: "cover",
                  borderRadius: 30,
                }}
              />
            </View>
          </Pressable>
        </Link.AppleZoom>
      </Link>
      {/* Actor Name and Character Name */}

      <View
        className="flex-col justify-center items-center py-1 mt-1 mb-2"
        style={{
          borderRadius: 10,
          backgroundColor: "#ffffff55",
          width: imageWidth,
        }}
      >
        <Text className="text-base font-semibold">{castInfo?.name}</Text>
        <Text className="text-sm">{castInfo?.characterName}</Text>
      </View>
    </View>
  );
};

export default CastMember;
