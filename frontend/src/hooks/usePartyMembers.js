import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getPartyMembers, joinParty, leaveParty } from "../lib/api";

export const usePartyMembers = (partyId) => {
  return useQuery({
    queryKey: ["partyMembers", partyId],
    queryFn: () => getPartyMembers(partyId),
    enabled: !!partyId,
  });
};

export const useJoinParty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ partyId, data }) => joinParty(partyId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["partyMembers", variables.partyId],
      });
    },
  });
};

export const useLeaveParty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ partyId, data }) => leaveParty(partyId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["partyMembers", variables.partyId],
      });
    },
  });
};
