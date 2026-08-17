import {Router} from "express";

import {
    searchMovies,
    getMovieDetails,
} from "../controllers/movieController"

const router = Router();

router.get("/search",searchMovies);
router.get("/:movieId", getMovieDetails);

export default router;