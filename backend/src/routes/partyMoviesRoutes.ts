import {Router} from "express" ;
import {
addMovieParty,
getPartyMovies,
removeMovieFromParty,
} from  "../controllers/partyMovieController"

const router = Router();

router.post('/:partyId/movies', addMovieParty);
router.get('/:partyId/movies', getPartyMovies);
router.delete("/:partyId/movies/:partyMovieId",removeMovieFromParty);

export default router;