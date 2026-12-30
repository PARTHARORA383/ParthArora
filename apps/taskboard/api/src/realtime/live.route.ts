import type { Context } from "hono"
import type { AppEnv } from "../common/types/app.js"
import ApiError from "../common/utils/error.js"
import { parseAllowedOrigins } from "../lib/auth.js"
import { requireRole } from "../taskboard/access.js"

/**
 * GET /taskboards/:id/live: upgrades the request to a WebSocket and hands it to that board's room.
 *
 * Mounted in app.ts AFTER `withDb`, `requireAuth` and `userRateLimit` (so the user is known and
 * rate limited) and BEFORE the CORS middleware (a 101 upgrade response must not be touched by it).
 * This is the only way to reach a BoardRoom: the room has no public address of its own.
 */
export async function connectLive(c: Context<AppEnv>) {
  const rooms = c.env.BOARD_ROOM
  // No Durable Object binding (local Node server, tests): realtime is simply unavailable.
  if (!rooms) return new Response("Realtime is not available", { status: 503 })

  if (c.req.header("Upgrade")?.toLowerCase() !== "websocket") {
    return new Response("Expected a WebSocket upgrade", { status: 426 })
  }

  // CORS does not apply to WebSockets, so any page could otherwise open one with the user's cookie
  // (cross-site WebSocket hijacking). Browsers always send Origin on a handshake: require ours.
  const origin = c.req.header("Origin")?.replace(/\/+$/, "")
  if (!origin || !parseAllowedOrigins(c.env.FRONTEND_URL).includes(origin)) {
    throw ApiError.forbidden("Origin not allowed")
  }

  const user = c.get("user")
  const boardId = c.req.param("id") as string
  // 404 for non-members, so nobody can probe for other people's boards. Contributors may watch live.
  const role = await requireRole(c.get("db"), user.id, boardId, "board.view")

  const room = rooms.get(rooms.idFromName(boardId))

  // Forward the upgrade with a clean header set: drop the cookie and anything a client could use to
  // spoof identity, then add the identity the room should trust.
  const forwarded = new Request("https://board-room/connect", c.req.raw)
  forwarded.headers.delete("cookie")
  forwarded.headers.delete("authorization")
  for (const name of [...forwarded.headers.keys()]) {
    if (name.startsWith("x-")) forwarded.headers.delete(name)
  }
  forwarded.headers.set("x-user-id", user.id)
  forwarded.headers.set("x-user-name", encodeURIComponent(user.name ?? ""))
  forwarded.headers.set("x-user-role", role)
  // Their picture, so everyone else on the board can see it. Only https URLs, and not absurdly long ones.
  const image = typeof user.image === "string" && /^https:\/\//.test(user.image) && user.image.length <= 500 ? user.image : ""
  const avatar = typeof user.avatar === "string" ? user.avatar : ""
  forwarded.headers.set("x-user-image", encodeURIComponent(image))
  forwarded.headers.set("x-user-avatar", encodeURIComponent(avatar))

  return room.fetch(forwarded)
}
