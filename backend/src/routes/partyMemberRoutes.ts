import { Router } from "express";
import {
    joinParty,
    getPartyMembers,
    leaveParty,
    removePartyMember,
} from "../controllers/partyMemberController";

const router = Router();

// POST /api/party/:partyId/join
router.post("/:partyId/join", joinParty);

// GET /api/party/:partyId/members
router.get("/:partyId/members", getPartyMembers);

// DELETE /api/party/:partyId/leave
router.delete("/:partyId/leave", leaveParty);

// DELETE /api/party/:partyId/members/:memberId
// Only the party host should be allowed to use this
router.delete("/:partyId/members/:memberId", removePartyMember);

export default router;