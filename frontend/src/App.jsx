//import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/react";
import useAuthReq from "./hooks/useAuthReq";
import useUserSync from "./hooks/useUserSync"

function App() {

  const{isClerkLoaded,isSignedIn} = useAuthReq();
  useUserSync()

  if(!isClerkLoaded) return null;
  return (
    <>
    <div className="min-h-screen bg-base-100">
      
    </div>
     
    </>
  );
}

export default App;
