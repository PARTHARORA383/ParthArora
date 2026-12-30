import "dotenv/config";
import { serve } from "@hono/node-server";
import app from "./app.js";
import type { Bindings } from "./common/types/app.js";

const PORT = Number(process.env.PORT ?? 8000);

const bindings: Bindings = {
  DATABASE_URL: process.env.DATABASE_URL,
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET ?? "",
  BETTER_AUTH_URL: process.env.BETTER_AUTH_URL ?? `http://localhost:${PORT}`,
  FRONTEND_URL: process.env.FRONTEND_URL ?? "http://localhost:3001",
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ?? "",
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET ?? "",
  GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID ?? "",
  GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET ?? "",
};

if (!bindings.BETTER_AUTH_SECRET) {
  console.warn(
    "[auth] BETTER_AUTH_SECRET is not set. Set a 32+ character secret in apps/taskboard/api/.env for local development."
  );
}

serve({ fetch: (request) => app.fetch(request, bindings), port: PORT }, (info) => {
  console.log(`API listening on http://localhost:${info.port}`);
});
