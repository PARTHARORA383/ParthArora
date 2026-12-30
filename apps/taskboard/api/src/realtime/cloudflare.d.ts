// Minimal typings for the Cloudflare runtime APIs the BoardRoom uses, so the project does not need
// @cloudflare/workers-types (which clashes with @types/node). Only what board-room.ts calls is declared.
// This file is a script (no top-level import/export) so its declarations are global.

interface CfWebSocket {
    send(message: string): void
    close(code?: number, reason?: string): void
    serializeAttachment(value: unknown): void
    deserializeAttachment(): unknown
}

declare class WebSocketPair {
    0: CfWebSocket
    1: CfWebSocket
}

declare class WebSocketRequestResponsePair {
    constructor(request: string, response: string)
}

interface DurableObjectState {
    acceptWebSocket(ws: CfWebSocket, tags?: string[]): void
    getWebSockets(tag?: string): CfWebSocket[]
    setWebSocketAutoResponse(pair: WebSocketRequestResponsePair): void
    blockConcurrencyWhile<T>(callback: () => Promise<T>): Promise<T>
    storage: {
        get<T = unknown>(key: string): Promise<T | undefined>
        put(key: string, value: unknown): Promise<void>
        getAlarm(): Promise<number | null>
        setAlarm(scheduledTime: number): Promise<void>
    }
}

declare module "cloudflare:workers" {
    export class DurableObject<Env = unknown> {
        constructor(ctx: DurableObjectState, env: Env)
        protected ctx: DurableObjectState
        protected env: Env
        fetch?(request: Request): Response | Promise<Response>
        webSocketMessage?(ws: CfWebSocket, message: string | ArrayBuffer): void | Promise<void>
        webSocketClose?(ws: CfWebSocket, code: number, reason: string, wasClean: boolean): void | Promise<void>
        webSocketError?(ws: CfWebSocket, error: unknown): void | Promise<void>
        alarm?(): void | Promise<void>
    }
}
