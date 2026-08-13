import type { Request, Response } from "express";
import { getAuth } from "@clerk/express";
import * as queries from "../db/queries";

const generatePartyCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

// CREATE PARTY
export const createParty = async (req: Request, res: Response) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    let code: string;
    let existingParty;

    do {
      code = generatePartyCode();
      existingParty = await queries.getPartyByCode(code);
    } while (existingParty);

    const party = await queries.createParty({
      hostUserId: userId,
      code,
      status: "waiting",
    });

    return res.status(201).json(party);
  } catch (err) {
    console.error("Error creating party:", err);

    return res.status(500).json({
      error: "Failed to create party",
    });
  }
};

// GET PARTY BY ID
export const getParty = async (req: Request, res: Response) => {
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
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const code = Array.isArray(req.params.code)
      ? req.params.code[0]
      : req.params.code;

    if (!code) {
      return res.status(400).json({
        error: "Party code is required",
      });
    }

    const party = await queries.getPartyByCode(code);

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
