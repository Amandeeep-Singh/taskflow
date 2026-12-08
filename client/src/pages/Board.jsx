import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api.js";
import { io } from "socket.io-client";

const COLUMNS = [
  { key: "todo", label: "To Do" },
  { key: "in-progress", label: "In Progress" },
  { key: "done", label: "Done" },
];

export default function Board() {
  const { boardId } = useParams();
  const navigate = useNavigate();

  const [board, setBoard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberRole, setMemberRole] = useState("member");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const canEdit = board && board.yourRole !== "viewer";
  const isOwner = board && board.yourRole === "owner";

  const handleError = (err, fallback) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      return navigate("/login");
    }
    setError(err.response?.data?.message || fallback);
  };

  const loadBoard = async () => {
    const { data } = await api.get(`/boards/${boardId}`);
    setBoard(data);
  };

  useEffect(() => {
    const load = async () => {
      try {
        const [b, t] = await Promise.all([
          api.get(`/boards/${boardId}`),
          api.get(`/boards/${boardId}/tasks?limit=50`),
        ]);
        setBoard(b.data);
        setTasks(t.data.tasks);
      } catch (err) {
        handleError(err, "Could not load this board");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [boardId]);

    useEffect(() => {
    const socket = io(import.meta.env.VITE_API_URL, {
      auth: { token: localStorage.getItem("token") },
    });

    // joins on connect, and again after any reconnect
    socket.on("connect", () => socket.emit("joinBoard", boardId));

    socket.on("task:created", (task) => {
      setTasks((prev) =>
        prev.some((t) => t._id === task._id) ? prev : [task, ...prev]
      );
    });

    socket.on("task:updated", (task) => {
      setTasks((prev) =>
        prev.map((t) =>
          t._id === task._id
            ? { ...t, ...task, assignee: t.assignee ?? task.assignee }
            : t
        )
      );
    });

    socket.on("task:deleted", (taskId) => {
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
    });

    return () => socket.disconnect(); // leave the room when you leave the page
  }, [boardId]);

  const addTask = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post(`/boards/${boardId}/tasks`, { title });
      setTasks((prev) =>
        prev.some((t) => t._id === data._id) ? prev : [data, ...prev]
      );
      setTitle("");
    } catch (err) {
      handleError(err, "Could not add task");
    }
  };

  const moveTask = async (task, direction) => {
    const index = COLUMNS.findIndex((c) => c.key === task.status);
    const next = COLUMNS[index + direction];
    if (!next) return;
    setError("");
    try {
      const { data } = await api.patch(`/boards/${boardId}/tasks/${task._id}`, {
        status: next.key,
      });
      // keep the assignee's name, because the update response only has the id
      setTasks((prev) =>
        prev.map((t) => (t._id === task._id ? { ...t, status: data.status } : t))
      );
    } catch (err) {
      handleError(err, "Could not move task");
    }
  };

  const removeTask = async (task) => {
    setError("");
    try {
      await api.delete(`/boards/${boardId}/tasks/${task._id}`);
      setTasks((prev) => prev.filter((t) => t._id !== task._id));
    } catch (err) {
      handleError(err, "Could not delete task");
    }
  };

  const addMember = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const { data } = await api.post(`/boards/${boardId}/members`, {
        email: memberEmail,
        role: memberRole,
      });
      setMessage(data.message);
      setMemberEmail("");
      await loadBoard();
    } catch (err) {
      handleError(err, "Could not add member");
    }
  };

  if (loading) return <div className="page"><p className="muted">Loading...</p></div>;

  if (!board) {
    return (
      <div className="page">
        <Link to="/boards">&larr; Back to boards</Link>
        <p className="error">{error || "Board not found"}</p>
      </div>
    );
  }

  return (
    <div className="page wide">
      <Link to="/boards">&larr; Back to boards</Link>

      <div className="board-head">
        <h2>{board.title}</h2>
        <span className="badge">{board.yourRole}</span>
      </div>

      <p className="muted">
        Members: {board.owner.name} (owner)
        {board.members.map((m) => `, ${m.user.name} (${m.role})`).join("")}
      </p>

      {isOwner && (
        <form className="row" onSubmit={addMember}>
          <input
            type="email"
            placeholder="Add a member by email"
            value={memberEmail}
            onChange={(e) => setMemberEmail(e.target.value)}
          />
          <select value={memberRole} onChange={(e) => setMemberRole(e.target.value)}>
            <option value="member">member</option>
            <option value="viewer">viewer</option>
          </select>
          <button type="submit">Add</button>
        </form>
      )}

      {canEdit ? (
        <form className="row" onSubmit={addTask}>
          <input
            placeholder="New task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button type="submit">Add task</button>
        </form>
      ) : (
        <p className="muted">You have view-only access to this board.</p>
      )}

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <div className="columns">
        {COLUMNS.map((col, colIndex) => {
          const colTasks = tasks.filter((t) => t.status === col.key);
          return (
            <div className="column" key={col.key}>
              <h3>
                {col.label} <span className="count">{colTasks.length}</span>
              </h3>

              {colTasks.map((task) => (
                <div className="task" key={task._id}>
                  <div>{task.title}</div>
                  {task.assignee && <div className="muted">{task.assignee.name}</div>}

                  {canEdit && (
                    <div className="task-actions">
                      <button
                        className="small ghost"
                        disabled={colIndex === 0}
                        onClick={() => moveTask(task, -1)}
                      >
                        &larr;
                      </button>
                      <button
                        className="small ghost"
                        disabled={colIndex === COLUMNS.length - 1}
                        onClick={() => moveTask(task, 1)}
                      >
                        &rarr;
                      </button>
                      <button className="small danger" onClick={() => removeTask(task)}>
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {colTasks.length === 0 && <p className="muted">No tasks</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}