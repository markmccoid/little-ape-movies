import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import { Alert, Pressable, Text, StyleSheet, TouchableOpacity, View } from "react-native";
import { Tag, useMovieActions, useTags } from "@/store/store.shows";

import { SymbolView } from "expo-symbols";
import { useNavigation, useTheme, type NativeStackNavigationOptions } from "expo-router";
import { useHeaderHeight } from "expo-router/build/react-navigation/elements/index";
import TagMaintItem from "./TagMaintItem";
import DragDropEntry, { TScrollFunctions } from "@/components/common/DragAndSort/DragDropEntry";
import DragItem from "@/components/common/DragAndSort/DragItem";
import { sortArray } from "@/components/common/DragAndSort/helperFunctions";
import { DragHandleIcon, GripHorizontalIcon } from "../common/Icons";
import { GripHorizontal } from "@/lib/icons/GripHorizontals";

const HeaderRight = () => {
  const actions = useMovieActions();
  const { colors } = useTheme();
  const handleNewTagPrompt = () => {
    Alert.prompt(
      "Enter New Tag",
      "If it is not unique, it won't be added",
      [
        {
          text: "Cancel",
          onPress: () => console.log("Cancel Pressed"),
          style: "cancel",
        },
        {
          text: "OK",
          onPress: (name?: string) => {
            if (name) {
              console.log("NAME", name);
              try {
                actions.tagAdd(name);
              } catch (e) {
                // Checking for custom error being thrown
                if (e instanceof Error && e.message.includes("duplicate")) {
                  Alert.alert("Duplicate Tag", "Tag Already Exists, nothing added");
                }
              }
            }
          },
        },
      ],
      "plain-text",
      "",
      "default"
    );
  };

  return (
    <Pressable
      onPress={handleNewTagPrompt}
      className="items-center justify-center py-1 px-2"
      accessibilityRole="button"
      accessibilityLabel="Add tag"
    >
      <SymbolView name="plus" size={22} weight="medium" tintColor={colors.primary} />
    </Pressable>
  );
};

export default function TagMaintContainer() {
  const tags = useTags();
  const navigation = useNavigation();
  const actions = useMovieActions();
  const headerHeight = useHeaderHeight();
  const [localTags, setLocalTags] = useState<Tag[]>();

  useEffect(() => {
    setLocalTags(tags);
  }, [tags]);

  useLayoutEffect(() => {
    const options: NativeStackNavigationOptions = {
      headerRight: () => <HeaderRight />,
    };
    navigation.setOptions(options);
  }, []);

  const updateItemList = (sortedArray: Tag[] | undefined) => {
    if (!sortedArray || sortedArray.length === 0) return [];
    actions.tagUpdateOrder(sortedArray);
  };

  return (
    // The header is transparent, so start the list below it. Padding (not a
    // scroll inset) keeps DragDropEntry's drag auto-scroll math based at 0.
    <View className="flex-1" style={{ paddingTop: headerHeight }}>
      <DragDropEntry
        scrollStyles={{ width: "100%", height: "30%" }}
        updatePositions={(positions) =>
          updateItemList(sortArray<Tag>(positions, tags, { positionField: "pos" }))
        }
        // getScrollFunctions={(functionObj) => setScrollFunctions(functionObj)}
        itemHeight={40}
        handlePosition="left"
        handle={MyHandle} // This is optional.  leave out if you want the default handle
        enableDragIndicator={true}
      >
        {tags.map((item, idx) => {
          return (
            <TagMaintItem
              key={item.id}
              tag={item}
              id={item.id}
              // onRemoveItem={() => removeItemById(item.id)}
              // firstItem={idx === 0 ? true : false}
            />
            // <DragItem
            //   key={item.id}
            //   name={item.name}
            //   id={item.id}
            //   // onRemoveItem={() => removeItemById(item.id)}
            //   firstItem={idx === 0 ? true : false}
            // />
          );
        })}
      </DragDropEntry>
    </View>
  );
}

const MyHandle: React.FC = () => (
  <View
    style={{
      height: 40,
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <View
      className="bg-card border-border"
      style={{
        borderWidth: 1,
        borderRadius: 10,
        marginLeft: 4,
        marginVertical: 4,
        height: 32,
        // backgroundColor: "white",
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 5,
      }}
    >
      {/* <DragHandleIcon size={25} col /> */}
      <GripHorizontal className="text-card-foreground" />
    </View>
  </View>
);
