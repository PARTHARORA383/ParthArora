"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { authClient } from "@/lib/auth-client"
import { applyBoardEvent, resyncBoard, type LeaveReason } from "@/lib/realtime/apply-event"
import { connectBoardSocket, type SocketStatus } from "@/lib/realtime/board-socket"

/**
 * Keeps the open board live: connects to the board's room, applies other people's changes as they
 * happen, resyncs after a dropped connection, and leaves the board if the user is removed from it.
 */
export function useBoardLive(taskboardId: string): SocketStatus {
    const queryClient = useQueryClient()
    const router = useRouter()
    const { data: session } = authClient.useSession()
    const userId = session?.user?.id
    const signedIn = !!userId
    const [status, setStatus] = useState<SocketStatus>("connecting")

    // Read through a ref so a new user object never reconnects the socket.
    const userIdRef = useRef(userId)
    useEffect(() => {
        userIdRef.current = userId
    }, [userId])

    useEffect(() => {
        if (!taskboardId || !signedIn) return

        // The removal event and the socket close both announce this: react once.
        let left = false
        const leave = (reason: LeaveReason) => {
            if (left) return
            left = true
            toast.error(reason === "removed" ? "You were removed from this board" : "This board was deleted")
            router.replace("/")
        }

        return connectBoardSocket({
            taskboardId,
            onStatus: setStatus,
            onEvent: (event) =>
                applyBoardEvent(queryClient, { taskboardId, currentUserId: userIdRef.current, onLeave: leave }, event),
            onResync: () => resyncBoard(queryClient, taskboardId),
            onClosedByServer: leave,
        })
    }, [taskboardId, signedIn, queryClient, router])

    return status
}
