import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Boards from "./pages/Boards.jsx";
import Board from "./pages/Board.jsx";

function Protected({ children }) {
  return localStorage.getItem("token") ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/boards"
        element={
          <Protected>
            <Boards />
          </Protected>
        }
      />
      <Route
        path="/boards/:boardId"
        element={
          <Protected>
            <Board />
          </Protected>
        }
      />
      <Route path="*" element={<Navigate to="/boards" replace />} />
    </Routes>
  );
}