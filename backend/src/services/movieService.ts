import axios from "axios";
import "dotenv/config";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
console.log(
  "TMDB token loaded:",
  Boolean(process.env.TMDB_ACCESS_TOKEN)
);
const tmdbApi = axios.create({
    baseURL: TMDB_BASE_URL,
    headers:{
        Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`,
        accept: "application/json",
    },
});


export const searchMovies = async (query: string) => {
    const response = await tmdbApi.get("/search/movie",{
        params: {
            query,
            include_adult: false ,
            language: "en-US",
            page: 1,
        },
    });
    return response.data.results;
};

export const getMovieDetails = async (movieId: number) =>{
    const response = await tmdbApi.get(`/movie/${movieId}`,{
        params:{
            language: "en-US",
        },
    })
    return response.data;
}