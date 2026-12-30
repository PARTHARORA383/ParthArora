
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { drizzle } from "drizzle-orm/node-postgres";

// Schema generation only: drizzle.mock() avoids needing a live database connection.
const db = drizzle.mock();

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
  }),

  socialProviders: {
    google: {
      clientId: "placeholder",
      clientSecret: "placeholder",
    },
    github: {
      clientId: "placeholder",
      clientSecret: "placeholder",
    },
  },
});