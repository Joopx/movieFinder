import { useNavigate } from "react-router";
import DisplayName from "../components/DisplayName";

function DisplayNamePage() {
  const navigate = useNavigate();

  const handleComplete = (name) => {
    localStorage.setItem("displayName", name);

    navigate("/user");
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <DisplayName onComplete={handleComplete} />
    </div>
  );
}

export default DisplayNamePage;