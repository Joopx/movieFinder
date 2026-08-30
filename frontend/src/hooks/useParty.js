import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getParty,
  getPartyByCode,
  createParty,
  updatePartyByStatus,
  deleteParty,
} from "../lib/api.js";

//get party by id
export const useParty = (partyId) => {
  return useQuery({
    queryKey: ["party", partyId],
    queryFn: () => getParty(partyId),
    enabled: !!partyId,
  });
};

//get party by code
export const usePartyByCode = (code) => {
  return useQuery({
    queryKey: ["party", "code", code],
    queryFn: () => getPartyByCode(code),
    enabled: !!code,
  });
};

//create party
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

//update party status
export const useUpdatePartyStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ partyId, status }) => updatePartyByStatus(partyId, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["party", variables.partyId],
      });
    },
  });
};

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
