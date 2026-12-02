import { Link, useNavigate } from "react-router";
import { useAuth, useClerk } from "@clerk/react";
import { useCreateParty } from "../hooks/useParty";
import LoadingSpinner from "../components/LoadingSpinner";

function UserPage({ isSynced, isSyncing, syncError }) {
  const { isLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const navigate = useNavigate();
  const createPartyMutation = useCreateParty();

  if (!isLoaded) {
    return <LoadingSpinner />;
  }

  // Check whether the current session is a guest session
  const isGuest = localStorage.getItem("guestMode") === "true";

  const handleCreateParty = () => {
    createPartyMutation.mutate(undefined, {
      onSuccess: (response) => {
        navigate("/party-confirmation", {
          state: { party: response.party },
        });
      },
      onError: (error) => {
        console.error("Failed to create party:", error);
      },
    });
  };

  const handleSignOut = async () => {
    localStorage.removeItem("guestMode");
    localStorage.removeItem("guestId");

    await signOut();

    navigate("/");
  };

  const handleGuestExit = () => {
    localStorage.removeItem("guestMode");
    localStorage.removeItem("guestId");

    navigate("/");
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center">
      {/* Logged-in user's Sign Out button */}
      {!isGuest && isSignedIn && (
        <button
          onClick={handleSignOut}
          className="absolute top-6 right-6 rounded-lg bg-black px-5 py-2 text-sm font-semibold text-white"
        >
          Sign Out
        </button>
      )}

      <div className="flex flex-col items-center">
        <h1 className="text-white text-6xl font-bold">MOVIE PICKER</h1>

        {isGuest && (
          <p className="text-white mt-6 text-center text-sm md:text-lg lg:text-2xl">
            You are continuing as a guest.<br></br>
            (Only users can create and send party invites)
          </p>
        )}

        <div className="flex flex-col items-center gap-5 mt-12">
          {/* Create Party - only authenticated users */}
          {!isGuest && isSignedIn && (
            <>
              <button
                onClick={handleCreateParty}
                disabled={!isSynced || createPartyMutation.isPending}
                className="rounded-lg bg-purple-500 px-8 py-3 text-lg font-semibold text-black disabled:opacity-50"
              >
                {!isSynced
                  ? "Syncing User..."
                  : createPartyMutation.isPending
                    ? "Creating Party..."
                    : "Create Party"}
              </button>

              {isSyncing && (
                <p className="text-white text-sm">Syncing your account...</p>
              )}

              {syncError && (
                <p className="text-red-700 text-sm">
                  Failed to sync your account. Please try again.
                </p>
              )}
            </>
          )}

          {/* Both users and guests can join */}
          <Link to="/user/join-party">
            <button className="rounded-lg bg-green-600 px-10 py-3 text-lg font-semibold text-white">
              Join Party
            </button>
          </Link>

          {/* Guest doesn't have Sign Out */}
          {isGuest && (
            <button
              onClick={handleGuestExit}
              className="rounded-lg bg-fuchsia-700 px-8 py-3 text-lg font-semibold text-white"
            >
              Back to Home
            </button>
          )}

          {createPartyMutation.isError && (
            <p className="text-red-700 text-xl text-center">
              Failed to create party. Please try again.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default UserPage;
