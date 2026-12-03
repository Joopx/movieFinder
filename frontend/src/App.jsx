import { Route, Routes } from "react-router";

import useAuthReq from "./hooks/useAuthReq";
import HomePage from "./pages/HomePage";
import UserPage from "./pages/UserPage";
import PartyPage from "./pages/PartyPage";
import PartyConfirmationPage from "./pages/PartyConfirmationPage";
import useUserSync from "./hooks/useUserSync";
import JoinPartyPage from "./pages/JoinPartyPage"; 


function App() {
  const { isClerkLoaded } = useAuthReq();
 const { isSynced, isSyncing, syncError } = useUserSync();

  if (!isClerkLoaded) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-base-100">
      <main className="max-w-5xl mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/user"element={<UserPage isSynced={isSynced} isSyncing={isSyncing} syncError={syncError} />}/>
          <Route path="/party-confirmation" element={<PartyConfirmationPage />}/>
          <Route path="/user/Party" element={<PartyPage />} />
          <Route path="/user/join-party" element={<JoinPartyPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
