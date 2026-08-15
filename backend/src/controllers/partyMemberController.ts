import type { Request, Response } from "express";
import { getAuth } from "@clerk/express";
import * as queries from "../db/queries";

// =========================
// JOIN PARTY
// =========================

export const joinParty = async (
  req: Request,
  res: Response
) => {
  try {
    const { userId } = getAuth(req);

    const partyId = Number(req.params.partyId);

    if (Number.isNaN(partyId)) {
      return res.status(400).json({
        error: "Invalid party ID",
      });
    }

    // Check if party exists
    const party = await queries.getPartyById(partyId);

    if (!party) {
      return res.status(404).json({
        error: "Party not found",
      });
    }

    // =========================
    // LOGGED-IN USER
    // =========================

    if (userId) {
      const existingMember =
        await queries.getPartyMemberByUser(
          partyId,
          userId
        );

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

      const member = await queries.addPartyMember({
        partyId,
        userId,
        displayName,
      });

      return res.status(201).json(member);
    }

    // =========================
    // GUEST USER
    // =========================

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

    // Check if guest is already in party
    const existingGuest =
      await queries.getPartyMemberByGuest(
        partyId,
        guestId
      );

    if (existingGuest) {
      return res.status(400).json({
        error: "Guest is already a member of this party",
      });
    }

    const member = await queries.addPartyMember({
      partyId,
      guestId,
      displayName,
    });

    return res.status(201).json(member);

  } catch (err) {
    console.error("Error joining party:", err);

    return res.status(500).json({
      error: "Failed to join party",
    });
  }
};

// =========================
// GET PARTY MEMBERS
// =========================

export const getPartyMembers = async (
  req: Request,
  res: Response
) => {
  try {
    const partyId = Number(req.params.partyId);

    if (Number.isNaN(partyId)) {
      return res.status(400).json({
        error: "Invalid party ID",
      });
    }

    // Check party exists
    const party = await queries.getPartyById(partyId);

    if (!party) {
      return res.status(404).json({
        error: "Party not found",
      });
    }

    // Get all members belonging to this party
    const members =
      await queries.getPartyMembers(partyId);

    return res.status(200).json(members);

  } catch (err) {
    console.error("Error getting party members:", err);

    return res.status(500).json({
      error: "Failed to get party members",
    });
  }
};

// =========================
// LEAVE PARTY
// =========================

export const leaveParty = async (
  req: Request,
  res: Response
) => {
  try {
    const { userId } = getAuth(req);

    const partyId = Number(req.params.partyId);

    if (Number.isNaN(partyId)) {
      return res.status(400).json({
        error: "Invalid party ID",
      });
    }

    // Check party exists
    const party = await queries.getPartyById(partyId);

    if (!party) {
      return res.status(404).json({
        error: "Party not found",
      });
    }

    let member;

    // =========================
    // LOGGED-IN USER
    // =========================

    if (userId) {
      member =
        await queries.getPartyMemberByUser(
          partyId,
          userId
        );
    }

    // =========================
    // GUEST USER
    // =========================

    else {
      const { guestId } = req.body;

      if (!guestId) {
        return res.status(400).json({
          error: "Guest ID is required",
        });
      }

      member =
        await queries.getPartyMemberByGuest(
          partyId,
          guestId
        );
    }

    // User/guest isn't a member
    if (!member) {
      return res.status(404).json({
        error: "You are not a member of this party",
      });
    }

    // member.id comes from the database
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

// =========================
// REMOVE PARTY MEMBER
// HOST ONLY
// =========================

export const removePartyMember = async (
  req: Request,
  res: Response
) => {
  try {
    const { userId } = getAuth(req);

    // Only authenticated Clerk users
    // can remove other members
    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const partyId = Number(req.params.partyId);
    const memberId = Number(req.params.memberId);

    if (
      Number.isNaN(partyId) ||
      Number.isNaN(memberId)
    ) {
      return res.status(400).json({
        error: "Invalid party ID or member ID",
      });
    }

    // Check party exists
    const party = await queries.getPartyById(partyId);

    if (!party) {
      return res.status(404).json({
        error: "Party not found",
      });
    }

    // =========================
    // HOST CHECK
    // =========================

    if (party.hostUserId !== userId) {
      return res.status(403).json({
        error: "Only the party host can remove members",
      });
    }

    // Get member using member.id
    const member =
      await queries.getPartyMemberById(memberId);

    if (!member) {
      return res.status(404).json({
        error: "Member not found",
      });
    }

    // Make sure member belongs to this party
    if (member.partyId !== partyId) {
      return res.status(400).json({
        error: "Member does not belong to this party",
      });
    }

    // Remove member
    await queries.removePartyMember(memberId);

    return res.status(200).json({
      message: "Member removed successfully",
    });

  } catch (err) {
    console.error(
      "Error removing party member:",
      err
    );

    return res.status(500).json({
      error: "Failed to remove party member",
    });
  }
};