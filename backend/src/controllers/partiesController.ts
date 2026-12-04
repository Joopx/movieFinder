import type { Request, Response } from "express";
import { getAuth } from "@clerk/express";
import { eq } from "drizzle-orm";
import * as queries from "../db/queries";
import { db } from "../db";
import { parties,partyMembers,users } from "../db/schema";
import { generatePartyCode } from "../utils/generatePartyCode";

// CREATE PARTY

export const createParty = async (req: Request, res: Response) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    // Get the registered user's details
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId));

    if (!user) {
      return res.status(404).json({
        error: "User not found. Please sync your account first.",
      });
    }

    const result = await db.transaction(async (tx) => {
      let partyCode: string;
      let existingParty;

      // Generate a unique party code
      do {
        partyCode = generatePartyCode();

        [existingParty] = await tx
          .select()
          .from(parties)
          .where(eq(parties.code, partyCode));
      } while (existingParty);

      // Create the party
      const [newParty] = await tx
        .insert(parties)
        .values({
          code: partyCode,
          hostUserId: userId,
          status: "waiting",
        })
        .returning();

      // Add the host to party members
      const [hostMember] = await tx
        .insert(partyMembers)
        .values({
          partyId: newParty.id,
          userId: userId,
          displayName: user.name || "Host",
        })
        .returning();

      return {
        party: newParty,
        hostMember,
      };
    });

    return res.status(201).json({
      message: "Party created successfully",
      party: result.party,
    });

  } catch (error) {
    console.error("Error creating party:", error);

    return res.status(500).json({
      message: "Failed to create party",
    });
  }
};

// GET PARTY BY ID

export const getParty = async (req: Request, res: Response) => {
  try {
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

    const { userId } = getAuth(req);

    // Check registered user membership
    if (userId) {
      const member = await queries.getPartyMemberByUser(
        partyId,
        userId
      );

      if (!member) {
        return res.status(403).json({
          error: "You are not a member of this party",
        });
      }
    } else {
      // Check guest membership
      const guestId = req.query.guestId as string;

      if (!guestId) {
        return res.status(401).json({
          error: "Unauthorized",
        });
      }

      const member = await queries.getPartyMemberByGuest(
        partyId,
        guestId
      );

      if (!member) {
        return res.status(403).json({
          error: "You are not a member of this party",
        });
      }
    }

    return res.status(200).json(party);

  } catch (err) {
    console.error("Error getting party:", err);

    return res.status(500).json({
      error: "Failed to get party",
    });
  }
};




// GET PARTY BY CODE
export const getPartyByCode = async (req: Request, res: Response) => {
  try {
    const code = Array.isArray(req.params.code)
      ? req.params.code[0]
      : req.params.code;

    if (!code) {
      return res.status(400).json({
        error: "Party code is required",
      });
    }

    const party = await queries.getPartyByCode(code.toUpperCase());

    if (!party) {
      return res.status(404).json({
        error: "Party not found",
      });
    }

    return res.status(200).json(party);
  } catch (err) {
    console.error("Error getting party by code:", err);

    return res.status(500).json({
      error: "Failed to get party",
    });
  }
};


// DELETE PARTY
export const deleteParty = async (req: Request, res: Response) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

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

    if (party.hostUserId !== userId) {
      return res.status(403).json({
        error: "Only the party host can delete the party",
      });
    }

    await queries.deleteParty(partyId);

    return res.status(200).json({
      message: "Party deleted successfully",
    });
  } catch (err) {
    console.error("Error deleting party:", err);

    return res.status(500).json({
      error: "Failed to delete party",
    });
  }
};
