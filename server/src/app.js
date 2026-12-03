import express from "express";
import taskRoutes from "./routes/taskRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();
app.use(express.json());

app.get("/", (req, res) => res.send("TaskFlow API is running"));
app.use("/api/tasks", taskRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;