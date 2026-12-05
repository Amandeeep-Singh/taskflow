import express from "express";
import { protect } from "../middleware/auth.js";
import { boardAccess, ALL } from "../middleware/boardAccess.js";
import taskRoutes from "./taskRoutes.js";
import {
  createBoard, getBoards, getBoard, updateBoard, deleteBoard, addMember, getBoardStats,
} from "../controllers/boardController.js";
import { validate } from "../middleware/validate.js";
import { boardSchema } from "../validators/schemas.js";

const router = express.Router();

router.use(protect);

router.route("/").post(validate(boardSchema), createBoard).get(getBoards);

router
  .route("/:boardId")
  .get(boardAccess(...ALL), getBoard)
  .patch(boardAccess("owner"), updateBoard)
  .delete(boardAccess("owner"), deleteBoard);

router.post("/:boardId/members", boardAccess("owner"), addMember);

router.get("/:boardId/stats", boardAccess(...ALL), getBoardStats);

router.use("/:boardId/tasks", taskRoutes);

export default router;