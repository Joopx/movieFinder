import { Request, Response } from "express";
import {
  searchMovies as searchMovieService,
  getMovieDetails as getMovieDetailsService,
} from "../services/movieService";
import { error } from "node:console";

export const searchMovies = async (req: Request, res: Response) => {
  try {
    const query = req.query.query as string;

    if (!query || query.trim().length === 0) {
      return res.status(400).json({
        error: "Movie search query is required",
      });
    }

    const movies = await searchMovieService(query.trim());

    return res.status(200).json({
      movies,
    });
  } catch (err) {
    console.error("Error searching movies:", err);

    res.status(500).json({
      error: "Failed to search movies",
    });
  }
};

export const getMovieDetails = async (req: Request, res: Response) => {
  try {
    const movieId = Number(req.params.movieId);

    if (Number.isNaN(movieId)) {
      return res.status(404).json({
        error: "Invalid movie ID",
      });
    }

    const movie = await getMovieDetailsService(movieId);

    if (!movie) {
      return res.status(500).json({
        error: "Movie not found",
      });
    }

    return res.status(200).json({
      movie,
    });
  } catch (error) {
    console.error("Error getting movie details:", error);

    res.status(500).json({
      error: "Failed to get movie details",
    });
  }
};
