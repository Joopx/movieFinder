import type { Request, Response } from "express";
import * as queries from "../db/queries";
import { getAuth } from "@clerk/express";
import { error } from "node:console";

export const joinParty = async (req: Request, res: Response) => {
  try {
    const { userId } = await getAuth(req);

    const partyId = Number(req.params.partyId);

    if (Number.isNaN(partyId)) {
      return res.status(400).json({
        error: "Invalid party ID",
      });
    }

    const party = await queries.getPartyById(partyId);
    if (!party) {
      return res.status(404).json({
        error: "Party not found",
      });
    }

    //Logged in user
    if (userId) {
      const existingMember = await queries.getPartyMember(partyId, userId);

      if (existingMember) {
        return res.status(400).json({
          error: "User is already a member of this party",
        });
      }

      const { displayName } = req.body;

      if (!displayName) {
        return res.status(400).json({
          error: "Display name is required",
        });
      }

      const member = await queries.addPartyMembers({
        partyId,
        userId,
        displayName,
      });

      return res.status(201).json(member);
    }

    //for guest user
    const { guestId, displayName } = req.body;

    if (!guestId) {
      return res.status(400).json({
        error: "Guest ID is required",
      });
    }

    if (!displayName) {
      return res.status(400).json({
        error: "Display name is required",
      });
    }

    const member = await queries.addPartyMembers({
      partyId,
      guestId,
      displayName,
    });

    return res.status(201).json(member);
  } catch (err) {
    console.error("Error joining Party:", err);

    res.status(500).json({
      error: "Failed to join party ",
    });
  }
};

//get party members 

export const getPartyMembers = async(req:Request, res:Response)=>{
    try{
        const {userId} = getAuth(req);

        const partyId = Number(req.params.partyId);

        if(Number.isNaN(partyId)){
            return res.status(400).json({
                error: "Invalid party ID"
            })

        }

        const party = await queries.getPartyById(partyId);

        if(!party){
            return res.status(404).json({
                error: "Party not found",
            })
        }

        const members = await queries.getPartyMemberById(partyId);

        return res.status(200).json(members);

    }catch(err){
          console.error("Error joining Party:", err);

    res.status(500).json({
      error: "Failed to join party ",
    });
    }
}

//leave 

export const leaveParty = async (req: Request, res: Response) => {
    try {
        const { userId } = getAuth(req);

        const partyId = Number(req.params.partyId);

        if (Number.isNaN(partyId)) {
            return res.status(400).json({
                error: "Invalid party ID",
            });
        }

        let member;

        // Logged-in Clerk user
        if (userId) {
            member = await queries.getPartyMemberByUser(
                partyId,
                userId
            );
        } 
        // Guest user
        else {
            const { guestId } = req.body;

            if (!guestId) {
                return res.status(400).json({
                    error: "Guest ID is required",
                });
            }

            member = await queries.getPartyMemberByGuest(
                partyId,
                guestId
            );
        }

        if (!member) {
            return res.status(404).json({
                error: "You are not a member of this party",
            });
        }

        await queries.removePartyMember(member.id);

        return res.status(200).json({
            message: "Left party successfully",
        });
    } catch (err) {
        console.error("Error leaving party:", err);

        return res.status(500).json({
            error: "Failed to leave party",
        });
    }
};

export const removePartyMember = async (req: Request, res: Response) => {
    try {
        const { userId } = getAuth(req);

        if (!userId) {
            return res.status(401).json({
                error: "Unauthorized",
            });
        }

        const partyId = Number(req.params.partyId);
        const memberId = Number(req.params.memberId);

        if (Number.isNaN(partyId) || Number.isNaN(memberId)) {
            return res.status(400).json({
                error: "Invalid party ID or member ID",
            });
        }

        const party = await queries.getPartyById(partyId);

        if (!party) {
            return res.status(404).json({
                error: "Party not found",
            });
        }

        // Only the party host can remove members
        if (party.hostUserId !== userId) {
            return res.status(403).json({
                error: "Only the party host can remove members",
            });
        }

        const member = await queries.getPartyMemberById(memberId);

        if (!member) {
            return res.status(404).json({
                error: "Member not found",
            });
        }

        // Make sure the member actually belongs to this party
        if (member.partyId !== partyId) {
            return res.status(400).json({
                error: "Member does not belong to this party",
            });
        }

        await queries.removePartyMember(memberId);

        return res.status(200).json({
            message: "Member removed successfully",
        });
    } catch (err) {
        console.error("Error removing party member:", err);

        return res.status(500).json({
            error: "Failed to remove party member",
        });
    }
};