import {
  getPersonDetails,
  type getPersonDetails_typedef,
  movieDiscover,
  movieGetNowPlaying,
  movieGetPersonCredits,
  type moviePersonCredits_typedef,
  movieGetPopular,
  movieSearchByTitle,
  movieSearchByTitle_Results,
  SearchForPerson_Results,
  searchForPersonId,
  searchForPersonId_typedef,
  tvGetPersonCredits,
} from "@markmccoid/tmdb_api";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import orderBy from "lodash/orderBy";
import { MovieSearchResults, useSearchStore } from "@/store/store.search";
import React from "react";
import { tagSavedMovies } from "./store.utils";
import { eventBus } from "./eventBus";
import {
  InfiniteData,
  InfiniteQueryObserverResult,
  FetchNextPageOptions,
} from "@tanstack/react-query";

export type FetchNextPageFn<Data> = (
  options?: FetchNextPageOptions
) => Promise<InfiniteQueryObserverResult<InfiniteData<Data>, Error>>;

export const useTitleSearch = () => {
  const queryClient = useQueryClient();
  const searchVal = useSearchStore((state) => state.searchVal);
  const searchType = useSearchStore((state) => state.searchType);
  const [movies, setMovies] = useState<MovieSearchResults[]>([]);
  const moviesRef = useRef(movies);
  // const prevSearchVal = useRef<string | undefined>(undefined);
  // const currentPage = useSearchStore((state) => state.currentPage);
  // const lastProcessedPage = useSearchStore((state) => state.lastProcessedPage);
  // const totalPages = useSearchStore((state) => state.totalPages);
  const actions = useSearchStore((state) => state.actions);

  //~~ USEINFINITEQUERY TITLE Movie Search Value Hook
  const { data, isLoading, isError, fetchNextPage } = useInfiniteQuery({
    queryKey: ["moviesearch", searchVal],
    queryFn: async ({ pageParam }) => {
      if (!searchVal) {
        return movieGetNowPlaying(pageParam);
      }
      return movieSearchByTitle(searchVal, pageParam);
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages, lastPageParam, allPageParams) => {
      if (!lastPage || lastPage?.data.totalPages === lastPage?.data.page) {
        return undefined;
      }
      return lastPageParam + 1;
    },
    getPreviousPageParam: (firstPage, allPages, firstPageParam, allPageParams) => {
      if (!firstPage || firstPageParam <= 1) {
        return undefined;
      }
      return firstPageParam - 1;
    },
    enabled: searchType === "title",
    // enabled: !!searchVal && !!(totalPages >= currentPage) && !!(lastProcessedPage < currentPage),
  });

  //  !! Pub/Sub tagging of data
  useEffect(() => {
    const handleExternalEvent = () => {
      const taggedMovies = tagSavedMovies(moviesRef.current);
      setMovies(taggedMovies);
    };
    // Subscribe to the Tag result event
    const unsubFunc = eventBus.subscribe("TAG_SEARCH_RESULTS", handleExternalEvent);
    return unsubFunc;
  }, []);

  //~~ Whenever we get new data we get the results and combine to a single array
  //~~ The infiniteQuery returns the data in separate pages keys on the data object.
  //~~ We have to run the .filter() to get rid of undefined values.
  useEffect(() => {
    const moviesHold =
      (data?.pages
        .flatMap((page) => page?.data.results)
        .filter((el) => el) as MovieSearchResults[]) || [];
    // Tag with existsInSaved key
    const taggedMovies = tagSavedMovies(moviesHold);
    setMovies(taggedMovies);
    // Need to store a ref so it can be used in the eventBus callback
    moviesRef.current = taggedMovies;
  }, [data]);
  // Flatten Data
  // const moviesHold: MovieSearchResults[] = React.useMemo(() => {
  //   if (!data) return [];
  //   return data.pages
  //     .flatMap((page) => page?.data.results)
  //     .filter((el) => el) as MovieSearchResults[];
  // }, [data]);

  return { movies, isLoading, isError, fetchNextPage };
};

export const usePersonSearch = () => {
  const searchVal = useSearchStore((state) => state.searchVal);
  const searchType = useSearchStore((state) => state.searchType);
  const [persons, setPersons] = useState<SearchForPerson_Results[]>([]);

  //~~ USEINFINITEQUERY Person Movie Search Value Hook
  const { data, isLoading, isError, fetchNextPage } = useInfiniteQuery({
    queryKey: ["personSearch", searchVal],
    queryFn: async ({ pageParam }) => {
      console.log("searchval person", searchVal);
      return searchForPersonId(searchVal ?? "", pageParam);
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages, lastPageParam, allPageParams) => {
      if (!lastPage || lastPage?.data.totalPages === lastPage?.data.page) {
        return undefined;
      }
      return lastPageParam + 1;
    },
    getPreviousPageParam: (firstPage, allPages, firstPageParam, allPageParams) => {
      if (!firstPage || firstPageParam <= 1) {
        return undefined;
      }
      return firstPageParam - 1;
    },
    enabled: searchType === "person" && !!searchVal,
    // enabled: !!searchVal && !!(totalPages >= currentPage) && !!(lastProcessedPage < currentPage),
  });

  //~~ Whenever we get new data we get the results and combine to a single array
  //~~ The infiniteQuery returns the data in separate pages keys on the data object.
  //~~ We have to run the .filter() to get rid of undefined values.
  useEffect(() => {
    const personHold =
      data?.pages
        .flatMap((page) => page?.data?.results || [])
        .filter((el) => el?.popularity > 0.01) || [];
    // console.log("PersonsHOLD", personHold);
    setPersons(personHold);
  }, [data]);

  return { persons, isLoading, isError, fetchNextPage };
};

//~~ ------------------------------------------------------
//~~ usePersonCredits
//~~ An actor's details plus the movies and TV shows they were cast in.
//~~ Used by the person screen (cast tap on movie detail, and person search).
//~~ ------------------------------------------------------
export type PersonTVCredit = Awaited<
  ReturnType<typeof tvGetPersonCredits>
>["data"]["cast"][number];
export type PersonMovieCredit = moviePersonCredits_typedef["data"]["cast"][number];
export type PersonInfo = getPersonDetails_typedef["data"];

/** Keep the first credit per id (TMDB lists a title once per character played). */
const dedupeBy = <T,>(items: T[], getId: (item: T) => number) => {
  const seen = new Set<number>();
  return items.filter((item) => {
    const id = getId(item);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
};

export const usePersonCredits = (personId: number) => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["personCredits", personId],
    queryFn: async () => {
      const [movieResp, tvResp, personResp] = await Promise.all([
        movieGetPersonCredits(personId),
        tvGetPersonCredits(personId),
        getPersonDetails(personId),
      ]);
      return {
        personDetails: personResp.data,
        movieCredits: orderBy(
          dedupeBy(movieResp.data.cast, (credit) => credit.movieId),
          ["sortDate"],
          "desc"
        ),
        tvCredits: orderBy(
          dedupeBy(tvResp.data.cast, (credit) => credit.tvShowId),
          ["sortDate"],
          "desc"
        ),
      };
    },
    enabled: personId > 0,
    staleTime: 10 * 60 * 1000,
  });

  // Saved state changes when a movie is added or removed anywhere in the app.
  const [tagVersion, setTagVersion] = useState(0);
  useEffect(() => {
    return eventBus.subscribe("TAG_SEARCH_RESULTS", () => setTagVersion((v) => v + 1));
  }, []);

  const movies = useMemo<MovieSearchResults[]>(() => {
    if (!data) return [];
    return tagSavedMovies(
      data.movieCredits.map((credit) => ({
        id: credit.movieId,
        backdropURL: credit.backdropURL,
        genres: credit.genres,
        posterURL: credit.posterURL,
        releaseDate: credit.releaseDate,
        title: credit.title,
        overview: credit.overview,
      }))
    );
  }, [data, tagVersion]);

  return {
    personDetails: data?.personDetails,
    movies,
    tvShows: data?.tvCredits ?? [],
    isLoading,
    isError,
  };
};

export const usePersonDetails = (personId: number) => {
  //~~ USEQUERY TITLE Movie Search Value Hook
  const { data, isLoading, ...rest } = useQuery({
    queryKey: ["personDetailsSearch", personId],
    queryFn: async () => {
      if (!personId) return {};
      return getPersonDetails(personId);
    },
  });

  return { data, isLoading, ...rest };
};

// const tagMovies = (movies) => {
//   const currMovieIds = useMovieStore.getState().movies.map((el) => el.id);
//   let taggedMovies = [];
//   for (const movie of movies) {
//     if (currMovieIds.includes(movie.id)) {
//       taggedMovies.push({ ...movie, existsInSaved: true });
//     } else {
//       taggedMovies.push({ ...movie, existsInSaved: false });
//     }
//   }
//   return taggedMovies;
// };
