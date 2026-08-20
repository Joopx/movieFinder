import {Request,Response} from "express";
import { getAuth } from "@clerk/express";
import * as queries from "../db/queries";
import { error } from "node:console";
import path from "node:path";
import { create } from "node:domain";
import { gt } from "drizzle-orm";
import { votes } from "../db/schema";

//CAST VOTE
export const castVote = async (req:Request,res:Response)=>{
    try{
        const {userId} = getAuth(req);

        const partyId = Number(req.params.partyId);
        const partyMovieId = Number(req.params.partyMovieId);

        const {guestId} = req.body;

        if(Number.isNaN(partyId) || Number.isNaN(partyMovieId)){
            return res.status(400).json({
                error:"Invalid party ID or movie ID",
            });
        }

        if(!userId || !guestId){
            return res.status(401).json({
                error:"Unauthorized",
            });
        }
        
        const party = await queries.getPartyById(partyId);

        if(!party){
            return res.status(404).json({
                error: 'Party not found',
            })
        }

        //find party member

        let member ;
        
        if(userId){
            member = await queries.getPartyMemberByUser(
                partyId,
                userId,
            );
        }else{
            member = await queries.getPartyMemberByGuest(
                partyId,
                guestId
            );
        }

        if(!member){
            return res.status(401).json({
                error: "You are not a member of this party",
            });
        }

        //check existing vote

        let existingVote;

        if(userId){
            existingVote = await queries.getUserVote(
                partyId,
                partyMovieId,
                userId,
            )
        }else{
            existingVote = await queries.getGuestVote(
                partyId,
                partyMovieId,
                guestId
            );
        }

        if(existingVote){
            return res.status(409).json({
                error: "You have already voted for this movie"
            })
        }

        //create vote

        const vote = await queries.createVote({
            partyId,
            partyMemberId: member.id,
            partyMovieId,
        })

        return res.status(201).json({
            message: "Vote cast successfully",
            vote,
        })
    }catch(error){
        console.error("Error casting vote:",error);

        return res.status(500).json({
            error:"Failed to cast vote",
        })
    }

}

//getMyVOte

export const getMyVote = async(req:Request,res:Response)=>{
    try{
        const {userId} = getAuth(req);

        const partyId = Number(req.params.partyId);
        const partyMovieId = Number(req.params.partyMovieId);

        const {guesId} = req.query;

        if(Number.isNaN(partyId) || Number.isNaN(partyMovieId)){
            return res.status(400).json({
                error: "Invalid party ID or movie ID",
            });

        }
        if(!userId || !guesId){
            return res.status(401).json({
                error:"Unauthorized",
            });
        }

        const party = await queries.getPartyById(partyId);

        if(!party){
            return res.status(404).json({
                error: "Party not found",
            });

        }
        let vote ; 

        if(userId){
            vote = await queries.getUserVote(
                partyId,
                partyMovieId,
                userId
            );
        }else{
            vote = await  queries.getGuestVote(
                partyId,
                partyMovieId,
                guesId as string,
            )
        }

        return res.status(200).json({
            voted: !!vote,
            vote: vote?? null,
        })
    }catch(error){
        console.error("Error getting user vote:",error);

        return res.status(500).json({
            error: "Failed to get vote",
        })
    }
}

//get party votes

export const getVotesForParty = async(req:Request,res:Response)=>{
    try{
        const partyId = Number(req.params.partyId);

        if(Number.isNaN(partyId)){
            return res.status(400).json({
                error: "Invalid party ID",
            });
        }
        const party = await queries.getPartyById(partyId);

        if(!party){
            return res.status(404).json({
                error:"Party not found",
            });
        }
        const votes = await queries.getPartyVotes(partyId);

        return res.status(200).json({
            votes,
        });
    }catch(error){
        console.error("Error gettign party votes:",error);

        return res.status(500).json({
            error:"Failed to get party votes",
        })
    }
}