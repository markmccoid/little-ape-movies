import { View } from "react-native";
import React from "react";
import InclusionPicker, {
  favoriteInclusionOptions,
  upNextInclusionOptions,
  watchedInclusionOptions,
} from "@/components/common/InclusionPicker";
import { Watched } from "@/components/movies/details/tagMovies/WatchedIcons";
import { Favorited } from "@/components/movies/details/tagMovies/FavoriteIcons";
import { UpNext } from "@/components/movies/details/tagMovies/UpNextIcons";
import { InclusionState } from "@/store/store.settings";

interface SavedFilterWatchFavsProps {
  filterInfo: { watched: InclusionState; favorites: InclusionState; upNext: InclusionState };
  handleFavorites: (state: InclusionState) => void;
  handleUpNext: (state: InclusionState) => void;
  handleWatched: (state: InclusionState) => void;
}

const SavedFilterWatchFavs: React.FC<SavedFilterWatchFavsProps> = ({
  filterInfo,
  handleFavorites,
  handleWatched,
  handleUpNext,
}) => {
  return (
    <View>
      <View className="mx-2">
        <InclusionPicker
          label="Watched"
          options={watchedInclusionOptions}
          icon={<Watched size={20} />}
          value={filterInfo.watched}
          onChange={handleWatched}
        />
      </View>
      <View className="h-2" />
      <View className="mx-2">
        <InclusionPicker
          label="Favorites"
          options={favoriteInclusionOptions}
          icon={<Favorited size={20} />}
          value={filterInfo.favorites}
          onChange={handleFavorites}
        />
      </View>
      <View className="h-2" />
      <View className="mx-2">
        <InclusionPicker
          label="Up Next"
          options={upNextInclusionOptions}
          icon={<UpNext size={20} />}
          value={filterInfo.upNext}
          onChange={handleUpNext}
        />
      </View>
    </View>
  );
};

export default SavedFilterWatchFavs;
