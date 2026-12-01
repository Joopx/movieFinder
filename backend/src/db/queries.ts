import { db } from "./index";
import { eq, and } from "drizzle-orm";

import {
  users,
  parties,
  partyMembers,
  partyMovies,
  votes,
  type NewUser,
  type NewParty,
  type NewPartyMember,
  type NewPartyMovie,
  type NewVote,
} from "./schema";

// =========================
// USER QUERIES
// =========================

export const createUser = async (data: NewUser) => {
  const [user] = await db
    .insert(users)
    .values(data)
    .returning();

  return user;
};

export const getUserById = async (id: string) => {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, id));

  return user;
};

export const upsertUser = async (data: NewUser) => {
  const [user] = await db
    .insert(users)
    .values(data)
    .onConflictDoUpdate({
      target: users.id,
      set: {
        email: data.email,
        name: data.name,
        imageUrl: data.imageUrl,
      },
    })
    .returning();

  return user;
};

// =========================
// PARTY QUERIES
// =========================

export const createParty = async (data: NewParty) => {
  const [party] = await db
    .insert(parties)
    .values(data)
    .returning();

  return party;
};

export const getPartyById = async (id: number) => {
  const [party] = await db
    .select()
    .from(parties)
    .where(eq(parties.id, id));

  return party;
};

export const getPartyByCode = async (code: string) => {
  const [party] = await db
    .select()
    .from(parties)
    .where(eq(parties.code, code));

  return party;
};

export const deleteParty = async (id: number) => {
  const [party] = await db
    .delete(parties)
    .where(eq(parties.id, id))
    .returning();

  return party;
};

// =========================
// PARTY MEMBER QUERIES
// =========================

export const addPartyMember = async (data: NewPartyMember) => {
  const [member] = await db
    .insert(partyMembers)
    .values(data)
    .returning();

  return member;
};

// Get ALL members of a party
export const getPartyMembers = async (partyId: number) => {
  return db
    .select()
    .from(partyMembers)
    .where(eq(partyMembers.partyId, partyId));
};

// Get ONE member using the database member.id
export const getPartyMemberById = async (memberId: number) => {
  const [member] = await db
    .select()
    .from(partyMembers)
    .where(eq(partyMembers.id, memberId));

  return member;
};

// Find logged-in Clerk user inside a party
export const getPartyMemberByUser = async (
  partyId: number,
  userId: string
) => {
  const [member] = await db
    .select()
    .from(partyMembers)
    .where(
      and(
        eq(partyMembers.partyId, partyId),
        eq(partyMembers.userId, userId)
      )
    );

  return member;
};

// Find guest inside a party
export const getPartyMemberByGuest = async (
  partyId: number,
  guestId: string
) => {
  const [member] = await db
    .select()
    .from(partyMembers)
    .where(
      and(
        eq(partyMembers.partyId, partyId),
        eq(partyMembers.guestId, guestId)
      )
    );

  return member;
};

// General member check for authenticated users
export const getPartyMember = async (
  partyId: number,
  userId: string
) => {
  return getPartyMemberByUser(partyId, userId);
};

// Remove member using database member.id
export const removePartyMember = async (memberId: number) => {
  const [member] = await db
    .delete(partyMembers)
    .where(eq(partyMembers.id, memberId))
    .returning();

  return member;
};

// =========================
// PARTY MOVIE QUERIES
// =========================

export const addPartyMovie = async (data: NewPartyMovie) => {
  const [movie] = await db
    .insert(partyMovies)
    .values(data)
    .returning();

  return movie;
};

export const getPartyMovies = async (partyId: number) => {
  return db
    .select()
    .from(partyMovies)
    .where(eq(partyMovies.partyId, partyId));
};

export const removePartyMovie = async (
  partyMovieId: number,
  partyId: number
) => {
  const [movie] = await db
    .delete(partyMovies)
    .where(
      and(
        eq(partyMovies.id, partyMovieId),
        eq(partyMovies.partyId, partyId)
      )
    )
    .returning();

  return movie;
};


// Get a movie only if it belongs to the specified party
export const getPartyMovieById = async (
  partyMovieId: number,
  partyId: number
) => {
  const [movie] = await db
    .select()
    .from(partyMovies)
    .where(
      and(
        eq(partyMovies.id, partyMovieId),
        eq(partyMovies.partyId, partyId)
      )
    );

  return movie;
};
// =========================
// VOTE QUERIES
// =========================

export const createVote = async (data: NewVote) => {
  const [vote] = await db
    .insert(votes)
    .values(data)
    .returning();

  return vote;
};

export const getUserVote = async (
  partyId: number,
  movieId: number,
  userId: string
) => {
  const member = await getPartyMemberByUser(
    partyId,
    userId
  );

  if (!member) {
    return undefined;
  }

  const [vote] = await db
    .select()
    .from(votes)
    .where(
      and(
        eq(votes.partyId, partyId),
        eq(votes.partyMemberId, member.id),
        eq(votes.partyMovieId, movieId)
      )
    );

  return vote;
};

export const getPartyVotes = async (partyId: number) => {
  return db
    .select()
    .from(votes)
    .where(eq(votes.partyId, partyId));
};

export const getGuestVote = async (
  partyId: number,
  movieId: number,
  guestId: string
) => {
  const member = await getPartyMemberByGuest(
    partyId,
    guestId
  );

  if (!member) {
    return undefined;
  }

  const [vote] = await db
    .select()
    .from(votes)
    .where(
      and(
        eq(votes.partyId, partyId),
        eq(votes.partyMemberId, member.id),
        eq(votes.partyMovieId, movieId)
      )
    );

  return vote;
};

// Get all votes cast by a specific party member
export const getMemberVotes = async (
  partyId: number,
  memberId: number
) => {
  return db
    .select()
    .from(votes)
    .where(
      and(
        eq(votes.partyId, partyId),
        eq(votes.partyMemberId, memberId)
      )
    );
};
// Get a member's existing vote in the entire party
export const getMemberVote = async (
  partyId: number,
  memberId: number
) => {
  const [vote] = await db
    .select()
    .from(votes)
    .where(
      and(
        eq(votes.partyId, partyId),
        eq(votes.partyMemberId, memberId)
      )
    );

  return vote;
};