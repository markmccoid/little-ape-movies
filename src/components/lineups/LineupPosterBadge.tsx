import dayjs from "dayjs";
import { SymbolView } from "expo-symbols";
import React from "react";
import { View } from "react-native";
import PopcornIcon from "@/components/common/PopcornIcon";
import { Text } from "@/components/ui/text";
import { useCustomTheme } from "@/lib/colorThemes";
import type { AutomaticLineup, LineupShow } from "@/store/lineups";

type Props = { show: LineupShow; automatic: AutomaticLineup | null };

//~ Watched and Up Next marks on a Lineup poster. Each automatic Lineup leaves out what its
//~ name already says: Up Next has no popcorn, and Watched shows the date instead of an eye.
const LineupPosterBadge = ({ show, automatic }: Props) => {
  const { colors } = useCustomTheme();
  const watchedDate =
    automatic === "watched" && show.watched
      ? dayjs.unix(show.watched).format("MMM D, YYYY")
      : null;
  const showEye = !!show.watched && !watchedDate;
  const showPopcorn = !!show.upNext && automatic !== "upNext";
  if (!watchedDate && !showEye && !showPopcorn) return null;

  return (
    <View
      pointerEvents="none"
      className="absolute left-1.5 top-1.5 flex-row items-center gap-1 rounded-full px-2 py-1"
      style={{ backgroundColor: `${colors.card}E6`, borderCurve: "continuous" }}
    >
      {watchedDate && <Text className="text-xs font-semibold">{watchedDate}</Text>}
      {showEye && <SymbolView name="eye.fill" size={15} tintColor={colors.primary} />}
      {showPopcorn && <PopcornIcon size={13} variant="marked" />}
    </View>
  );
};

export default LineupPosterBadge;
