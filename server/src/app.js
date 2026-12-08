import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import swaggerUi from "swagger-ui-express";
import { swaggerDoc } from "./docs/swagger.js";

import authRoutes from "./routes/authRoutes.js";
import boardRoutes from "./routes/boardRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();
app.set("trust proxy", 1);
app.use(helmet());                                  // secure HTTP headers
app.use(cors({ origin: process.env.CLIENT_URL }));  // only your frontend may call the API
app.use(express.json());
if (process.env.NODE_ENV !== "test") app.use(morgan("dev")); // log every request

app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 50 });

app.get("/", (req, res) => res.send("TaskFlow API is running"));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDoc));
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/boards", boardRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;