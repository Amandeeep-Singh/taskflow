import Task from "../models/Task.js";
import { httpError } from "../utils/httpError.js";

const FIELDS = ["title", "description", "status", "assignee", "dueDate"];

const pick = (obj, keys) =>
  Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));

export const getTasks = async (req, res) => {
  const filter = { board: req.board._id };
  if (req.query.status) filter.status = req.query.status;
  const tasks = await Task.find(filter).populate("assignee", "name email").sort("-createdAt");
  res.json(tasks);
};

export const createTask = async (req, res) => {
  const data = pick(req.body, FIELDS);
  if (data.assignee && !req.board.getRole(data.assignee))
    throw httpError(400, "Assignee must be a member of this board");

  const task = await Task.create({ ...data, board: req.board._id, createdBy: req.user._id });
  res.status(201).json(task);
};

export const updateTask = async (req, res) => {
  const data = pick(req.body, FIELDS);
  if (data.assignee && !req.board.getRole(data.assignee))
    throw httpError(400, "Assignee must be a member of this board");

  const task = await Task.findOneAndUpdate(
    { _id: req.params.taskId, board: req.board._id },
    data,
    { new: true, runValidators: true }
  );
  if (!task) throw httpError(404, "Task not found");
  res.json(task);
};

export const deleteTask = async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.taskId, board: req.board._id });
  if (!task) throw httpError(404, "Task not found");
  res.status(204).send();
};