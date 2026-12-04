import Board from "../models/Board.js";
import { httpError } from "../utils/httpError.js";

export const ALL = ["owner", "member", "viewer"];
export const WRITE = ["owner", "member"];

export const boardAccess = (...allowed) => async (req, res, next) => {
  const board = await Board.findById(req.params.boardId);
  if (!board) throw httpError(404, "Board not found");

  const role = board.getRole(req.user._id);
  if (!role) throw httpError(403, "You are not a member of this board");
  if (!allowed.includes(role)) throw httpError(403, "You don't have permission for this action");

  req.board = board;
  req.role = role;
  next();
};