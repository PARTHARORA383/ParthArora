import type { Db } from "../../db/index.js";
import type { AuthSessionRecord, AuthUser } from "../../lib/auth.js";

export type Bindings = {
    DATABASE_URL?: string;
    HYPERDRIVE?: { connectionString: string };
    BETTER_AUTH_SECRET: string;
    BETTER_AUTH_URL: string;

    GOOGLE_CLIENT_ID: string;
    GOOGLE_CLIENT_SECRET: string;

    GITHUB_CLIENT_ID: string;
    GITHUB_CLIENT_SECRET: string;
    FRONTEND_URL: string;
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
