import {Router} from "express";
import {
    castVote,
    getMyVote,
    getVotesForParty
} from "../controllers/voteController"

const router = Router();

router.post("/:partyId/movies/:partyMovieId/vote",castVote);

router.get("/:partyId/movies/:partyMovieId/vote",getMyVote);

router.get("/:partyId/votes",getVotesForParty);

export default router;