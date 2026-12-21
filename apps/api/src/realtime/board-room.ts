import { DurableObject } from "cloudflare:workers"
import type { Bindings } from "../common/types/app.js"
import type { Role } from "../taskboard/access.js"
import type { BoardEvent, PublishRequest, RoomHello } from "./events.js"

// One BoardRoom per taskboard (Worker side: env.BOARD_ROOM.idFromName(boardId)).
//
// It is a relay and nothing more: it never reads or writes Postgres and never decides who may do
// what. The Worker authenticates the user, checks board access, then forwards the request here
// with trusted headers. Only the Worker can reach this object (there is no public route to it).
//
// Internal endpoints (called by the Worker through the Durable Object stub):
//   GET  /connect  WebSocket upgrade. Identity arrives in x-user-* headers set by the Worker.
//   POST /publish  A saved change to fan out. Body: PublishRequest.
//
// Imported only from src/worker.ts: the Node dev server and node:test never load this file.

/** Identity kept on each socket. It survives hibernation (serializeAttachment). */
type SocketInfo = {
    userId: string
    name: string
    role: Role
}

// App-specific WebSocket close codes (4000-4999 are free for applications).
const CLOSE_REMOVED = 4001
const CLOSE_BOARD_DELETED = 4004

/** Safety cap: 10 members, a few tabs each. Beyond this the room refuses new sockets. */
const MAX_SOCKETS = 50

export class BoardRoom extends DurableObject<Bindings> {
    private seq = 0

    constructor(ctx: DurableObjectState, env: Bindings) {
        super(ctx, env)
        // Keepalive pings are answered by the runtime without waking the object from hibernation.
        ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"))
        ctx.blockConcurrencyWhile(async () => {
            this.seq = (await ctx.storage.get<number>("seq")) ?? 0
        })
    }

    async fetch(request: Request): Promise<Response> {
        const { pathname } = new URL(request.url)
        if (pathname === "/connect") return this.connect(request)
        if (pathname === "/publish" && request.method === "POST") return this.publish(request)
        return new Response("Not found", { status: 404 })
    }

    private connect(request: Request): Response {
        if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
            return new Response("Expected a WebSocket upgrade", { status: 426 })
        }
        if (this.ctx.getWebSockets().length >= MAX_SOCKETS) {
            return new Response("This board has too many open connections", { status: 429 })
        }

        const userId = request.headers.get("x-user-id")
        const role = request.headers.get("x-user-role") as Role | null
        if (!userId || !role) return new Response("Missing identity", { status: 400 })
        // Names can be non-ASCII, so the Worker sends them URI-encoded.
        const name = decodeURIComponent(request.headers.get("x-user-name") ?? "")

        const pair = new WebSocketPair()
        const client = pair[0]
        const server = pair[1]

        this.ctx.acceptWebSocket(server)
        const info: SocketInfo = { userId, name, role }
        server.serializeAttachment(info)

        const hello: RoomHello = { type: "hello", seq: this.seq }
        server.send(JSON.stringify(hello))

        return new Response(null, { status: 101, webSocket: client } as ResponseInit & { webSocket: CfWebSocket })
    }

    private async publish(request: Request): Promise<Response> {
        let body: PublishRequest
        try {
            body = (await request.json()) as PublishRequest
        } catch {
            return new Response("Invalid JSON", { status: 400 })
        }
        if (!body?.boardId || !body.actor?.id || typeof body.event?.type !== "string") {
            return new Response("Invalid publish request", { status: 400 })
        }

        this.seq += 1
        await this.ctx.storage.put("seq", this.seq)

        const envelope = {
            ...body.event,
            seq: this.seq,
            at: new Date().toISOString(),
            boardId: body.boardId,
            actor: body.actor,
            clientId: body.clientId,
        } as BoardEvent
        const payload = JSON.stringify(envelope)

        let delivered = 0
        for (const ws of this.ctx.getWebSockets()) {
            try {
                ws.send(payload)
                delivered += 1
            } catch {
                // A socket that cannot be written to is already closing; the runtime cleans it up.
            }
        }

        this.applySideEffects(body.event)

        return Response.json({ seq: this.seq, delivered })
    }

    /** Membership and board lifecycle events also change who is allowed to stay connected. */
    private applySideEffects(event: PublishRequest["event"]) {
        if (event.type === "board.deleted") {
            for (const ws of this.ctx.getWebSockets()) ws.close(CLOSE_BOARD_DELETED, "board deleted")
            return
        }

        if (event.type === "member.removed") {
            for (const ws of this.socketsOf(event.userId)) ws.close(CLOSE_REMOVED, "removed from board")
            return
        }

        if (event.type === "member.role_changed") {
            for (const ws of this.socketsOf(event.userId)) {
                const info = ws.deserializeAttachment() as SocketInfo
                ws.serializeAttachment({ ...info, role: event.role } satisfies SocketInfo)
            }
        }
    }

    private socketsOf(userId: string): CfWebSocket[] {
        return this.ctx.getWebSockets().filter((ws) => (ws.deserializeAttachment() as SocketInfo | null)?.userId === userId)
    }

    // Browsers send nothing yet (presence arrives in a later phase). Ignore anything they send.
    async webSocketMessage(): Promise<void> {}

    async webSocketClose(ws: CfWebSocket, code: number): Promise<void> {
        // Complete the closing handshake. 1005/1006 are reserved and cannot be sent back.
        try {
            ws.close(code === 1005 || code === 1006 ? 1000 : code)
        } catch {
            // Already closed.
        }
    }

    async webSocketError(ws: CfWebSocket): Promise<void> {
        try {
            ws.close(1011, "error")
        } catch {
            // Already closed.
        }
    }
}
