
import api from "./axios";

// USER
export const syncUser = async (userData) => {
  const { data } = await api.post("/users/sync", userData);
  return data;
};

export const getCurrentUser = async () => {
  const { data } = await api.get("/users/user");
  return data;
};

// PARTY
export const createParty = async () => {
  const { data } = await api.post("/party/create");
  return data;
};

export const getParty = async (partyId, guestId) => {
  const { data } = await api.get(`/party/${partyId}`, {
    params: guestId ? { guestId } : {},
  });

  return data;
};
export const getPartyByCode = async (code) => {
  const { data } = await api.get(`/party/code/${code}`);
  return data;
};

export const deleteParty = async (partyId) => {
  const { data } = await api.delete(`/party/${partyId}`);
  return data;
};

// PARTY MEMBERS
export const joinParty = async (partyId, memberData) => {
  const { data } = await api.post(
    `/party/${partyId}/join`,
    memberData
  );
  return data;
};

export const getPartyMembers = async (partyId) => {
  const { data } = await api.get(
    `/party/${partyId}/members`
  );
  return data;
};

export const leaveParty = async (partyId, memberData) => {
  const { data } = await api.delete(
    `/party/${partyId}/leave`,
    { data: memberData }
  );
  return data;
};

export const removePartyMember = async ({ partyId, memberId }) => {
  const { data } = await api.delete(
    `/party/${partyId}/members/${memberId}`
  );
  return data;
};

// MOVIES
export const searchMovies = async (query, page = 1) => {
  const { data } = await api.get("/movies/search", {
    params: { query, page },
  });
  return data.movies;
};

export const getMovieDetails = async (movieId) => {
  const { data } = await api.get(`/movies/${movieId}`);
  return data;
};

// PARTY MOVIES
export const addMovieToParty = async ({ partyId, movie }) => {
  const { data } = await api.post(
    `/parties/${partyId}/movies`,
    movie
  );
  return data;
};

export const getPartyMovies = async (partyId) => {
  const { data } = await api.get(
    `/parties/${partyId}/movies`
  );
  return data;
};

export const removeMovieFromParty = async ({
  partyId,
  partyMovieId,
}) => {
  const { data } = await api.delete(
    `/parties/${partyId}/movies/${partyMovieId}`
  );
  return data;
};

// VOTES
export const voteMovie = async ({
  partyId,
  partyMovieId,
  guestId,
}) => {
  const { data } = await api.post(
    `/parties/${partyId}/movies/${partyMovieId}/vote`,
    { guestId }
  );
  return data;
};

export const getMyVote = async ({
  partyId,
  partyMovieId,
  guestId,
}) => {
  const { data } = await api.get(
    `/parties/${partyId}/movies/${partyMovieId}/vote`,
    { params: { guestId } }
  );
  return data;
};

export const getVotesForParty = async (partyId) => {
  const { data } = await api.get(
    `/parties/${partyId}/votes`
  );
  return data;
};

