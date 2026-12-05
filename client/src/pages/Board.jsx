import { Link, useParams } from "react-router-dom";

export default function Board() {
  const { boardId } = useParams();

  return (
    <div className="page">
      <Link to="/boards">&larr; Back to boards</Link>
      <h2>Board</h2>
      <p className="muted">Board id: {boardId}</p>
      <p>The task board comes in Round 3.</p>
    </div>
  );
}