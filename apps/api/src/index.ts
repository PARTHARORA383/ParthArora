import "dotenv/config";
import { serve } from "@hono/node-server";
import app from "./app.js";
import type { Bindings } from "./common/types/app.js";

const PORT = Number(process.env.PORT ?? 8000);

const bindings: Bindings = {
  DATABASE_URL: process.env.DATABASE_URL,
};

serve({ fetch: (request) => app.fetch(request, bindings), port: PORT }, (info) => {
  console.log(`API listening on http://localhost:${info.port}`);
});
