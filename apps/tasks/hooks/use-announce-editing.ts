"use client"

import { useEffect } from "react"
import { announceEditing } from "@/lib/realtime/live-connection"

// After this long with no typing or clicking, the user no longer counts as editing (a tab left open).
const IDLE_MS = 2 * 60 * 1000

/**
 * While `enabled`, tells the board this user has `noteId` open for editing, so teammates see it.
 * Stops on close, and after two idle minutes; any activity announces it again.
 */
export function useAnnounceEditing(noteId: string, enabled: boolean) {
    useEffect(() => {
        if (!enabled) return

        let announced = true
        announceEditing(noteId)

        let idleTimer: ReturnType<typeof setTimeout>
        const armIdleTimer = () => {
            clearTimeout(idleTimer)
            idleTimer = setTimeout(() => {
                announced = false
                announceEditing(null)
            }, IDLE_MS)
        }
        armIdleTimer()

        const onActivity = () => {
            if (!announced) {
                announced = true
                announceEditing(noteId)
            }
            armIdleTimer()
        }
        window.addEventListener("keydown", onActivity)
        window.addEventListener("pointerdown", onActivity)

        return () => {
            clearTimeout(idleTimer)
            window.removeEventListener("keydown", onActivity)
            window.removeEventListener("pointerdown", onActivity)
            announceEditing(null)
        }
    }, [noteId, enabled])
}
