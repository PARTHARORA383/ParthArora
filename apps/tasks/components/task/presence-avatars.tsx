"use client"

import type { ReactElement } from "react"
import { AvatarGroup, AvatarGroupTooltip } from "@animate-ui/react/primitives/avatar-group"
import { colorFor, initialsOf } from "@/lib/avatars"
import { cn } from "@/lib/utils"
import { usePresenceStore } from "@/lib/store/presence-store"

const MAX_SHOWN = 6

const TOOLTIP_CLASS = "z-50 rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background"

/** A small green dot that pulses: "online". */
function OnlineDot() {
    return (
        <span className="absolute -right-0.5 -bottom-0.5 flex size-3">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex size-3 rounded-full bg-green-500 ring-2 ring-background" />
        </span>
    )
}

/** Everyone on this board right now, you included, as an animated avatar group with a pulsing green dot. */
export function PresenceAvatars() {
    const users = usePresenceStore((state) => state.users)
    const selfId = usePresenceStore((state) => state.selfId)
    if (users.length === 0) return null

    // You first, then the others in the order they joined.
    const ordered = [...users].sort((a, b) => Number(b.userId === selfId) - Number(a.userId === selfId))
    const shown = ordered.slice(0, MAX_SHOWN)
    const hidden = ordered.slice(MAX_SHOWN)

    const labelFor = (user: (typeof users)[number]) => {
        const who = user.userId === selfId ? `${user.name || "You"} (you)` : user.name || "Someone"
        return user.noteId && user.userId !== selfId ? `${who} is editing a note` : `${who} is online`
    }

    const avatars: ReactElement[] = shown.map((user) => (
        <div
            key={user.userId}
            className={cn(
                "relative flex size-8 items-center justify-center rounded-full text-xs font-medium ring-2 ring-background",
                colorFor(user.userId),
            )}
        >
            {initialsOf(user.name)}
            <OnlineDot />
            <AvatarGroupTooltip className={TOOLTIP_CLASS}>{labelFor(user)}</AvatarGroupTooltip>
        </div>
    ))
    if (hidden.length > 0) {
        avatars.push(
            <div
                key="more"
                className="relative flex size-8 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground ring-2 ring-background"
            >
                +{hidden.length}
                <AvatarGroupTooltip className={TOOLTIP_CLASS}>{hidden.map((user) => user.name || "Someone").join(", ")}</AvatarGroupTooltip>
            </div>,
        )
    }

    return (
        <AvatarGroup
            className="-space-x-1.5"
            invertOverlap
            side="bottom"
            sideOffset={10}
            aria-label={`${users.length} ${users.length === 1 ? "person" : "people"} online on this board`}
        >
            {avatars}
        </AvatarGroup>
    )
}
