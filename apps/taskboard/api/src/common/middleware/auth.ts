import type { Context, Next } from "hono";
import type { AppEnv } from "../types/app.js";
import ApiError from "../utils/error.js";
import { createAuth } from "../../lib/auth.js";

/**
 * Validates the Better Auth session cookie on incoming requests and attaches
 * the authenticated user and session record to Hono context variables.
 */
export async function requireAuth(c: Context<AppEnv>, next: Next) {
  const auth = createAuth(c.get("db"), c.env);
  const result = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!result || !result.user || !result.session) {
    throw ApiError.unauthorized("Authentication required");
  }

  c.set("user", result.user);
  c.set("session", result.session);

  await next();
}
