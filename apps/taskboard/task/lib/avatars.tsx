// Built-in avatars a user can pick instead of their Google/GitHub picture ("Default").
// The keys must match apps/taskboard/api/src/lib/avatars.ts, which validates what is saved.

export const AVATAR_KEYS = ["avatar-1", "avatar-2", "avatar-3", "avatar-4", "avatar-5", "avatar-6", "avatar-7", "avatar-8"] as const
export type AvatarKey = (typeof AVATAR_KEYS)[number]

export function isAvatarKey(value: unknown): value is AvatarKey {
    return typeof value === "string" && (AVATAR_KEYS as readonly string[]).includes(value)
}

/** The picture for a key lives in public/avatars/<key>.png. */
export const avatarSrc = (key: AvatarKey) => `/avatars/${key}.png`

export const AVATAR_LABELS: Record<AvatarKey, string> = {
    "avatar-1": "Avatar 1",
    "avatar-2": "Avatar 2",
    "avatar-3": "Avatar 3",
    "avatar-4": "Avatar 4",
    "avatar-5": "Avatar 5",
    "avatar-6": "Avatar 6",
    "avatar-7": "Avatar 7",
    "avatar-8": "Avatar 8",
}

/** A built-in avatar picture that fills its container (make the container round). */
export function PresetAvatar({ avatar, className }: { avatar: AvatarKey; className?: string }) {
    return (
        // eslint-disable-next-line @next/next/no-img-element -- small static pictures
        <img src={avatarSrc(avatar)} alt="" className={`${className ?? ""} object-cover`} draggable={false} />
    )
}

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
