import "dotenv/config";
import cors from "cors";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import categoryRoutes from "./category/category.routes.js";
import notesRoutes from "./notes/notes.routes.js";
import tasksRoutes from "./tasks/tasks.routes.js";
import ApiError from "./common/utils/error.js";

const app = express();
const PORT = process.env.PORT ?? 8000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", deployedAt: new Date().toISOString() });
});

app.use("/category", categoryRoutes);
app.use("/notes", notesRoutes);
app.use("/tasks", tasksRoutes);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  const error = err instanceof ApiError ? err : ApiError.internal();
  error.send(res);
});

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
