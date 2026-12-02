
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getParty,
  getPartyByCode,
  createParty,
  deleteParty,
} from "../lib/api";

// Get party by ID
export const useParty = (partyId) => {
  return useQuery({
    queryKey: ["party", partyId],
    queryFn: () => getParty(partyId),
    enabled: !!partyId,
  });
};

// Get party by invite code
export const usePartyByCode = (code) => {
  return useQuery({
    queryKey: ["party", "code", code],
    queryFn: () => getPartyByCode(code),
    enabled: !!code,
  });
};

// Create party
export const useCreateParty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createParty,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["party"],
      });
    },
  });
};

// Delete party
export const useDeleteParty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteParty,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["party"],
      });
    },
  });
};
