import React, { useState } from "react";
import { Stack } from "expo-router";

type Props = {
  addShow: () => Promise<void>;
};

/** Native header bar button (UIBarButtonItem) that adds the movie to the library. */
const MDButtonAdd = ({ addShow }: Props) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const handleAdd = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      await addShow();
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Stack.Toolbar placement="right">
      <Stack.Toolbar.Button
        icon="plus"
        accessibilityLabel="Add to library"
        disabled={isProcessing}
        onPress={handleAdd}
      />
    </Stack.Toolbar>
  );
};

export default MDButtonAdd;
