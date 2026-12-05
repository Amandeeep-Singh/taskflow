import { useNavigate } from "react-router-dom";

export default function Boards() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="page">
      <header className="topbar">
        <strong>TaskFlow</strong>
        <span>
          {user.name} <button onClick={logout}>Log out</button>
        </span>
      </header>
      <p>You are logged in. Boards come next.</p>
    </div>
  );
}