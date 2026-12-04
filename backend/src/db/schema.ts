import {
  pgTable,
  serial,
  integer,
  varchar,
  text,
  timestamp,
  uuid,
  jsonb,
  unique,
} from "drizzle-orm/pg-core";

import { defineRelations } from "drizzle-orm";

// =========================
// USERS
// =========================

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),
});

// =========================
// PARTIES
// =========================
export const parties = pgTable("parties", {
  id: serial("id").primaryKey(),

  hostUserId: text("host_user_id")
    .notNull()
    .references(() => users.id, {
      onDelete: "cascade",
    }),

  code: varchar("code", {
    length: 20,
  })
    .notNull()
    .unique(),

  status: varchar("status", {
    length: 20,
  }).notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  lastActivityAt: timestamp("last_activity_at", {
    withTimezone: true,
  }).defaultNow(),
});

// =========================
// PARTY MOVIES
// =========================

export const partyMovies = pgTable(
  "party_movies",
  {
    id: serial("id").primaryKey(),

    partyId: integer("party_id")
      .notNull()
      .references(() => parties.id, {
        onDelete: "cascade",
      }),

    movieName: text("movie_name").notNull(),

    movieGenre: jsonb("movie_genre"),

    movieDescription: text("movie_description"),

    movieImage: text("movie_image"),

    tmdbId: integer("tmdb_id").notNull(),
  },
  (table) => [unique("party_movie_unique").on(table.partyId, table.tmdbId)],
);

// =========================
// PARTY MEMBERS
// =========================

export const partyMembers = pgTable("party_members", {
  id: serial("id").primaryKey(),

  partyId: integer("party_id")
    .notNull()
    .references(() => parties.id, {
      onDelete: "cascade",
    }),

  guestId: uuid("guest_id"),

  userId: text("user_id").references(() => users.id, {
    onDelete: "cascade",
  }),

  displayName: varchar("display_name", {
    length: 100,
  }).notNull(),

  joinedAt: timestamp("joined_at", {
    withTimezone: true,
  }).defaultNow(),
});

// =========================
// VOTES
// =========================

export const votes = pgTable(
  "votes",
  {
    id: serial("id").primaryKey(),

    partyId: integer("party_id")
      .notNull()
      .references(() => parties.id, {
        onDelete: "cascade",
      }),

    partyMemberId: integer("party_member_id")
      .notNull()
      .references(() => partyMembers.id, {
        onDelete: "cascade",
      }),

    partyMovieId: integer("party_movie_id")
      .notNull()
      .references(() => partyMovies.id, {
        onDelete: "cascade",
      }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow(),
  },

  (table) => [
    // One vote per party member
    unique("unique_party_member_movie_vote").on(
      table.partyMemberId,
      table.partyMovieId,
    ),
  ],
);

// ======================================================
// RELATIONS
// ======================================================

export const relations = defineRelations(
  { users, parties, partyMovies, partyMembers, votes },
  (r) => ({
    users: {
      parties: r.many.parties(),
      partyMembers: r.many.partyMembers(),
    },

    parties: {
      host: r.one.users({
        from: r.parties.hostUserId,
        to: r.users.id,
      }),
      movies: r.many.partyMovies(),
      members: r.many.partyMembers(),
      votes: r.many.votes(),
    },

    partyMovies: {
      party: r.one.parties({
        from: r.partyMovies.partyId,
        to: r.parties.id,
      }),
      votes: r.many.votes(),
    },

    partyMembers: {
      party: r.one.parties({
        from: r.partyMembers.partyId,
        to: r.parties.id,
      }),
      user: r.one.users({
        from: r.partyMembers.userId,
        to: r.users.id,
      }),
      votes: r.many.votes(),
    },

    votes: {
      party: r.one.parties({
        from: r.votes.partyId,
        to: r.parties.id,
      }),
      partyMember: r.one.partyMembers({
        from: r.votes.partyMemberId,
        to: r.partyMembers.id,
      }),
      movie: r.one.partyMovies({
        from: r.votes.partyMovieId,
        to: r.partyMovies.id,
      }),
    },
  }),
);

// Insert types
export type NewUser = typeof users.$inferInsert;
export type NewParty = typeof parties.$inferInsert;
export type NewPartyMember = typeof partyMembers.$inferInsert;
export type NewPartyMovie = typeof partyMovies.$inferInsert;
export type NewVote = typeof votes.$inferInsert;

// Select types
export type User = typeof users.$inferSelect;
export type Party = typeof parties.$inferSelect;
export type PartyMember = typeof partyMembers.$inferSelect;
export type PartyMovie = typeof partyMovies.$inferSelect;
export type Vote = typeof votes.$inferSelect;
