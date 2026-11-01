import "dotenv/config";
import cors from "cors";
import express from "express";
import categoryRoutes from "./category/category.routes.js";
import notesRoutes from "./notes/notes.routes.js";
import tasksRoutes from "./tasks/tasks.routes.js";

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

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
