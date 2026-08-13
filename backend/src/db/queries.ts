import { db } from "./index";
import { eq, SQL, and } from "drizzle-orm";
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

//user queries

//for new users type of data is NewUser
export const createUser = async (data: NewUser) => {
  const [user] = await db.insert(users).values(data).returning();
  return user;
};

export const getUserById = async (id: string) => {
  const [user] = await db.select().from(users).where(eq(users.id, id));

  return user;
};

//PARTY QUERIES

export const createParty = async (data: NewParty) => {
  const [party] = await db.insert(parties).values(data).returning();

  return party;
};

export const getPartyById = async (id: number) => {
  const [party] = await db.select().from(parties).where(eq(parties.id, id));

  return party;
};

export const getPartyByCode = async (code: string) => {
    const [party] = await db
        .select()
        .from(parties)
        .where(eq(parties.code, code));

    return party;
};

export const updatePartyStatus = async (
    id: number,
    status: string
) => {
    const [party] = await db
        .update(parties)
        .set({ status })
        .where(eq(parties.id, id))
        .returning();

    return party;
};

export const deleteParty = async (id: number) => {
    const [party] = await db
        .delete(parties)
        .where(eq(parties.id, id))
        .returning();

    return party;
};

//PARTY MEMBER QUERIES

export const addPartyMembers = async (data: NewPartyMember) => {
  const [member] = await db.insert(partyMembers).values(data).returning();

  return member;
};

export const getPartyMemberById = async (partyId: number) => {
  const [member] = await db
    .select()
    .from(partyMembers)
    .where(eq(partyMembers.partyId, partyId));
};

//check whether a user is already a member
export const getPartyMember = async (partyId: number, userId: string) => {
  const [member] = await db
    .select()
    .from(partyMembers)
    .where(
      and(eq(partyMembers.partyId, partyId), eq(partyMembers.userId, userId)),
    );

  return member;
};

//PARTY MOVIE QUERIES

export const addPartyMovies = async (data: NewPartyMovie) => {
  const [movie] = await db.insert(partyMovies).values(data).returning();

  return movie;
};

export const getPartyMovie = async (partyId: number) => {
  return db.select().from(partyMovies).where(eq(partyMovies.partyId, partyId));
};

//VOTE QUERIES

export const createVote = async (data: NewVote) => {
  const [vote] = await db.insert(votes).values(data).returning();

  return vote;
};

export const getUserVote = async (
  partyId: number,
  movieId: number,
  userId: string,
) => {
  const [member] = await db
    .select()
    .from(partyMembers)
    .where(
      and(eq(partyMembers.partyId, partyId), eq(partyMembers.userId, userId)),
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
        eq(votes.partyMovieId, movieId),
      ),
    );

  return vote;
};

export const getPartyByVotes = async (partyId: number) => {
  return db.select().from(votes).where(eq(votes.partyId, partyId));
};
export function upsertUser(arg0: { id: string; email: any; name: any; imageUrl: any; }) {
    throw new Error("Function not implemented.");
}

