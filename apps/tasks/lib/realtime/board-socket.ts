import type { LeaveReason } from "./apply-event"
import type { BoardEvent, ClientMessage, PresenceUser, RoomMessage } from "./types"

export type SocketStatus = "connecting" | "live" | "offline"

type Options = {
    taskboardId: string
    onEvent: (event: BoardEvent) => void
    /** The socket (re)connected, or an event was missed: refetch what the board shows. */
    onResync: () => void
    onStatus?: (status: SocketStatus) => void
    /** Who is online (and what they are editing). */
    onPresence?: (users: PresenceUser[]) => void
    /** The server closed the socket on purpose (removed from the board, or the board was deleted). */
    onClosedByServer?: (reason: LeaveReason) => void
}

// Application close codes sent by the BoardRoom.
const CLOSE_REMOVED = 4001
const CLOSE_BOARD_DELETED = 4004

const BASE_DELAY_MS = 1000
const MAX_DELAY_MS = 30000
const PING_INTERVAL_MS = 25000
// The room lets an "editing" hint lapse after 45s, so it is renewed well before that.
const EDITING_HEARTBEAT_MS = 20000

export type BoardConnection = {
    close: () => void
    /** Tell everyone which note this user has open for editing (null when none). Renewed automatically. */
    setEditing: (noteId: string | null) => void
}

/** wss://api-host/taskboards/:id/live, derived from the REST base URL. */
export function liveUrl(taskboardId: string): string | null {
    const base = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "")
    if (!base) return null
    return `${base.replace(/^http/, "ws")}/taskboards/${taskboardId}/live`
}

/**
 * One live connection to a board's room. Reconnects with exponential backoff and jitter, keeps the
 * connection warm with pings, and tells the caller when it has to resync: on every (re)connect
 * after the first, and whenever `seq` jumps (an event was lost).
 */
export function connectBoardSocket(options: Options): BoardConnection {
    const url = liveUrl(options.taskboardId)
    if (!url || typeof WebSocket === "undefined") return { close: () => {}, setEditing: () => {} }

    let socket: WebSocket | null = null
    let closed = false
    let attempt = 0
    let lastSeq: number | null = null
    let hasConnectedBefore = false
    let retryTimer: ReturnType<typeof setTimeout> | undefined
    let pingTimer: ReturnType<typeof setInterval> | undefined
    let heartbeatTimer: ReturnType<typeof setInterval> | undefined
    // What this user has open. Re-sent on every (re)connect and renewed while it stays open.
    let editingNoteId: string | null = null

    const setStatus = (status: SocketStatus) => options.onStatus?.(status)

    function sendEditing() {
        if (socket?.readyState !== WebSocket.OPEN) return
        const message: ClientMessage = { type: "editing", noteId: editingNoteId }
        socket.send(JSON.stringify(message))
    }

    function scheduleReconnect() {
        if (closed) return
        setStatus("offline")
        const delay = Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** attempt)
        attempt += 1
        // Jitter, so a restarted server is not hit by every tab at the same instant.
        retryTimer = setTimeout(open, delay / 2 + Math.random() * (delay / 2))
    }

    function open() {
        if (closed) return
        setStatus("connecting")
        const ws = new WebSocket(url!)
        socket = ws

        ws.onopen = () => {
            attempt = 0
            pingTimer = setInterval(() => {
                if (ws.readyState === WebSocket.OPEN) ws.send("ping")
            }, PING_INTERVAL_MS)
        }

        ws.onmessage = (message) => {
            if (typeof message.data !== "string" || message.data === "pong") return
            let parsed: RoomMessage
            try {
                parsed = JSON.parse(message.data) as RoomMessage
            } catch {
                return
            }

            if (parsed.type === "presence") {
                options.onPresence?.(parsed.users)
                return
            }

            if (parsed.type === "hello") {
                // The first hello only says where the room is. Any later one means we were away.
                setStatus("live")
                if (editingNoteId !== null) sendEditing()
                if (hasConnectedBefore) options.onResync()
                hasConnectedBefore = true
                lastSeq = parsed.seq
                return
            }

            if (lastSeq !== null && parsed.seq > lastSeq + 1) options.onResync()
            lastSeq = parsed.seq
            options.onEvent(parsed)
        }

        ws.onclose = (event) => {
            clearInterval(pingTimer)
            clearInterval(heartbeatTimer)
            if (closed) return
            if (event.code === CLOSE_REMOVED || event.code === CLOSE_BOARD_DELETED) {
                closed = true
                setStatus("offline")
                options.onClosedByServer?.(event.code === CLOSE_REMOVED ? "removed" : "board_deleted")
                return
            }
            scheduleReconnect()
        }

        ws.onerror = () => {
            // onclose follows and handles the retry.
        }
    }

    open()

    return {
        close: () => {
            closed = true
            clearTimeout(retryTimer)
            clearInterval(pingTimer)
            clearInterval(heartbeatTimer)
            socket?.close(1000)
        },
        setEditing: (noteId) => {
            if (editingNoteId === noteId) return
            editingNoteId = noteId
            clearInterval(heartbeatTimer)
            sendEditing()
            if (noteId !== null) heartbeatTimer = setInterval(sendEditing, EDITING_HEARTBEAT_MS)
        },
    }
}
