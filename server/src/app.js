import express from "express";
import authRoutes from "./routes/authRoutes.js";
import boardRoutes from "./routes/boardRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();
app.use(express.json());

app.get("/", (req, res) => res.send("TaskFlow API is running"));
app.use("/api/auth", authRoutes);
app.use("/api/boards", boardRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;