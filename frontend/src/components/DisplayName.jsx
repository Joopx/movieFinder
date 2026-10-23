import { useState } from "react";

function DisplayName({ onComplete }) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      return;
    }

    setLoading(true);

    try {
      // If you're saving the name to your backend,
      // do that here.

      // Tell UserPage that we're finished
      onComplete(name.trim());
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl p-8 w-full max-w-md">

      <h2 className="text-2xl font-bold text-black text-center">
        Enter your name
      </h2>

      <p className="text-gray-600 text-center mt-2">
        This name will be shown to other players.
      </p>

      <form onSubmit={handleSubmit} className="mt-6">

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your display name"
          className="w-full border border-gray-300 rounded-lg px-4 py-3 text-black"
        />

        <button
          type="submit"
          disabled={loading || !name.trim()}
          className="w-full mt-4 rounded-lg bg-purple-600 px-4 py-3 font-semibold text-white disabled:opacity-50"
        >
          {loading ? "Saving..." : "Continue"}
        </button>

      </form>
    </div>
  );
}

export default DisplayName;