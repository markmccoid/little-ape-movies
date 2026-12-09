import { View, Switch } from "react-native";
import React from "react";
import { Text } from "@/components/ui/text";
import { useCustomTheme } from "@/lib/colorThemes";
import PopcornIcon from "@/components/common/PopcornIcon";

type Props = {
  value: boolean;
  onChange: (value: boolean) => void;
};

//~ Row with a switch that puts Up Next movies ahead of the regular sort.
const UpNextFirstSwitch = ({ value, onChange }: Props) => {
  const { colors } = useCustomTheme();
  return (
    <View className="mx-2 mt-4 px-3 py-2 flex-row items-center bg-card rounded-lg border-hairline border-border">
      <PopcornIcon size={22} />
      <View className="flex-1 ml-3">
        <Text className="font-semibold text-card-foreground">Up Next First</Text>
        <Text className="text-xs text-muted-foreground">
          Movies marked Up Next sort ahead of everything else
        </Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.secondary, true: colors.primary }}
        thumbColor={value ? colors.background : colors.secondary}
      />
    </View>
  );
};

export default UpNextFirstSwitch;
