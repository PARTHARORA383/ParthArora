import type { Db } from "../../db/index.js";

export type Bindings = {
    DATABASE_URL?: string;
    HYPERDRIVE?: { connectionString: string };
};

export type AppEnv = {
    Bindings: Bindings;
    Variables: {
        validatedBody: unknown;
        db: Db;
    };
};
