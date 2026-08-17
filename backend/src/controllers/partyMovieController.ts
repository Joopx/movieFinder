import {Request,Response} from "express";
import * as queries from "../db/queries";
import { getAuth } from "@clerk/express";
import { error } from "node:console";


export const addMovieParty = async(req:Request, res:Response) =>{
    try{

        const {userId} = getAuth(req);

        if(!userId){
           return res.status(401).json({
                error: "Unauthorized",
            })
        }

        const partyId = Number(req.params.partyId);

        if(Number.isNaN(partyId)){
            return res.status(400).json({
                error: "Invalid party ID",
            })
        }

        const party = await queries.getPartyById(partyId);

        if(!party){
            return res.status(404).json({
                error: "Party not found"
            })
        }

        const {movieId, movieName,movieGenre, movieDescription,movieImage,tmdbId} = req.body ;
        
        if(!movieId || !tmdbId ){
            return res.status(400).json({
                error: "movieId and tmdbId is required "
            })
        }
        
        if(party.hostUserId !== userId){
            return res.status(403).json({
                error : "Only the host can add movies",
            })
        }

        const movie = await queries.addPartyMovie({
            partyId,
            movieName,
            movieGenre : movieGenre ?? null,
            movieDescription: movieDescription ?? null,
            movieImage : movieImage?? null,
            tmdbId: Number(tmdbId),

            
        })

        return res.status(201).json({
            message: "Movie added to the party",
            movie,
        })


    }catch(error){
        console.error("Error adding movie to party:", error);

        return res.status(500).json({
            error: "Failed to add movie to party",
        })
    }
}

export const getPartyMovies = async(req:Request, res:Response)=>{
    try{
        const partyId = Number(req.params.partyId);
        if(Number.isNaN(partyId)){
            return res.status(400).json({
                error: "Invalid party ID",
            })
        }

        const party = await queries.getPartyById(partyId);

        if(!party){
            return res.status(404).json({
                error: "Party not found"
            })
        }

        const movies = await queries.getPartyMovies(partyId);

        return res.status(200).json({
            movies,
        })
    }catch(error){
        console.error("Error adding movie to party:", error);

        return res.status(500).json({
            error: "Failed to add movie to party",
        })
    }
}

export const removeMovieFromParty = async(req:Request, res:Response) =>{
    try{
        const {userId}= getAuth(req);
        
        if(!userId){
            return res.status(400).json({
                error: "UnAuthorized",
            });
        }

        const partyId = Number(req.params.partyId);
        
        if(Number.isNaN(partyId)){
            return res.status(400).json({
                error: "Invalid party ID",
            })
        }

        const partyMovieId = Number(req.params.partyMovieId);

         if(Number.isNaN(partyId) || Number.isNaN(partyMovieId)){
            return res.status(400).json({
                error: "Invalid party ID or movie ID",
            })
        }
        
          const party = await queries.getPartyById(partyId);

        if(!party){
            return res.status(404).json({
                error: "Party not found"
            })
        }

        if(party.hostUserId !== userId){
            return res.status(403).json({
                error: 'Only the host can remove movies',
            })
        }

        const movie = await queries.removePartyMovie(
            partyMovieId,
            partyId,
        )

        if(!movie){
            return res.status(404).json({
                error: 'Movie not found in this party',
            })
        }

        return res.status(200).json({
            message: "Movie removed from party",
            movie,
        })
    }catch(erro){
        console.error("Error removing movie from party:",error);

        return res.status(500).json({
            error: "Failed to remove movie from party",
        })
    }
}