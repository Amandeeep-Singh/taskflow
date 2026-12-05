import { io } from "socket.io-client";

const [token, boardId] = process.argv.slice(2);

const socket = io("http://localhost:5000", { auth: { token } });

socket.on("connect", () => {
  console.log("connected");
  socket.emit("joinBoard", boardId);
});
socket.on("connect_error", (err) => console.log("connection failed:", err.message));
socket.on("task:created", (t) => console.log("NEW TASK:", t.title));
socket.on("task:updated", (t) => console.log("UPDATED:", t.title, "->", t.status));
socket.on("task:deleted", (id) => console.log("DELETED:", id));