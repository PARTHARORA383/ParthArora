import { Hono } from "hono";
import { cors } from "hono/cors";
import type { AppEnv } from "./common/types/app.js";
import categoryRoutes from "./category/category.routes.js";
import notesRoutes from "./notes/notes.routes.js";
import ApiError from "./common/utils/error.js";

const app = new Hono<AppEnv>();

app.use(cors());

app.get("/health", (c) => {
  return c.json({ status: "ok", deployedAt: new Date().toISOString() });
});

app.route("/category", categoryRoutes);
app.route("/notes", notesRoutes);

app.onError((err, c) => {
  const error = err instanceof ApiError ? err : ApiError.internal();
  return error.send(c);
});

export default app;
