import type { Context } from "hono"
import { eq } from "drizzle-orm"
import type { AppEnv, DurableObjectNamespaceLike } from "../common/types/app.js"
import type { Db } from "../db/index.js"
import { categoriesTable } from "../db/schema.js"
import type { BoardEventBody, PublishRequest } from "./events.js"

type PublishArgs = {
    rooms: DurableObjectNamespaceLike | undefined
    waitUntil: (promise: Promise<unknown>) => void
    boardId: string
    actor: { id: string; name: string }
    clientId?: string
    event: BoardEventBody
}

/**
 * Sends one saved change to the board's room. Never throws and never blocks the response:
 * a failed publish only means other people see the change on their next refresh, exactly like
 * a skipped email. Without a BOARD_ROOM binding (local Node server, tests) it does nothing.
 */
export function publish({ rooms, waitUntil, boardId, actor, clientId, event }: PublishArgs): void {
    if (!rooms) return

    const body: PublishRequest = { boardId, actor, clientId, event }

    const send = async () => {
        try {
            const response = await rooms.get(rooms.idFromName(boardId)).fetch(
                new Request("https://board-room/publish", {
                    method: "POST",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify(body),
                }),
            )
            if (!response.ok) console.error(`[realtime] publish ${event.type} failed with status ${response.status}`)
        } catch (err) {
            console.error(`[realtime] publish ${event.type} failed:`, err)
        }
    }

    try {
        waitUntil(send())
    } catch (err) {
        console.error(`[realtime] could not schedule publish ${event.type}:`, err)
    }
}

/** Publishes for the signed-in user of this request. The X-Client-Id header lets their tab ignore its own echo. */
export function publishToBoard(c: Context<AppEnv>, boardId: string, event: BoardEventBody): void {
    const user = c.get("user")
    publish({
        rooms: c.env.BOARD_ROOM,
        waitUntil: (promise) => c.executionCtx.waitUntil(promise),
        boardId,
        actor: { id: user.id, name: user.name ?? "" },
        clientId: c.req.header("x-client-id") || undefined,
        event,
    })
}

/** Notes and categories only know their category, so look up which board it belongs to. */
export async function boardIdOfCategory(db: Db, categoryId: string): Promise<string | undefined> {
    const [row] = await db
        .select({ taskboardId: categoriesTable.taskboardId })
        .from(categoriesTable)
        .where(eq(categoriesTable.id, categoryId))
    return row?.taskboardId ?? undefined
}

/** Same as `publishToBoard`, for changes that only know a category. Skips the lookup when realtime is off. */
export async function publishForCategory(c: Context<AppEnv>, categoryId: string, event: BoardEventBody): Promise<void> {
    if (!c.env.BOARD_ROOM) return
    try {
        const boardId = await boardIdOfCategory(c.get("db"), categoryId)
        if (boardId) publishToBoard(c, boardId, event)
    } catch (err) {
        // The change is already saved: never turn a failed lookup into a failed request.
        console.error(`[realtime] could not publish ${event.type}:`, err)
    }
}
