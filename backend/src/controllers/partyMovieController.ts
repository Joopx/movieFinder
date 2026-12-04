import {Request,Response} from "express";
import * as queries from "../db/queries";
import { getAuth } from "@clerk/express";




export const addMovieParty = async (req: Request, res: Response) => {
  try {
    const { userId } = getAuth(req);
    const guestId = req.body.guestId;

    const partyId = Number(req.params.partyId);

    if (!Number.isInteger(partyId) || partyId <= 0) {
      return res.status(400).json({ error: "Invalid party ID" });
    }

    const party = await queries.getPartyById(partyId);

    if (!party) {
      return res.status(404).json({ error: "Party not found" });
    }

    // Check whether the requester belongs to this party
    const member = userId
      ? await queries.getPartyMemberByUser(partyId, userId)
      : guestId
        ? await queries.getPartyMemberByGuest(partyId, guestId)
        : null;

    if (!member) {
      return res.status(403).json({
        error: "Only party members can add movies",
      });
    }

    const {
      movieName,
      movieGenre,
      movieDescription,
      movieImage,
      tmdbId,
    } = req.body;

    if (
      !movieName?.trim() ||
      !Number.isInteger(Number(tmdbId)) ||
      Number(tmdbId) <= 0
    ) {
      return res.status(400).json({
        error: "Invalid movie details",
      });
    }

    const movie = await queries.addPartyMovie({
      partyId,
      movieName: movieName.trim(),
      movieGenre: movieGenre ?? null,
      movieDescription: movieDescription ?? null,
      movieImage: movieImage ?? null,
      tmdbId: Number(tmdbId),
    });

    return res.status(201).json({
      message: "Movie added to the party",
      movie,
    });

  } catch (error) {
    console.error("Error adding movie to party:", error);

    // PostgreSQL duplicate constraint error
    if ((error as any).code === "23505") {
      return res.status(409).json({
        error: "This movie has already been added to the party",
      });
    }

    return res.status(500).json({
      error: "Failed to add movie to party",
    });
  }
};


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
    }catch(error){
        console.error("Error removing movie from party:",error);

        return res.status(500).json({
            error: "Failed to remove movie from party",
        })
    }
}