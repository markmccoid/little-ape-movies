import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { Image } from "expo-image";
import React from "react";
import { useCustomTheme } from "@/lib/colorThemes";
import { MovieDetails, OMDBData } from "@/store/dataHooks";
import { addDelimitersToArray, formatAsUSDCurrency, formatTime } from "@/utils/utils";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import MDBackground from "./MDBackground";
import { Skeleton } from "@/components/ui/skeleton";

type Props = {
  existsInSaved: boolean;
  movieDetails: MovieDetails | undefined;
  omdbData: OMDBData | undefined;
  detailsLoading: boolean;
  omdbLoading: boolean;
};
const MDDetails = ({ movieDetails, omdbData, detailsLoading, omdbLoading }: Props) => {
  const { colors } = useCustomTheme();
  const textColor = { color: colors.text };
  return (
    <View className="">
      <MDBackground />

      <View className="flex-row pl-3 pr-2 py-2">
        {/* Left Side Info */}
        <View className="flex-col">
          <View className="flex-row">
            <Text style={[styles.textLabel, textColor]}>Released:</Text>
            {movieDetails?.id ? (
              <Text style={[styles.textDesc, textColor]}>{movieDetails?.releaseDate?.formatted}</Text>
            ) : detailsLoading ? (
              <View className="flex-1 justify-center">
                <Skeleton className=" h-3" />
              </View>
            ) : null}
          </View>

          <View className="flex-row">
            <Text style={[styles.textLabel, textColor]}>Length:</Text>
            {movieDetails?.id ? (
              <Text style={[styles.textDesc, textColor]}>
                {movieDetails?.runtime && formatTime(movieDetails.runtime).verbose}
              </Text>
            ) : detailsLoading ? (
              <View className="flex-1 justify-center">
                <Skeleton className=" h-3" />
              </View>
            ) : null}
            <Text style={[styles.textLabel, textColor]} className="ml-1">
              Rated:
            </Text>
            {omdbData?.rated ? (
              <Text className="font-semibold ml-1" style={textColor}>({omdbData?.rated})</Text>
            ) : omdbLoading ? (
              <View className="flex-1 justify-center">
                <Skeleton className=" h-3" />
              </View>
            ) : null}
          </View>

          {movieDetails?.budget !== 0 && (
            <View className="flex-row">
              <Text style={[styles.textLabel, textColor]}>Budget:</Text>
              <Text style={[styles.textDesc, textColor]}>
                {typeof movieDetails?.budget === "number"
                  ? formatAsUSDCurrency(movieDetails.budget, false)
                  : undefined}
              </Text>
            </View>
          )}
        </View>
        {/* Right Side Info */}
        <View className="flex-1 ml-4">
          <Text style={[styles.textLabel, textColor]}>Genres:</Text>
          <View className="flex-row gap-2">
            <Text numberOfLines={2} style={[styles.textDesc, textColor]}>
              {addDelimitersToArray(movieDetails?.genres ?? [], ", ")}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  textLabel: {
    fontWeight: "600",
    paddingRight: 4,
    fontSize: 15,
  },
  textDesc: {
    fontSize: 15,
  },
});
export default React.memo(MDDetails);
