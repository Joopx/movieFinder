import { Router } from "express";
import { getCurrentUser, syncUser } from "../controllers/userController"



const router = Router();


// /api/user/sync - POST =>sync clerk user to the db(PROTECTED)

router.post("/sync",syncUser);


router.get("/user",getCurrentUser);

export default router;