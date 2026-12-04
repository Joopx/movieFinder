
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getPartyMovies,
  addMovieToParty,
  removeMovieFromParty,
} from "../lib/api";

import { searchMovies } from "../lib/api";

// Get all movies in a party
export const usePartyMovies = (partyId) => {
  return useQuery({
    queryKey: ["partyMovies", partyId],
    queryFn: () => getPartyMovies(partyId),
    enabled: !!partyId,
  });
};

// Add a movie
export const useAddMovie = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ partyId, movie }) =>
      addMovieToParty({ partyId, movie }),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["partyMovies", variables.partyId],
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

//search movie
export const useSearchMovies = (query) => {
  return useQuery({
    queryKey: ["searchMovies", query],
    queryFn: () => searchMovies(query),
    enabled: query.trim().length >= 2,
  });
};
