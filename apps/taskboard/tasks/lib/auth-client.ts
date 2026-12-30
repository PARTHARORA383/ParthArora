import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

export const authClient = createAuthClient({
  baseURL: apiBaseUrl,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    // user.avatar: the built-in avatar the user picked (empty = their Google/GitHub picture).
    inferAdditionalFields({ user: { avatar: { type: "string", required: false } } }),
  ],
});
