import { SignInButton, useAuth, useClerk } from "@clerk/react";
import { useNavigate } from "react-router";
import { useEffect } from "react";



function HomePage() {
    const { isLoaded, isSignedIn } = useAuth();
    const { signOut } = useClerk();
    const navigate = useNavigate();

    useEffect(() => {
        if (isLoaded && isSignedIn) {
            navigate("/display-name");
        }
    }, [isLoaded, isSignedIn, navigate]);

    if (!isLoaded) {
        return <div>Loading...</div>;
    }


    const handleGuestLogin = () =>{

        let guestId = localStorage.getItem("guestId");

        if(!guestId){
            guestId = crypto.randomUUID();
            localStorage.setItem("guestId",guestId);
        }

        //setItem to guestMode basically mark the session as a guest
        localStorage.setItem("guestMode","true");
        
        navigate("/display-name");
        
    }

    const handleSignOut = async () => {
        await signOut();
        navigate("/");
    };

    return (
        <div className="min-h-screen relative flex items-center justify-center">

            {/* Sign Out button */}
            {isSignedIn && (
                <button
                    onClick={handleSignOut}
                    className="absolute top-6 right-6 rounded-lg bg-black px-5 py-2 text-sm font-semibold text-white"
                >
                    Sign Out
                </button>
            )}

            {/* Main content */}
            <div className="flex flex-col items-center gap-10">

                <h1 className="text-white text-6xl font-bold">
                    MOVIE FINDER
                </h1>

                {!isSignedIn && (
                    <div className="flex gap-4">
                        <SignInButton mode="redirect">
                            <button className="rounded-lg bg-purple-500 px-5 py-2 text-lg font-semibold text-black">
                                User Login
                            </button>
                        </SignInButton>

                        <button className="rounded-lg bg-green-600 px-5 py-2 text-lg font-semibold text-white" onClick={handleGuestLogin}>
                            Guest Login
                        </button>

                    </div>
                )}

            </div>
        </div>
    );
}

export default HomePage;