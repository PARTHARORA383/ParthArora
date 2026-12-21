"use client"

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "ui/components/tooltip"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { usePresenceStore } from "@/lib/store/presence-store"

const MAX_SHOWN = 4

const COLORS = [
    "bg-rose-200 text-rose-900",
    "bg-sky-200 text-sky-900",
    "bg-emerald-200 text-emerald-900",
    "bg-amber-200 text-amber-900",
    "bg-violet-200 text-violet-900",
    "bg-teal-200 text-teal-900",
]

/** The same person always gets the same colour. */
export function colorFor(userId: string) {
    let hash = 0
    for (const char of userId) hash = (hash * 31 + char.charCodeAt(0)) | 0
    return COLORS[Math.abs(hash) % COLORS.length]!
}

export function initialsOf(name: string) {
    const parts = name.trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return "?"
    return (parts[0]![0]! + (parts.length > 1 ? parts[parts.length - 1]![0]! : "")).toUpperCase()
}

/** Avatars of the other people on this board right now. Renders nothing when you are alone. */
export function PresenceAvatars() {
    const { data: session } = authClient.useSession()
    const users = usePresenceStore((state) => state.users)
    const others = users.filter((user) => user.userId !== session?.user?.id)
    if (others.length === 0) return null

    const shown = others.slice(0, MAX_SHOWN)
    const hidden = others.slice(MAX_SHOWN)

    return (
        <TooltipProvider>
            <div className="flex items-center -space-x-2" aria-label={`${others.length} other ${others.length === 1 ? "person" : "people"} on this board`}>
                {shown.map((user) => (
                    <Tooltip key={user.userId}>
                        <TooltipTrigger asChild>
                            <span
                                className={cn(
                                    "flex size-7 items-center justify-center rounded-full text-[11px] font-medium ring-2 ring-background",
                                    colorFor(user.userId),
                                )}
                            >
                                {initialsOf(user.name)}
                            </span>
                        </TooltipTrigger>
                        <TooltipContent>{user.noteId ? `${user.name} is editing a note` : `${user.name} is here`}</TooltipContent>
                    </Tooltip>
                ))}
                {hidden.length > 0 && (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <span className="flex size-7 items-center justify-center rounded-full bg-muted text-[11px] font-medium text-muted-foreground ring-2 ring-background">
                                +{hidden.length}
                            </span>
                        </TooltipTrigger>
                        <TooltipContent>{hidden.map((user) => user.name).join(", ")}</TooltipContent>
                    </Tooltip>
                )}
            </div>
        </TooltipProvider>
    )
}
