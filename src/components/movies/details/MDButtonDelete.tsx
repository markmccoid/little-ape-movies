import React, { useState } from "react";
import showConfirmationPrompt from "@/components/common/showConfirmationPrompt";
import { useCustomTheme } from "@/lib/colorThemes";
import { Stack, useRouter } from "expo-router";
import { eventBus } from "@/store/eventBus";
type Props = {
  movieId: number | undefined;
  removeShow: (id: number) => Promise<void>;
};

/** Native header bar button (UIBarButtonItem) that deletes the movie after confirming. */
const MDDeleteButton = ({ movieId, removeShow }: Props) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const { colors } = useCustomTheme();
  const router = useRouter();

  const handleDelete = async () => {
    if (isProcessing || !movieId) return;
    try {
      const yesDelete = await showConfirmationPrompt("Delete Movie", "Delete Movie");

      if (yesDelete && movieId) {
        setIsProcessing(true);
        await new Promise((resolve) => setTimeout(() => resolve("done"), 0));
        await removeShow(movieId);
        // Navigate back to the desired screen
      }
    } catch (error) {
      console.error("Delete operation failed:", error);
    } finally {
      setIsProcessing(false);
      // If we are deep in a stack go back to starting point
      router.dismissAll();
      requestIdleCallback(() => eventBus.publish("TAG_SEARCH_RESULTS"));
    }
  };

  return (
    <Stack.Toolbar placement="right">
      <Stack.Toolbar.Button
        icon="trash"
        tintColor={colors.deleteRed}
        accessibilityLabel="Delete movie"
        disabled={isProcessing}
        onPress={handleDelete}
      />
    </Stack.Toolbar>
  );
};

export default MDDeleteButton;
