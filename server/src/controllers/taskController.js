import Task from "../models/Task.js";
import { httpError } from "../utils/httpError.js";

const pick = (obj, keys) =>
  Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));

export const getTasks = async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const tasks = await Task.find(filter).sort("-createdAt");
  res.json(tasks);
};

export const createTask = async (req, res) => {
  const task = await Task.create(pick(req.body, ["title", "description", "status"]));
  res.status(201).json(task);
};

export const updateTask = async (req, res) => {
  const task = await Task.findByIdAndUpdate(
    req.params.id,
    pick(req.body, ["title", "description", "status"]),
    { new: true, runValidators: true }
  );
  if (!task) throw httpError(404, "Task not found");
  res.json(task);
};

export const deleteTask = async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw httpError(404, "Task not found");
  res.status(204).send();
};