import { View, Text, StyleSheet } from "react-native";
import React from "react";
import { useCustomTheme } from "@/lib/colorThemes";
import { addDelimitersToArray } from "@/utils/utils";

type Props = {
  genres: string[];
};
const MDDetailsRight = ({ genres }: Props) => {
  const { colors } = useCustomTheme();
  const textColor = { color: colors.text };
  return (
    <View className="flex-1 ml-4 flex-col">
      <Text style={[styles.textLabel, textColor]}>Genres:</Text>
      <View className="flex-row gap-2">
        <Text numberOfLines={2} style={[styles.textDesc, textColor]}>
          {addDelimitersToArray(genres, ", ")}
        </Text>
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

export default MDDetailsRight;
