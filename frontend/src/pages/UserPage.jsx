import { Link, useNavigate } from "react-router";
import { useAuth, useClerk } from "@clerk/react";
import LoadingSpinner from "../components/LoadingSpinner";





function UserPage() {
  const { isLoaded } = useAuth();
  const { signOut } = useClerk();
  const navigate = useNavigate();
  if (!isLoaded) {
    return <LoadingSpinner />;
  }
  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };
  return (
    <div className="min-h-screen relative flex items-center justify-center">
      <button
        onClick={handleSignOut}
        className="absolute top-6 right-6 rounded-lg bg-black px-5 py-2 text-sm font-semibold text-white"
      >
        
        Sign Out
      </button>
      
      <div className="flex flex-col items-center">
        
        <h1 className="text-white text-6xl font-bold"> MOVIE PICKER </h1>{" "}
        
        <div className="flex flex-col gap-5 mt-12">
          
          <Link to="/party/create">
            
            <button className="rounded-lg bg-purple-500 px-8 py-3 text-lg font-semibold text-black">
              
              Create Party
            </button>
          </Link>
          <Link to="/party/join">
        
            <button className="rounded-lg bg-green-600 px-10 py-3 text-lg font-semibold text-white">
              
              Join Party
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
export default UserPage;
