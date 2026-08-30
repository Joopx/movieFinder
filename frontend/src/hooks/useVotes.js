import { useQuery,useMutation,useQueryClient } from "@tanstack/react-query";
import {voteMovie, getVotesForParty} from "../lib/api";

export const useVote =()=>{
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: ({partyId,movieId,vote}) => voteMovie(partyId,movieId,vote),
        onSuccess: (_,variables) =>{
            queryClient.invalidateQueries({
                queryKey: ["partyVote",variables.partyId],
            })
        }
    })
}

export const usePartyVotes =(partyId) =>{
    return useQuery({
        queryKey: ["partyVotes",partyId],
        queryFn: ()=> getVotesForParty(partyId),
        enabled: !!partyId,
    })
}