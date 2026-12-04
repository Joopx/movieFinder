import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  searchMovies,
  addMovieToParty,
  getPartyMovies,removeMovieFromParty
} from "../lib/api";

// Search movies from TMDB
export const useSearchMovies = (query) =>
  useQuery({
    queryKey: ["searchMovies", query],
    queryFn: () => searchMovies(query),
    enabled: query.trim().length >= 2,
  });

// Get movies added to a party
export const usePartyMovies = (partyId) =>
  useQuery({
    queryKey: ["partyMovies", partyId],
    queryFn: async () => {
      const data = await getPartyMovies(partyId);
      return data.movies;
    },
    enabled: !!partyId,
  });

// Add a movie to a party
export const useAddMovieToParty = (partyId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (movie) =>
      addMovieToParty({ partyId, movie }),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["partyMovies", partyId],
      });
    },
  });
};
// Remove a movie
export const useRemoveMovie = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ partyId, partyMovieId }) =>
      removeMovieFromParty({ partyId, partyMovieId }),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["partyMovies", variables.partyId],
      });

      queryClient.invalidateQueries({
        queryKey: ["partyVotes", variables.partyId],
      });
    },
  });
};

