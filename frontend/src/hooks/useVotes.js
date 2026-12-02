
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  voteMovie,
  getMyVote,
  getVotesForParty,
} from "../lib/api";

// Get all votes for a party
export const usePartyVotes = (partyId) => {
  return useQuery({
    queryKey: ["partyVotes", partyId],
    queryFn: () => getVotesForParty(partyId),
    enabled: !!partyId,
  });
};

// Get the current member's vote for a movie
export const useMyVote = (partyId, partyMovieId, guestId) => {
  return useQuery({
    queryKey: ["myVote", partyId, partyMovieId, guestId],
    queryFn: () =>
      getMyVote({ partyId, partyMovieId, guestId }),
    enabled: !!partyId && !!partyMovieId,
  });
};

// Cast a vote
export const useVote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: voteMovie,

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["partyVotes", variables.partyId],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "myVote",
          variables.partyId,
          variables.partyMovieId,
        ],
      });
    },
  });
};
