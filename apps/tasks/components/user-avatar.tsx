"use client"

import { useState } from "react"
import { PresetAvatar, colorFor, initialsOf, isAvatarKey } from "@/lib/avatars"
import { cn } from "@/lib/utils"

export type AvatarUser = {
    id?: string
    name?: string | null
    email?: string | null
    /** The picture from the user's Google/GitHub account. */
    image?: string | null
    /** A built-in avatar the user picked. Wins over `image`. */
    avatar?: string | null
}

/**
 * A person's picture, round: their chosen built-in avatar, else the Google/GitHub picture, else
 * their initials. `ignoreChoice` shows the "Default" (Google/GitHub or initials) even if they picked another.
 */
export function UserAvatar({
    user,
    className,
    ignoreChoice = false,
}: {
    user: AvatarUser
    className?: string
    ignoreChoice?: boolean
}) {
    const [brokenImage, setBrokenImage] = useState<string | null>(null)
    const base = "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-medium"

    if (!ignoreChoice && isAvatarKey(user.avatar)) {
        return (
            <span className={cn(base, className)}>
                <PresetAvatar avatar={user.avatar} className="size-full" />
            </span>
        )
    }

    if (user.image && brokenImage !== user.image) {
        return (
            <span className={cn(base, className)}>
                {/* eslint-disable-next-line @next/next/no-img-element -- provider pictures come from many hosts */}
                <img
                    src={user.image}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="size-full object-cover"
                    onError={() => setBrokenImage(user.image ?? null)}
                />
            </span>
        )
    }

    const name = user.name || user.email || "?"
    return <span className={cn(base, colorFor(user.id ?? name), className)}>{initialsOf(name)}</span>
}
