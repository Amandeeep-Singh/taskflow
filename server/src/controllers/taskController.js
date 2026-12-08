import Task from "../models/Task.js";
import { httpError } from "../utils/httpError.js";

const FIELDS = ["title", "description", "status", "assignee", "dueDate"];

const pick = (obj, keys) =>
  Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getTasks = async (req, res) => {
  const { status, assignee, q } = req.query;
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Number(req.query.limit) || 10, 50);
  const allowedSort = ["createdAt", "-createdAt", "dueDate", "-dueDate"];
  const sort = allowedSort.includes(req.query.sort) ? req.query.sort : "-createdAt";

  const filter = { board: req.board._id };
  if (status) filter.status = status;
  if (assignee) filter.assignee = assignee;
  if (q) filter.title = { $regex: escapeRegex(q), $options: "i" };

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate("assignee", "name email")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Task.countDocuments(filter),
  ]);

  res.json({ page, limit, total, pages: Math.ceil(total / limit), tasks });
};

export const createTask = async (req, res) => {
  const data = pick(req.body, FIELDS);
  if (data.assignee && !req.board.getRole(data.assignee))
    throw httpError(400, "Assignee must be a member of this board");

  const task = await Task.create({ ...data, board: req.board._id, createdBy: req.user._id });
  req.app.get("io")?.to(String(req.board._id)).emit("task:created", task);
  res.status(201).json(task);
};

export const updateTask = async (req, res) => {
  const data = pick(req.body, FIELDS);
  if (data.assignee && !req.board.getRole(data.assignee))
    throw httpError(400, "Assignee must be a member of this board");

  const task = await Task.findOneAndUpdate(
    { _id: req.params.taskId, board: req.board._id },
    data,
    { returnDocument: "after", runValidators: true }
  );
  if (!task) throw httpError(404, "Task not found");
  req.app.get("io")?.to(String(req.board._id)).emit("task:updated", task);
  res.json(task);
};

export const deleteTask = async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.taskId, board: req.board._id });
  if (!task) throw httpError(404, "Task not found");
  req.app.get("io")?.to(String(req.board._id)).emit("task:deleted", req.params.taskId);
  res.status(204).send();
};