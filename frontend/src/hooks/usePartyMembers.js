
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getPartyMembers,
  joinParty,
  leaveParty,
  removePartyMember,
} from "../lib/api";

// Get all members of a party
export const usePartyMembers = (partyId) => {
  return useQuery({
    queryKey: ["partyMembers", partyId],
    queryFn: () => getPartyMembers(partyId),
    enabled: !!partyId,
  });
};

// Join a party
export const useJoinParty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ partyId, memberData }) =>
      joinParty(partyId, memberData),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["partyMembers", variables.partyId],
      });

      queryClient.invalidateQueries({
        queryKey: ["party", variables.partyId],
      });
    },
  });
};

// Leave a party
export const useLeaveParty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ partyId, memberData }) =>
      leaveParty(partyId, memberData),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["partyMembers", variables.partyId],
      });

      queryClient.invalidateQueries({
        queryKey: ["party", variables.partyId],
      });
    },
  });
};

// Remove a member (host action)
export const useRemovePartyMember = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removePartyMember,

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["partyMembers", variables.partyId],
      });
    },
  });
};
