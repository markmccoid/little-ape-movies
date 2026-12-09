import { Pressable, StyleSheet, View } from "react-native";
import React, { useState } from "react";
import * as Haptics from "expo-haptics";
import { useMovieActions } from "@/store/store.shows";
import showConfirmationPrompt from "@/components/common/showConfirmationPrompt";
import PopcornIcon from "@/components/common/PopcornIcon";

// Hangs over the card's top right corner by the same share as WatchedBadge does on the left.
const OVERHANG = 0.2;
const ICON_SIZE = 28;

type Props = {
  movieId: number;
  title: string;
  // where the card's top right corner sits inside the badge's parent
  cardTop?: number;
  cardRight?: number;
};

//~ Popcorn box on a movie card that is marked Up Next. Tapping it offers to remove the mark.
//~ No round chip behind it, so it does not read as the round delete button.
const UpNextBadge = ({ movieId, title, cardTop = 0, cardRight = 0 }: Props) => {
  const { toggleUpNext } = useMovieActions();
  const [size, setSize] = useState(0);

  const handlePress = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const confirmed = await showConfirmationPrompt(
      "Remove from Up Next?",
      `${title} will no longer be marked Up Next.`
    );
    if (confirmed) toggleUpNext(movieId, "off");
  };

  return (
    <View
      onLayout={(e) => {
        const { height } = e.nativeEvent.layout;
        if (height !== size) setSize(height);
      }}
      style={[
        styles.wrapper,
        {
          top: cardTop - size * OVERHANG,
          right: cardRight - size * OVERHANG * 0.6,
          opacity: size ? 1 : 0,
        },
      ]}
    >
      <Pressable
        onPress={handlePress}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={`Remove ${title} from Up Next`}
        style={styles.shadow}
      >
        <PopcornIcon size={ICON_SIZE} variant="marked" />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    zIndex: 10,
  },
  shadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.6,
    shadowRadius: 2,
  },
});

export default UpNextBadge;
