import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import type { Db } from "../db/index.js";
import { user, session, account, verification } from "../db/schema.js";
import TaskboardService from "../taskboard/taskboard.service.js";
import type { Bindings } from "../common/types/app.js";
import { sendEmail } from "../common/email/index.js";
import { normalizeAvatar } from "./avatars.js";

export function parseAllowedOrigins(frontendUrl: string | undefined): string[] {
  if (!frontendUrl) return [];
  return frontendUrl
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter((origin) => origin.length > 0 && origin !== "*");
}

export function createAuth(db: Db, env: Bindings) {
  const isHttps = env.BETTER_AUTH_URL?.startsWith("https://") ?? false;
  const trustedOrigins = parseAllowedOrigins(env.FRONTEND_URL);

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user,
        session,
        account,
        verification,
      },
    }),

    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,

    trustedOrigins,

    socialProviders: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
      },

      github: {
        clientId: env.GITHUB_CLIENT_ID,
        clientSecret: env.GITHUB_CLIENT_SECRET,
      },
    },

    user: {
      additionalFields: {
        // Which built-in avatar the user picked; empty = the picture from their Google/GitHub account.
        avatar: { type: "string", required: false, input: true },
      },
    },

    databaseHooks: {
      user: {
        update: {
          before: async (data) => {
            if (!("avatar" in data)) return;
            try {
              return { data: { ...data, avatar: normalizeAvatar(data.avatar) } };
            } catch {
              throw new APIError("BAD_REQUEST", { message: "Unknown avatar" });
            }
          },
        },
        create: {
          // Runs once, when an account is first created (the first Google/GitHub sign-in).
          after: async (createdUser) => {
            // Every account starts with one taskboard. If this fails the signup still works: the home page
            // has an "Add board" button, so the user is never stuck.
            try {
              await TaskboardService.createTaskboard(db, createdUser.id, { name: "Board one" });
            } catch (err) {
              console.error("[auth] could not create the first taskboard:", err);
            }

            // sendEmail never throws, so a mail problem can't fail the signup.
            await sendEmail(env, "signup", {
              to: createdUser.email,
              data: {
                name: createdUser.name ?? "",
                email: createdUser.email,
              },
            });
          },
        },
      },
    },

    account: {
      accountLinking: {
        enabled: true,
        trustedProviders: ["google", "github"],
      },
    },

    advanced: {
      useSecureCookies: isHttps,
      defaultCookieAttributes: {
        httpOnly: true,
        // Cross-origin production frontends (e.g. Vercel -> Workers) require
        // SameSite=None + Secure; local http://localhost dev uses Lax.
        sameSite: isHttps ? "none" : "lax",
        secure: isHttps,
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
export type AuthSession = Auth["$Infer"]["Session"];
export type AuthUser = AuthSession["user"];
export type AuthSessionRecord = AuthSession["session"];
