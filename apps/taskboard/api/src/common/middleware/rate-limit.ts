import type { Context, Next } from "hono";
import type { AppEnv, RateLimiter } from "../types/app.js";
import ApiError from "../utils/error.js";

// Matches the "period" of every limiter in wrangler.jsonc (the binding supports 10 or 60 seconds).
const WINDOW_SECONDS = 60;

type LimiterName = "CREATE_LIMITER" | "UPDATE_LIMITER" | "READ_LIMITER";

/** Which limiter a call counts against: creating rows is the strictest, reading the loosest. */
export function limiterFor(method: string): LimiterName {
  switch (method.toUpperCase()) {
    case "GET":
    case "HEAD":
      return "READ_LIMITER";
    case "POST":
      return "CREATE_LIMITER";
    default:
      return "UPDATE_LIMITER";
  }
}

export async function checkLimit(limiter: RateLimiter | undefined, key: string): Promise<boolean> {
  // No binding (local dev): nothing to enforce.
  if (!limiter) return true;
  try {
    const { success } = await limiter.limit({ key });
    return success;
  } catch (err) {
    // A broken limiter must never take the API down: let the request through.
    console.error("[rate-limit] limiter failed, allowing request:", err);
    return true;
  }
}

/**
 * Per-user rate limit. Mount it after `requireAuth` so the user id is known; the limiter is picked
 * from the HTTP method (POST = create, GET = read, everything else = update).
 */
export async function userRateLimit(c: Context<AppEnv>, next: Next) {
  const limiter = c.env[limiterFor(c.req.method)];
  const allowed = await checkLimit(limiter, c.get("user").id);
  if (!allowed) {
    const error = ApiError.tooManyRequests("Too many requests. Please slow down and try again in a minute.");
    error.headers["Retry-After"] = String(WINDOW_SECONDS);
    throw error;
  }
  await next();
}
