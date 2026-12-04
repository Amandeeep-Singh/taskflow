import express from "express";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import { protect } from "./middleware/auth.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();
app.use(express.json());

app.get("/", (req, res) => res.send("TaskFlow API is running"));
app.use("/api/auth", authRoutes);
app.use("/api/tasks", protect, taskRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;