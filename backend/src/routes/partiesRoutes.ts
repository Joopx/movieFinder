import {Router} from 'express';
import{
createParty,
getParty,
getPartyByCode,
deleteParty,
}
from "../controllers/partiesController"

const router = Router();

//POST /api/party
router.post("/create", createParty);

router.get("/:partyId", getParty);

router.get("/code/:code", getPartyByCode);

router.delete("/:partyId",deleteParty);

export default router ;
