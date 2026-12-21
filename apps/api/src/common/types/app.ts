import type { Db } from "../../db/index.js";
import type { AuthSessionRecord, AuthUser } from "../../lib/auth.js";

/** Cloudflare Workers Rate Limiting binding (declared under "ratelimits" in wrangler.jsonc). */
export type RateLimiter = {
    limit(options: { key: string }): Promise<{ success: boolean }>;
};

/** Cloudflare Durable Object namespace (declared under "durable_objects" in wrangler.jsonc). */
export type DurableObjectNamespaceLike = {
    idFromName(name: string): unknown;
    get(id: unknown): { fetch(request: Request): Promise<Response> };
};

export type Bindings = {
    /** One BoardRoom per taskboard. Absent outside Cloudflare (local Node server, tests), where realtime is skipped. */
    BOARD_ROOM?: DurableObjectNamespaceLike;

    /** Per-user limiters. Absent outside Cloudflare (e.g. the local Node server), where limiting is skipped. */
    CREATE_LIMITER?: RateLimiter;
    UPDATE_LIMITER?: RateLimiter;
    READ_LIMITER?: RateLimiter;

    DATABASE_URL?: string;
    HYPERDRIVE?: { connectionString: string };
    BETTER_AUTH_SECRET: string;
    BETTER_AUTH_URL: string;

    GOOGLE_CLIENT_ID: string;
    GOOGLE_CLIENT_SECRET: string;

    GITHUB_CLIENT_ID: string;
    GITHUB_CLIENT_SECRET: string;
    FRONTEND_URL: string;

    /** Resend API key. Without it (and EMAIL_FROM) emails are skipped, e.g. in local dev. */
    RESEND_API_KEY?: string;
    /** Sender, e.g. "Task Board <hello@yourdomain.com>" (the domain must be verified in Resend). */
    EMAIL_FROM?: string;
};

export type AppEnv = {
    Bindings: Bindings;
    Variables: {
        validatedBody: unknown;
        validatedQuery: unknown;
        db: Db;
        user: AuthUser;
        session: AuthSessionRecord;
    };
};
