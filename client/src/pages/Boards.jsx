import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api.js";

export default function Boards() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [boards, setBoards] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const loadBoards = async () => {
    try {
      const { data } = await api.get("/boards");
      setBoards(data);
    } catch (err) {
      // an expired or invalid token sends you back to login
      if (err.response?.status === 401) return logout();
      setError(err.response?.data?.message || "Could not load boards");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBoards();
  }, []);

  const createBoard = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/boards", { title });
      setBoards([data, ...boards]);
      setTitle("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create board");
    }
  };

  return (
    <div className="page">
      <header className="topbar">
        <strong>TaskFlow</strong>
        <span>
          {user.name} <button onClick={logout}>Log out</button>
        </span>
      </header>

      <h2>Your boards</h2>

      <form className="row" onSubmit={createBoard}>
        <input
          placeholder="New board name"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="submit">Create board</button>
      </form>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && boards.length === 0 && (
        <p className="muted">No boards yet. Create your first one above.</p>
      )}

      <div className="grid">
        {boards.map((b) => (
          <Link key={b._id} to={`/boards/${b._id}`} className="board-card">
            <strong>{b.title}</strong>
            <span className="muted">
              {b.owner === user.id ? "Owner" : "Shared with you"}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}