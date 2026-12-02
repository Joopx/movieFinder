import { useQuery } from "@tanstack/react-query";
import { searchMovies, getMovieDetails } from "../lib/api";

export const useSearchMovies = (query, page = 1) => {
  return useQuery({
    queryKey: ["movies", "search", query, page],
    queryFn: () => searchMovies(query, page),
    enabled: !!query?.trim(),
  });
};

export const useMovieDetails = (movieId) => {
  return useQuery({
    queryKey: ["movie", movieId],
    queryFn: () => getMovieDetails(movieId),
    enabled: !!movieId,
  });
};
    