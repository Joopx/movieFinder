import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useAuth, useClerk } from "@clerk/react";
import { useParty } from "../hooks/useParty";
import { usePartyMembers } from "../hooks/usePartyMembers";
import {
  useSearchMovies,
  usePartyMovies,
  useAddMovieToParty,
} from "../hooks/usePartyMovies";

import {
  CircleUser,
  Copy,
  Check,
  Search,
  Users,
  Film,
  Plus,
  ThumbsUp,
  Trash2,
  LogOut,
} from "lucide-react";

function PartyPage() {
  const navigate = useNavigate();

  const { isSignedIn, userId } = useAuth();
  const { signOut } = useClerk();

  const isGuest = localStorage.getItem("guestMode") === "true";

  const guestId = isGuest ? localStorage.getItem("guestId") : null;

  const [activeTab, setActiveTab] = useState("voting");
  const [search, setSearch] = useState("");
  const {
    data: searchResults = [],
    isLoading: searchLoading,
    isError: searchError,
  } = useSearchMovies(search);

  const [copied, setCopied] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const location = useLocation();
  const party = location.state?.party;
  const partyId = party?.id;

  const {
    data: members = [],
    isLoading: membersLoading,
    isError: membersError,
  } = usePartyMembers(partyId);

  const { data: partyData, isLoading, isError } = useParty(partyId, guestId);

  const partyCode = partyData?.code || party?.code || "";
  // Get movies already added to this party
  const {
    data: partyMovies = [],
    isLoading: partyMoviesLoading,
    isError: partyMoviesError,
  } = usePartyMovies(partyId);

  // Add movie mutation
  const addMovieMutation = useAddMovieToParty(partyId);

  // Check whether current user is the host
  const isHost = isSignedIn && partyData?.hostUserId === userId;
  //here

  function addMovie(movie) {
    // Prevent duplicate movies
    const alreadyAdded = partyMovies.some((item) => item.tmdbId === movie.id);

    if (alreadyAdded) return;

    const movieData = {
      tmdbId: movie.id,
      movieName: movie.title,
      movieGenre: movie.genre_ids ?? [],
      movieDescription: movie.overview ?? null,
      movieImage: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : null,

      // Include guest ID for guest users
      ...(guestId ? { guestId } : {}),
    };

    addMovieMutation.mutate(movieData, {
      onSuccess: () => {
        setSearch("");
        setActiveTab("voting");
      },
    });
  }

  // function removeMovie(movieId) {
  //   setMovies((current) => current.filter((movie) => movie.id !== movieId));

  //   setVotedMovies((current) => current.filter((id) => id !== movieId));
  // }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(partyCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      window.prompt("Copy this party code:", partyCode);
    }
  }

  // Sign out registered users
  async function handleSignOut() {
    try {
      await signOut();

      localStorage.removeItem("guestMode");
      localStorage.removeItem("guestId");

      navigate("/");
    } catch (error) {
      console.error("Failed to sign out:", error);
    }
  }

  const tabs = [
    { id: "voting", label: "Voting List", icon: ThumbsUp },
    { id: "find", label: "Find Movies", icon: Search },
    { id: "members", label: "Members", icon: Users },
  ];

  if (!partyId) {
    return <p className="text-white">Party information not found.</p>;
  }

  if (isLoading) {
    return <p className="text-white">Loading Party...</p>;
  }
  if (isError) {
    return <p className="text-red-400">Failed to load party.</p>;
  }

  return (
    <main className="min-h-screen text text-white">
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-bold tracking-tight sm:text-4xl">
              MoviePicker
            </h1>
          </div>

          {/* User menu */}
          <div className="relative">
            <button
              type="button"
              aria-label="User profile"
              aria-expanded={showUserMenu}
              onClick={() => setShowUserMenu((current) => !current)}
              className="rounded-full border border-white/10 p-2 text-gray-300 transition hover:bg-white/10"
            >
              <CircleUser size={30} />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-xl border border-white/10 bg-[#151520] shadow-xl">
                {!isGuest && isSignedIn && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                  >
                    <LogOut size={18} />
                    Sign Out
                  </button>
                )}

                {isGuest && (
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem("guestMode");
                      localStorage.removeItem("guestId");
                      navigate("/");
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                  >
                    <LogOut size={18} />
                    Exit Guest Session
                  </button>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Party details */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-[#2f2f69] p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="mt-3 flex items-center gap-2 text-4xs text-gray-400">
                <span className="h-2 w-2 rounded-full bg-green-400" />
                Party active
                <span className="text-gray-600">•</span>
                <Users size={16} />
                {members.length} members
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#595980] p-4">
              <p className="text-2xs text-gray-300">PARTY CODE</p>

              <div className="mt-2 flex items-center justify-between gap-4">
                <span className="font-mono text-xl font-bold tracking-widest text-fuchsia-300">
                  {partyCode}
                </span>

                <button
                  type="button"
                  onClick={copyCode}
                  className="flex items-center gap-1 rounded-lg bg-white/10 px-3 py-2 text-sm transition hover:bg-white/20"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Navigation tabs */}
        <nav
          aria-label="Party sections"
          className="mt-7 flex gap-2 overflow-x-auto border-b border-white/10 pb-3"
        >
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-2 py-3 text-4sm font-semibold transition ${
                activeTab === id
                  ? "bg-fuchsia-600 text-white"
                  : "text-gray-600 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>

        {/* Voting List */}
       {/* Voting List */}
{activeTab === "voting" && (
  <section className="mt-7">
    <div className="mb-5 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-2xl font-bold sm:text-2xl">
          Vote for a movie
        </h2>
      </div>

      <button
        type="button"
        onClick={() => setActiveTab("find")}
        className="flex shrink-0 items-center gap-2 rounded-xl bg-fuchsia-600 px-3 py-3 text-sm font-semibold transition hover:bg-fuchsia-500 sm:px-4"
      >
        <Plus size={18} />
        Add movie
      </button>
    </div>

    {partyMoviesLoading ? (
      <p className="py-10 text-center text-gray-400">
        Loading party movies...
      </p>
    ) : partyMoviesError ? (
      <p className="py-10 text-center text-red-400">
        Failed to load party movies.
      </p>
    ) : partyMovies.length === 0 ? (
      <div className="rounded-2xl border border-dashed border-white/15 py-16 text-center">
        <Film className="mx-auto text-gray-500" size={40} />

        <h3 className="mt-4 text-lg font-semibold">
          No movies yet
        </h3>

        <p className="mt-2 text-sm text-gray-600">
          Find a movie and add it to your voting list.
        </p>

        <button
          type="button"
          onClick={() => setActiveTab("find")}
          className="mt-5 rounded-xl bg-fuchsia-600 px-5 py-3 font-semibold"
        >
          Find movies
        </button>
      </div>
    ) : (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {partyMovies.map((movie) => (
          <article
            key={movie.id}
            className="overflow-hidden rounded-2xl border border-white/10 bg-[#151520]"
          >
            <div className="flex gap-4 p-4">
              <img
                src={movie.movieImage || "/no-poster.png"}
                alt={`${movie.movieName} poster`}
                className="h-36 w-24 shrink-0 rounded-lg bg-gray-800 object-cover"
                loading="lazy"
              />

              <div className="flex min-w-0 flex-1 flex-col">
                <h3 className="line-clamp-2 font-bold">
                  {movie.movieName}
                </h3>

                <p className="mt-2 line-clamp-3 text-sm text-gray-400">
                  {movie.movieDescription || "No description available."}
                </p>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  {/* Voting will be connected to backend later */}
                  <button
                    type="button"
                    disabled
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold text-gray-400"
                  >
                    <ThumbsUp size={16} />
                    Vote
                  </button>

                  {/* Host-only remove button */}
                  {isHost && (
                    <button
                      type="button"
                      disabled
                      aria-label={`Remove ${movie.movieName}`}
                      className="rounded-lg p-2 text-gray-500"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    )}
  </section>
)}

        {/* Find Movies */}
        {activeTab === "find" && (
          <section className="mt-7">
            <h2 className="text-xl font-bold sm:text-2xl">
              Find your next movie
            </h2>

            <p className="mt-2 text-2xs  text-fuchsia-800">
              Search for a movie and add it to the voting list.
            </p>

            <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/10 bg-[#151520] px-4 py-3 focus-within:border-fuchsia-500">
              <Search className="shrink-0 text-gray-400" size={21} />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search movies..."
                aria-label="Search movies"
                className="w-full bg-transparent text-white outline-none placeholder:text-gray-500"
              />
            </div>
            {/* Add movie error */}
            {addMovieMutation.isError && (
              <p className="mt-4 text-sm text-red-400">
                {addMovieMutation.error?.response?.data?.error ||
                  "Failed to add movie. Please try again."}
              </p>
            )}

            {/* Search results */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {/* Loading */}
              {searchLoading && (
                <p className="col-span-full py-10 text-center text-lg text-shadow-xs text-fuchsia-700">
                  Searching movies...
                </p>
              )}

              {/* Error */}
              {searchError && (
                <p className="col-span-full py-10 text-center text-red-400">
                  Failed to search movies. Please try again.
                </p>
              )}

              {/* Search results */}
              {!searchLoading &&
                !searchError &&
                search.trim().length >= 2 &&
                searchResults?.map((movie) => (
                  <article
                    key={movie.id}
                    className="overflow-hidden rounded-xl border border-white/10 bg-[#151520]"
                  >
                    <img
                      src={
                        movie.poster_path
                          ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                          : "/no-poster.png"
                      }
                      alt={`${movie.title} poster`}
                      className="aspect-2/3 w-full bg-gray-800 object-cover"
                      loading="lazy"
                    />

                    <div className="p-3 sm:p-4">
                      <h3 className="line-clamp-2 text-sm font-bold sm:text-base">
                        {movie.title}
                      </h3>

                      <p className="mt-1 text-xs text-gray-400">
                        {movie.release_date?.slice(0, 4) || "Year unknown"}
                      </p>

                      <button
                        type="button"
                        onClick={() => addMovie(movie)}
                        disabled={
                          addMovieMutation.isPending ||
                          partyMovies.some((item) => item.tmdbId === movie.id)
                        }
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-fuchsia-600 px-2 py-2.5 text-sm font-semibold transition hover:bg-fuchsia-500 disabled:cursor-not-allowed disabled:bg-gray-600"
                      >
                        {partyMovies.some(
                          (item) => item.tmdbId === movie.id,
                        ) ? (
                          <>
                            <Check size={17} />
                            Added
                          </>
                        ) : addMovieMutation.isPending ? (
                          "Adding..."
                        ) : (
                          <>
                            <Plus size={17} />
                            Add
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                ))}

              {/* Initial message */}
              {!searchLoading && !searchError && search.trim().length < 2 && (
                <div className="col-span-full rounded-xl border border-dashed border-white/15 py-12 text-center">
                  <Film className="mx-auto text-gray-500" size={36} />
                  <p className="mt-3 font-semibold">Search for movies</p>
                  <p className="mt-1 text-shadow-lg font-mono text-gray-700">
                    Enter at least 2 characters to find movies.
                  </p>
                </div>
              )}

              {/* No results */}
              {!searchLoading &&
                !searchError &&
                search.trim().length >= 2 &&
                searchResults?.length === 0 && (
                  <div className="col-span-full rounded-xl border border-dashed border-white/15 py-12 text-center">
                    <Film className="mx-auto text-gray-500" size={36} />
                    <p className="mt-3 font-semibold">No movies found</p>
                    <p className="mt-1 text-sm text-gray-400">
                      Try searching for another movie.
                    </p>
                  </div>
                )}
            </div>
          </section>
        )}

        {/* Members */}
        {activeTab === "members" && (
          <section className="mt-7">
            <h2 className="text-xl font-bold sm:text-2xl">Party members</h2>

            <p className="mt-2 text-shadow-xs text-gray-600">
              Everyone watching and voting together.
            </p>

            <div className="mt-5 space-y-3">
              {membersLoading && (
                <p className="text-gray-400">Loading members...</p>
              )}

              {membersError && (
                <p className="text-red-400">Failed to load party members.</p>
              )}

              {!membersLoading && !membersError && members.length === 0 && (
                <p className="text-gray-400">No members have joined yet.</p>
              )}

              {!membersLoading &&
                !membersError &&
                members.map((member) => {
                  const isHost = member.userId === partyData?.hostUserId;

                  return (
                    <div
                      key={member.id}
                      className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#151520] p-4"
                    >
                      <div className="rounded-full bg-fuchsia-600/15 p-2.5 text-fuchsia-300">
                        <CircleUser size={24} />
                      </div>

                      <div className="flex-1">
                        <p className="font-semibold text-white">
                          {member.displayName}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {isHost ? "Host" : "Member"}
                        </p>
                      </div>

                      {isHost && (
                        <span className="rounded-full bg-fuchsia-600/15 px-3 py-1 text-xs font-semibold text-fuchsia-300">
                          Host
                        </span>
                      )}
                    </div>
                  );
                })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default PartyPage;

// import CircleUser from  "../assets/circle-user.svg"

// function PartyPage(){

//     return(<>
//     <div className="partyPage">
//         <div className="partyHeader flex justify-between items-center">
//             <h1 className="text-white text-4xl font-bold ">MoviePicker</h1>
//             <img className="user-logo flex align-end " src={CircleUser} alt="" />
//         </div>
//     </div>
//     </>)

// }

// export default PartyPage;
