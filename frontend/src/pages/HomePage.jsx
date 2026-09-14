import { useAuth } from "@clerk/react";
function HomePage() {
  const { isSignedIn, isLoaded, signOut } = useAuth();
  if (!isLoaded) {
    return <div>Loading...</div>;
  }
  return (
    <div className="homePage">
      {" "}
      <div className="header">
        {" "}
        <h1>MOVIE FINDER</h1>{" "}
        {isSignedIn ? (
          <button className="btn btn-primary btn-sm" onClick={() => signOut()}>
            {" "}
            Sign Out{" "}
          </button>
        ) : (
          <>
            {" "}
            <button className="btn btn-primary btn-sm">
              {" "}
              User Login{" "}
            </button>{" "}
            <button className="btn btn-primary btn-sm">
              {" "}
              Guest Login{" "}
            </button>{" "}
          </>
        )}{" "}
       
      </div>{" "}
    </div>
  );
}
export default HomePage;
