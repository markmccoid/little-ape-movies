import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import type { LayoutChangeEvent } from "react-native";
import React, { useLayoutEffect, useRef, useState } from "react";
import { useNavigation, type NativeStackNavigationOptions } from "expo-router";
import { useCustomTheme } from "@/lib/colorThemes";

// What the header's back button or right button takes from each side of the centered title.
const HEADER_BUTTON_SPACE = 72;

type Props = {
  title: string;
  /** True once the page has scrolled past this row, so the header takes the title over. */
  isScrolledAway: boolean;
  onLayout: (event: LayoutChangeEvent) => void;
};

/**
 * The movie's title. One that fits goes in the header and this row stays empty. The header
 * would cut a longer one off, so it is written out in full here at the top of the page, and
 * the header only repeats it after the row has scrolled away.
 */
const MDTitle = ({ title, isScrolledAway, onLayout }: Props) => {
  const navigation = useNavigation();
  const { colors } = useCustomTheme();
  const { width } = useWindowDimensions();
  const measureRef = useRef<React.ComponentRef<typeof Text>>(null);
  const [titleWidth, setTitleWidth] = useState(0);

  // Measured before paint, so a long title never flashes in the header first.
  useLayoutEffect(() => {
    measureRef.current?.measure((_x, _y, measuredWidth) => setTitleWidth(measuredWidth));
  }, [title]);

  const isLong = titleWidth > width - HEADER_BUTTON_SPACE * 2;
  const headerTitle = isLong && !isScrolledAway ? "" : title;
  useLayoutEffect(() => {
    const options: NativeStackNavigationOptions = { title: headerTitle };
    navigation.setOptions(options);
  }, [navigation, headerTitle]);

  return (
    <View onLayout={onLayout}>
      <View
        style={styles.measure}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Text ref={measureRef} allowFontScaling={false} style={styles.headerFont}>
          {title}
        </Text>
      </View>
      {isLong && (
        <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
          {title}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  // Wide enough that the title stays on one line
  measure: {
    position: "absolute",
    width: 5000,
    alignItems: "flex-start",
    opacity: 0,
  },
  // The native header's title font
  headerFont: {
    fontSize: 17,
    fontWeight: "600",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
});

export default React.memo(MDTitle);
