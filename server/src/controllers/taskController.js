import Task from "../models/Task.js";
import { httpError } from "../utils/httpError.js";

const pick = (obj, keys) =>
  Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));

export const getTasks = async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  res.json(await Task.find(filter).sort("-createdAt"));
};

export const createTask = async (req, res) => {
  const data = pick(req.body, ["title", "description", "status"]);
  const task = await Task.create({ ...data, user: req.user._id });
  res.status(201).json(task);
};

export const updateTask = async (req, res) => {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    pick(req.body, ["title", "description", "status"]),
    { returnDocument: "after", runValidators: true }
  );
  if (!task) throw httpError(404, "Task not found");
  res.json(task);
};

export const deleteTask = async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!task) throw httpError(404, "Task not found");
  res.status(204).send();
};