import express from "express";
import { protect } from "../middleware/auth.js";
import { boardAccess, ALL } from "../middleware/boardAccess.js";
import {
  createBoard, getBoards, getBoard, updateBoard, deleteBoard, addMember,
} from "../controllers/boardController.js";
import taskRoutes from "./taskRoutes.js";

const router = express.Router();

router.use(protect);

router.route("/").post(createBoard).get(getBoards);

router
  .route("/:boardId")
  .get(boardAccess(...ALL), getBoard)
  .patch(boardAccess("owner"), updateBoard)
  .delete(boardAccess("owner"), deleteBoard);

router.post("/:boardId/members", boardAccess("owner"), addMember);

router.use("/:boardId/tasks", taskRoutes);

export default router;