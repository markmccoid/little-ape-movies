import { View, TouchableOpacity, Pressable, Keyboard } from "react-native";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import MovieImage from "../common/MovieImage";
import { movieSearchByTitle_Results } from "@markmccoid/tmdb_api";
import { MovieSearchResults, useSearchStore } from "@/store/store.search";
import { AddCircleIcon, AddIcon, CheckCircleIcon } from "../common/Icons";
import { useCustomTheme } from "@/lib/colorThemes";
import { Link, usePathname } from "expo-router";
import useImageSize from "@/hooks/useImageSize";
import { Text } from "@/components/ui/text";

//~~  SearchResult Component
type Props = {
  movie: MovieSearchResults;
  numColumns: 2 | 3;
  spacing: { bottomMargin: number; extraHeight: number };
  onAddMovie: (movie: movieSearchByTitle_Results) => Promise<void>;
  onRemoveMovie: (id: number) => Promise<void>;
};
const SearchResult = ({
  movie,
  spacing,
  numColumns = 3,
  onAddMovie,
  onRemoveMovie,
}: Props) => {
  const pathName = usePathname();

  // Open detail in whichever tab's stack we're in (search, or home for recommendations).
  const detailPathname = useMemo(
    () => (pathName.includes("/search") ? ("/search/[showId]" as const) : ("/home/[showId]" as const)),
    [pathName]
  );

  const [isLocallyAdded, setIsLocallyAdded] = useState(movie.existsInSaved);
  const { imageHeight, imageWidth } = useImageSize(numColumns);

  const { colors } = useCustomTheme();
  useEffect(() => {
    setIsLocallyAdded(movie.existsInSaved);
  }, [movie.existsInSaved]);

  const handleAddRemoveMovie = async () => {
    setIsLocallyAdded((prev) => !prev);
    await new Promise((resolve) => setTimeout(() => resolve("done"), 0));
    if (isLocallyAdded) {
      onRemoveMovie(movie.id);
    } else {
      onAddMovie(movie);
    }
  };

  return (
    <View
      className={`border-hairline `}
      style={{
        width: imageWidth,
        height: imageHeight + spacing.extraHeight,
        marginBottom: spacing.bottomMargin,
        overflow: "hidden",
        borderRadius: 10,
        shadowColor: colors.border,
        shadowOffset: { width: 0.5, height: 0.5 },
        shadowOpacity: 0.8,
        shadowRadius: 1,
      }}
    >
      {/* The poster is the zoom source for the detail page (iOS only; a plain push elsewhere). */}
      <Link
        href={{ pathname: detailPathname, params: { showId: movie.id } }}
        onPress={() => Keyboard.dismiss()}
        asChild
      >
        <Link.AppleZoom>
          <Pressable style={{ zIndex: 0 }}>
            <MovieImage
              imageWidth={imageWidth}
              imageHeight={imageHeight}
              posterURL={movie.posterURL}
              title={movie.title}
              imageStyle={{
                borderRadius: 10,
                borderBottomLeftRadius: 0,
                borderBottomRightRadius: 0,
                overflow: "hidden",
              }}
            />
          </Pressable>
        </Link.AppleZoom>
      </Link>
      <TouchableOpacity className="flex-1" activeOpacity={0.9} onPress={handleAddRemoveMovie}>
        <View
          style={[{ alignItems: "center", justifyContent: "center", marginTop: -5, height: 20 }]}
          className={`flex-1 border-t-hairline  rounded-b-lg  ${
            isLocallyAdded ? "bg-selected" : "bg-card"
          }`}
        >
          <Text numberOfLines={1} className={`px-1 ${isLocallyAdded && "text-text"}`}>
            {movie.title}
          </Text>
        </View>
        <View
          className={`absolute rounded-t-md border-hairline  ${
            isLocallyAdded ? "bg-selected" : "bg-card"
          }`}
          style={{
            left: imageWidth / 2 - imageWidth / 4 / 2,
            bottom: 24,
            width: imageWidth / 4,
            height: imageHeight / 7.5,
          }}
        >
          <View className="flex-1 items-center justify-center">
            {isLocallyAdded ? (
              <CheckCircleIcon color={"black"} size={18} />
            ) : (
              <AddIcon color={colors.text} size={15} />
            )}
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default React.memo(SearchResult);
