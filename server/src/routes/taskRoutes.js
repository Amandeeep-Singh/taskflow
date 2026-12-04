import express from "express";
import { boardAccess, ALL, WRITE } from "../middleware/boardAccess.js";
import { getTasks, createTask, updateTask, deleteTask } from "../controllers/taskController.js";

// mergeParams lets this router see :boardId from the parent route
const router = express.Router({ mergeParams: true });

router.route("/").get(boardAccess(...ALL), getTasks).post(boardAccess(...WRITE), createTask);
router.route("/:taskId").patch(boardAccess(...WRITE), updateTask).delete(boardAccess(...WRITE), deleteTask);

export default router;