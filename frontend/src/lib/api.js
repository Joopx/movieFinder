import api from "./axios";

// ================================
// USERS API
// ================================

export const syncUser = async (userData) => {
    const { data } = await api.post("/users/sync", userData);
    return data;
};

export const getCurrentUser = async () => {
    const { data } = await api.get("/users/user");
    return data;
};


// ================================
// PARTIES API
// ================================

export const createParty = async () => {
    const { data } = await api.post("/parties/create");
    return data;
};

export const getParty = async (partyId) => {
    const { data } = await api.get(`/parties/${partyId}`);
    return data;
};

export const getPartyByCode = async (code) => {
    const { data } = await api.get(`/parties/code/${code}`);
    return data;
};

export const deleteParty = async (partyId) => {
    const { data } = await api.delete(`/parties/${partyId}`);
    return data;
};


// ================================
// PARTY MEMBERS API
// ================================

export const joinParty = async ({ partyId, guestId, displayName }) => {
    const { data } = await api.post(
        `/party-members/${partyId}/join`,
        {
            guestId,
            displayName,
        }
    );

    return data;
};

export const getPartyMembers = async (partyId) => {
    const { data } = await api.get(
        `/party-members/${partyId}/members`
    );

    return data;
};

export const leaveParty = async ({ partyId, guestId }) => {
    const { data } = await api.delete(
        `/party-members/${partyId}/leave`,
        {
            data: {
                guestId,
            },
        }
    );

    return data;
};

export const removePartyMember = async ({
    partyId,
    memberId,
}) => {
    const { data } = await api.delete(
        `/party-members/${partyId}/members/${memberId}`
    );

    return data;
};


// ================================
// MOVIES API
// ================================

export const searchMovies = async ({ query, page = 1 }) => {
    const { data } = await api.get("/movies/search", {
        params: {
            query,
            page,
        },
    });

    return data;
};

export const getMovieDetails = async (movieId) => {
    const { data } = await api.get(`/movies/${movieId}`);
    return data;
};


// ================================
// PARTY MOVIES API
// ================================

export const addMovieToParty = async ({
    partyId,
    movieData,
}) => {
    const { data } = await api.post(
        `/party-movies/${partyId}/movies`,
        movieData
    );

    return data;
};

export const getPartyMovies = async (partyId) => {
    const { data } = await api.get(
        `/party-movies/${partyId}/movies`
    );

    return data;
};

export const removeMovieFromParty = async ({
    partyId,
    partyMovieId,
}) => {
    const { data } = await api.delete(
        `/party-movies/${partyId}/movies/${partyMovieId}`
    );

    return data;
};


// ================================
// VOTES API
// ================================

export const castVote = async ({
    partyId,
    partyMovieId,
}) => {
    const { data } = await api.post(
        `/votes/${partyId}/movies/${partyMovieId}/vote`
    );

    return data;
};

export const getMyVote = async ({
    partyId,
    partyMovieId,
}) => {
    const { data } = await api.get(
        `/votes/${partyId}/movies/${partyMovieId}/vote`
    );

    return data;
};

export const getVotesForParty = async (partyId) => {
    const { data } = await api.get(
        `/votes/${partyId}/votes`
    );

    return data;
};
