import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getPartyMovies,
  addMovieToParty,
  removeMovieFromParty,
} from "../lib/api";

export const usePartyMovies = (partyId) => {
  return useQuery({
    queryKey: ["partyMovies", partyId],
    queryFn: () => getPartyMovies(partyId),
    enabled: !!partyId,
  });
};

export const useAddMovie = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ partyId, movie }) => addMovieToParty(partyId, movie),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["partyMovies", variables.partyId],
      });
    },
  });
};

export const useRemoveMovie = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ partyId, movieId }) =>
      removeMovieFromParty(partyId, movieId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["partyMovies", variables.partyId],
      });
    },
  });
};
