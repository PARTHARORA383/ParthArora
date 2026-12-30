import { Hono, type Context, type Next } from "hono";
import { cors } from "hono/cors";
import type { AppEnv } from "./common/types/app.js";
import { createDb } from "./db/index.js";
import { createAuth, parseAllowedOrigins } from "./lib/auth.js";

import categoryRoutes from "./taskboard/category/category.routes.js";
import notesRoutes from "./taskboard/notes/notes.routes.js";
import ApiError from "./common/utils/error.js";
import requestRoutes from "./request/request.routes.js"
import taskboardRoutes from "./taskboard/taskboard.routes.js"
import { connectLive } from "./realtime/live.route.js"
import { requireAuth } from "./common/middleware/auth.js"
import { userRateLimit } from "./common/middleware/rate-limit.js"
import { validateUuidParam } from "./common/middleware/validate.js"

const app = new Hono<AppEnv>();

// Create request-scoped database connection.
const withDb = async (c: Context<AppEnv>, next: Next) => {
  const connectionString =
    c.env.HYPERDRIVE?.connectionString ?? c.env.DATABASE_URL;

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
      // Local Node (@hono/node-server) does not provide an ExecutionContext.
      await client.end();
    }
  }
};

// Live updates (WebSocket). Registered BEFORE the CORS middleware on purpose: CORS does not apply to
// WebSockets (the route checks Origin itself) and must not touch the 101 upgrade response.
app.get("/taskboards/:id/live", withDb, requireAuth, userRateLimit, validateUuidParam("id"), connectLive);

app.use(
  "*",
  cors({
    origin: (origin, c) => {
      const allowedOrigins = parseAllowedOrigins(c.env.FRONTEND_URL);
      return allowedOrigins.includes(origin) ? origin : null;
    },
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  })
);

app.use("*", withDb);

app.get("/health", (c) => {
  return c.json({ status: "ok" });
});

// Better Auth
app.all("/api/auth/*", (c) => {
  const auth = createAuth(c.get("db"), c.env);
  return auth.handler(c.req.raw);
});

app.route("/category", categoryRoutes);
app.route("/notes", notesRoutes);
app.route('/request', requestRoutes);
app.route('/taskboards', taskboardRoutes);

app.onError((err, c) => {
  if (!(err instanceof ApiError)) {
    // Unexpected failure: log the real cause (visible in `wrangler tail` / Workers
    // logs), but never send it to the client.
    console.error(`[api] ${c.req.method} ${c.req.path} failed:`, err, (err as { cause?: unknown })?.cause);
  }
  const error = err instanceof ApiError ? err : ApiError.internal();
  return error.send(c);
});

export default app;
