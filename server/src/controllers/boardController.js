import Board from "../models/Board.js";
import Task from "../models/Task.js";
import User from "../models/User.js";
import { httpError } from "../utils/httpError.js";

export const createBoard = async (req, res) => {
  const { title, description } = req.body;
  const board = await Board.create({ title, description, owner: req.user._id });
  res.status(201).json(board);
};

export const getBoards = async (req, res) => {
  const boards = await Board.find({
    $or: [{ owner: req.user._id }, { "members.user": req.user._id }],
  }).sort("-createdAt");
  res.json(boards);
};

export const getBoard = async (req, res) => {
  await req.board.populate([
    { path: "owner", select: "name email" },
    { path: "members.user", select: "name email" },
  ]);
  res.json({ ...req.board.toObject(), yourRole: req.role });
};

export const updateBoard = async (req, res) => {
  const { title, description } = req.body;
  if (title !== undefined) req.board.title = title;
  if (description !== undefined) req.board.description = description;
  await req.board.save();
  res.json(req.board);
};

export const deleteBoard = async (req, res) => {
  await Task.deleteMany({ board: req.board._id });
  await req.board.deleteOne();
  res.status(204).send();
};

export const addMember = async (req, res) => {
  const { email, role = "member" } = req.body;
  if (!email) throw httpError(400, "email is required");
  if (!["member", "viewer"].includes(role)) throw httpError(400, "role must be member or viewer");

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) throw httpError(404, "No user with that email");
  if (req.board.getRole(user._id)) throw httpError(400, "User is already on this board");

  req.board.members.push({ user: user._id, role });
  await req.board.save();
  res.status(201).json({ message: `${user.name} added as ${role}` });
};