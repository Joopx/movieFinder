
import { useLocation, useNavigate } from "react-router";

function PartyConfirmationPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const party = location.state?.party;

  // If someone opens this page without creating a party,
  // send them back to the user page.
  if (!party) {
    navigate("/user", { replace: true });
    return null;
  }

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(party.code);
      alert("Party code copied!");
    } catch (error) {
      console.error("Failed to copy party code:", error);
    }
  };

  const handleEnterParty = () => {
    navigate(`/user/Party`, {
      state: { party },
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-6 text-center">

        <h1 className="text-white text-5xl font-bold">
          PARTY CREATED!
        </h1>

        <p className="text-white text-xl">
          Share this code with your friends so they can join.
        </p>

        <div className="bg-white rounded-xl px-10 py-6">
          <p className="text-gray-600 text-lg">
            Your Party Code
          </p>

          <h2 className="text-purple-700 text-4xl font-bold tracking-widest">
            {party.code}
          </h2>

          <button
            onClick={handleCopyCode}
            className="mt-4 rounded-lg bg-purple-500 px-6 py-2 font-semibold text-white"
          >
            Copy Code
          </button>
        </div>

        <button
          onClick={handleEnterParty}
          className="rounded-lg bg-green-600 px-10 py-3 text-lg font-semibold text-white"
        >
          Go to Party
        </button>

      </div>
    </div>
  );
}

export default PartyConfirmationPage;
