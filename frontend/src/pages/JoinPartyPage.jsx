
import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth, useUser } from "@clerk/react";
import { ArrowLeft, Users, Ticket } from "lucide-react";

import { usePartyByCode } from "../hooks/useParty";
import { useJoinParty } from "../hooks/usePartyMembers";

function JoinPartyPage() {
  const navigate = useNavigate();

  const { isSignedIn } = useAuth();
  const { user } = useUser();

  const isGuest = localStorage.getItem("guestMode") === "true";

  const [partyCode, setPartyCode] = useState("");
  const [displayName, setDisplayName] = useState(
    isGuest ? "" : user?.fullName || user?.firstName || ""
  );
  const [lookupCode, setLookupCode] = useState("");
  const [error, setError] = useState("");

  const joinedRef = useRef(false);

  const partyQuery = usePartyByCode(lookupCode);
  const joinMutation = useJoinParty();

  // Check the entered party code
  function handleSubmit(event) {
    event.preventDefault();

    setError("");

    if (!displayName.trim()) {
      setError("Please enter your display name.");
      return;
    }

    if (!partyCode.trim()) {
      setError("Please enter a party code.");
      return;
    }

    if (!isGuest && !isSignedIn) {
      setError("Please sign in or continue as a guest first.");
      return;
    }

    joinedRef.current = false;
    setLookupCode(partyCode.trim().toUpperCase());
  }

  const party = partyQuery.data?.party ?? partyQuery.data;

  // Join the party after finding it
  useEffect(() => {
    if (
      !lookupCode ||
      !partyQuery.isSuccess ||
      !party ||
      !party.id ||
      joinedRef.current
    ) {
      return;
    }

    const memberData = isGuest
      ? {
          guestId: localStorage.getItem("guestId"),
          displayName: displayName.trim(),
        }
      : {
          displayName: displayName.trim(),
        };

    if (isGuest && !memberData.guestId) {
      return;
    }

    joinedRef.current = true;

    joinMutation.mutate(
      {
        partyId: party.id,
        memberData,
      },
      {
        onSuccess: () => {
          navigate("/user/Party", {
            state: { party },
          });
        },
        onError: (err) => {
          setError(
            err.response?.data?.error ||
              "Unable to join this party. Please try again."
          );
        },
      }
    );
  }, [
    lookupCode,
    partyQuery.isSuccess,
    party,
    isGuest,
    displayName,
    joinMutation,
    navigate,
  ]);

  // Show errors from party-code lookup
const lookupError = partyQuery.isError
  ? partyQuery.error?.response?.data?.error ||
    "Party not found. Please check the party code."
  : "";

const partyNotFound =
  !!lookupCode && partyQuery.isSuccess && !party?.id;

  const guestSessionExpired =
    !!lookupCode &&
    partyQuery.isSuccess &&
    isGuest &&
    !localStorage.getItem("guestId");

  const isLoading = partyQuery.isFetching || joinMutation.isPending;

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">

        <Link
          to="/user"
          className="mb-8 inline-flex items-center gap-2 text-white transition hover:text-fuchsia-300"
        >
          <ArrowLeft size={20} />
          Back
        </Link>

        <section className="rounded-2xl border border-white/10 bg-[#2f2f69] p-6 shadow-xl sm:p-8">

          <div className="mb-6 flex justify-center">
            <div className="rounded-full bg-fuchsia-600/20 p-4 text-fuchsia-300">
              <Users size={36} />
            </div>
          </div>

          <h1 className="text-center text-3xl font-bold text-white">
            Join a Movie Party
          </h1>

          <p className="mt-3 text-center text-white/70">
            Enter the party code shared by your friend.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">

            <div>
              <label className="mb-2 block font-semibold text-white">
                Display Name
              </label>

              <input
                type="text"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Enter your name"
                maxLength={50}
                className="w-full rounded-xl border border-white/10 bg-[#151520] px-4 py-3 text-white outline-none placeholder:text-gray-500 focus:border-fuchsia-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-white">
                Party Code
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#151520] px-4 py-3 focus-within:border-fuchsia-500">
                <Ticket className="shrink-0 text-fuchsia-300" size={21} />

                <input
                  type="text"
                  value={partyCode}
                  onChange={(event) => {
                    setPartyCode(event.target.value.toUpperCase());
                    setError("");
                  }}
                  placeholder="Enter party code"
                  maxLength={20}
                  className="w-full bg-transparent font-mono tracking-widest text-white outline-none placeholder:font-sans placeholder:tracking-normal placeholder:text-gray-500"
                />
              </div>
            </div>

            {(error || lookupError || partyNotFound || guestSessionExpired) && (
  <p className="rounded-lg bg-red-500/10 p-3 text-center text-sm text-red-300">
    {error ||
      lookupError ||
      (guestSessionExpired
        ? "Your guest session has expired. Please return to the home page."
        : "Could not find this party. Please check the code.")}
  </p>
)}
           

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? "Joining Party..." : "Join Party"}
            </button>

          </form>
        </section>
      </div>
    </main>
  );
}

export default JoinPartyPage;
