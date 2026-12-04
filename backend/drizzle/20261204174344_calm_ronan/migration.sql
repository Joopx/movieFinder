CREATE TABLE "parties" (
	"id" serial PRIMARY KEY,
	"host_user_id" text NOT NULL,
	"code" varchar(20) NOT NULL UNIQUE,
	"status" varchar(20) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"last_activity_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "party_members" (
	"id" serial PRIMARY KEY,
	"party_id" integer NOT NULL,
	"guest_id" uuid,
	"user_id" text,
	"display_name" varchar(100) NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "party_movies" (
	"id" serial PRIMARY KEY,
	"party_id" integer NOT NULL,
	"movie_name" text NOT NULL,
	"movie_genre" jsonb,
	"movie_description" text,
	"movie_image" text,
	"tmdb_id" integer NOT NULL,
	CONSTRAINT "party_movie_unique" UNIQUE("party_id","tmdb_id")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY,
	"email" text NOT NULL UNIQUE,
	"name" text,
	"image_url" text,
	"created_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "votes" (
	"id" serial PRIMARY KEY,
	"party_id" integer NOT NULL,
	"party_member_id" integer NOT NULL,
	"party_movie_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "unique_party_member_movie_vote" UNIQUE("party_member_id","party_movie_id")
);
--> statement-breakpoint
ALTER TABLE "parties" ADD CONSTRAINT "parties_host_user_id_users_id_fkey" FOREIGN KEY ("host_user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "party_members" ADD CONSTRAINT "party_members_party_id_parties_id_fkey" FOREIGN KEY ("party_id") REFERENCES "parties"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "party_members" ADD CONSTRAINT "party_members_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "party_movies" ADD CONSTRAINT "party_movies_party_id_parties_id_fkey" FOREIGN KEY ("party_id") REFERENCES "parties"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "votes" ADD CONSTRAINT "votes_party_id_parties_id_fkey" FOREIGN KEY ("party_id") REFERENCES "parties"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "votes" ADD CONSTRAINT "votes_party_member_id_party_members_id_fkey" FOREIGN KEY ("party_member_id") REFERENCES "party_members"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "votes" ADD CONSTRAINT "votes_party_movie_id_party_movies_id_fkey" FOREIGN KEY ("party_movie_id") REFERENCES "party_movies"("id") ON DELETE CASCADE;