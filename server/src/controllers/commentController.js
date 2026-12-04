import Task from "../models/Task.js";
import Comment from "../models/Comment.js";
import { httpError } from "../utils/httpError.js";

const findTask = async (req) => {
  const task = await Task.findOne({ _id: req.params.taskId, board: req.board._id });
  if (!task) throw httpError(404, "Task not found");
  return task;
};

export const getComments = async (req, res) => {
  const task = await findTask(req);
  const comments = await Comment.find({ task: task._id })
    .populate("author", "name")
    .sort("createdAt");
  res.json(comments);
};

export const addComment = async (req, res) => {
  const task = await findTask(req);
  const comment = await Comment.create({
    task: task._id,
    author: req.user._id,
    text: req.body.text,
  });
  res.status(201).json(comment);
};