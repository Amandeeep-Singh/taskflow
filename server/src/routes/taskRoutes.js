import express from "express";
import { boardAccess, ALL, WRITE } from "../middleware/boardAccess.js";
import { getTasks, createTask, updateTask, deleteTask } from "../controllers/taskController.js";
import { getComments, addComment } from "../controllers/commentController.js";
import { validate } from "../middleware/validate.js";
import { taskSchema } from "../validators/schemas.js";

const router = express.Router({ mergeParams: true });

router
  .route("/")
  .get(boardAccess(...ALL), getTasks)
  .post(boardAccess(...WRITE), validate(taskSchema), createTask);
router
  .route("/:taskId")
  .patch(boardAccess(...WRITE), updateTask)
  .delete(boardAccess(...WRITE), deleteTask);
router
  .route("/:taskId/comments")
  .get(boardAccess(...ALL), getComments)
  .post(boardAccess(...WRITE), addComment);

export default router;