"use client"

import type { ReactNode } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

/**
 * Generic white status toast (loading / success / error). Always white with dark
 * text in both themes. Pass the same `id` to turn a loading toast into its result
 * in place.
 */

const WHITE = {
    background: "#ffffff",
    color: "#0a0a0a",
    border: "1px solid rgb(0 0 0 / 0.08)",
    fontSize: "1rem",
    lineHeight: "1.5rem",
    gap: "0.75rem",
    padding: "1rem 1.25rem",
} as const

const GREEN = "#16a34a"
const RED = "#dc2626"

// Sonner fixes its icon slot at 16px; these toasts use a 24px icon.
const ICON_SLOT = { icon: "size-6!" }

/** Filled disc with a drawn mark: the app's done circle, in a status colour. Animated with CSS (see globals.css). */
function StatusCircle({ color, d }: { color: string; d: string }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden className="status-circle size-6">
            <circle cx="12" cy="12" r="12" fill={color} />
            <path
                d={d}
                pathLength={1}
                fill="none"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}

const CHECK = "M7.4 12.4 10.6 15.5 16.6 8.9"
const CROSS = "M8.5 8.5 15.5 15.5 M15.5 8.5 8.5 15.5"

type StatusToastOptions = {
    id?: string | number
    /** Milliseconds before it goes away. */
    duration?: number
}

function show(message: ReactNode, icon: ReactNode, { id, duration }: StatusToastOptions) {
    return toast(message, { id, icon, duration, style: WHITE, classNames: ICON_SLOT })
}

export const statusToast = {
    /** Stays until replaced (same `id`) or dismissed. */
    loading: (message: ReactNode, options: StatusToastOptions = {}) =>
        show(message, <Loader2 className="size-6 animate-spin" />, { duration: Infinity, ...options }),
    success: (message: ReactNode, options: StatusToastOptions = {}) =>
        show(message, <StatusCircle color={GREEN} d={CHECK} />, { duration: 2500, ...options }),
    error: (message: ReactNode, options: StatusToastOptions = {}) =>
        show(message, <StatusCircle color={RED} d={CROSS} />, { duration: 5000, ...options }),
}
