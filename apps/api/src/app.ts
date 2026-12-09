import { Hono } from "hono";
import { cors } from "hono/cors";
import type { AppEnv } from "./common/types/app.js";
import { createDb } from "./db/index.js";
import categoryRoutes from "./category/category.routes.js";
import notesRoutes from "./notes/notes.routes.js";
import ApiError from "./common/utils/error.js";

const app = new Hono<AppEnv>();

app.use(cors());

app.get("/health", (c) => {
  return c.json({ status: "ok", deployedAt: new Date().toISOString() });
});

// Hyperdrive pools connections on its end, so opening a fresh client per
// request (rather than reusing one across invocations) is the recommended
// pattern for both the Workers runtime and this Node fallback.
app.use("*", async (c, next) => {
  const connectionString = c.env.HYPERDRIVE?.connectionString ?? c.env.DATABASE_URL;

  if (!connectionString) {
    throw ApiError.internal("DATABASE_URL is not set");
  }

  const { db, client } = await createDb(connectionString);
  c.set("db", db);

  try {
    await next();
  } finally {
    try {
      c.executionCtx.waitUntil(client.end());
    } catch {
      await client.end();
    }
  }
});

app.route("/category", categoryRoutes);
app.route("/notes", notesRoutes);

app.onError((err, c) => {
  const error = err instanceof ApiError ? err : ApiError.internal();
  return error.send(c);
});

export default app;
