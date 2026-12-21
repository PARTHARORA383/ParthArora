import assert from "node:assert/strict"
import { describe, it } from "node:test"
import type { DurableObjectNamespaceLike } from "../src/common/types/app.js"
import type { PublishRequest } from "../src/realtime/events.js"
import { publish } from "../src/realtime/publish.js"

const actor = { id: "u1", name: "Alex" }
const event = { type: "board.renamed", board: { id: "b1", name: "New" } } as const

function fakeRooms(respond: (request: Request) => Promise<Response> | Response) {
    const calls: { name: string; request: Request }[] = []
    const rooms: DurableObjectNamespaceLike = {
        idFromName: (name) => name,
        get: (id) => ({
            fetch: async (request) => {
                calls.push({ name: id as string, request })
                return respond(request)
            },
        }),
    }
    return { rooms, calls }
}

async function settle(run: (waitUntil: (p: Promise<unknown>) => void) => void) {
    const pending: Promise<unknown>[] = []
    run((p) => pending.push(p))
    await Promise.all(pending)
}

describe("publish", () => {
    it("does nothing without a BOARD_ROOM binding", async () => {
        await settle((waitUntil) => publish({ rooms: undefined, waitUntil, boardId: "b1", actor, event }))
    })

    it("posts the event to the room named after the board", async () => {
        const { rooms, calls } = fakeRooms(() => Response.json({ seq: 1, delivered: 2 }))
        await settle((waitUntil) => publish({ rooms, waitUntil, boardId: "b1", actor, clientId: "tab-1", event }))

        assert.equal(calls.length, 1)
        assert.equal(calls[0]!.name, "b1")
        assert.equal(new URL(calls[0]!.request.url).pathname, "/publish")
        assert.equal(calls[0]!.request.method, "POST")
        const body = (await calls[0]!.request.json()) as PublishRequest
        assert.deepEqual(body, { boardId: "b1", actor, clientId: "tab-1", event })
    })

    it("swallows a room that throws", async () => {
        const { rooms } = fakeRooms(() => {
            throw new Error("room down")
        })
        await settle((waitUntil) => publish({ rooms, waitUntil, boardId: "b1", actor, event }))
    })

    it("swallows a room that answers with an error status", async () => {
        const { rooms } = fakeRooms(() => new Response("nope", { status: 500 }))
        await settle((waitUntil) => publish({ rooms, waitUntil, boardId: "b1", actor, event }))
    })

    it("does not throw when waitUntil itself fails", () => {
        const { rooms } = fakeRooms(() => Response.json({}))
        publish({
            rooms,
            waitUntil: () => {
                throw new Error("no execution context")
            },
            boardId: "b1",
            actor,
            event,
        })
    })
})
