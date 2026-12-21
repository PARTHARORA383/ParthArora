import { useId, type ReactNode } from "react"

// Built-in avatars a user can pick instead of their Google/GitHub picture ("Default").
// The keys must match apps/api/src/lib/avatars.ts, which validates what is saved.

export const AVATAR_KEYS = ["sunrise", "ocean", "forest", "berry", "dusk", "mint", "ember", "slate"] as const
export type AvatarKey = (typeof AVATAR_KEYS)[number]

export function isAvatarKey(value: unknown): value is AvatarKey {
    return typeof value === "string" && (AVATAR_KEYS as readonly string[]).includes(value)
}

type Art = { from: string; to: string; shapes: ReactNode }

const ARTS: Record<AvatarKey, Art> = {
    sunrise: {
        from: "#fcd34d",
        to: "#fb7185",
        shapes: <circle cx="20" cy="30" r="10" fill="#fff7ed" opacity="0.9" />,
    },
    ocean: {
        from: "#38bdf8",
        to: "#1d4ed8",
        shapes: (
            <>
                <path d="M0 24 Q5 19 10 24 T20 24 T30 24 T40 24 V40 H0Z" fill="#e0f2fe" opacity="0.55" />
                <path d="M0 31 Q5 26 10 31 T20 31 T30 31 T40 31 V40 H0Z" fill="#e0f2fe" opacity="0.75" />
            </>
        ),
    },
    forest: {
        from: "#86efac",
        to: "#15803d",
        shapes: (
            <>
                <path d="M12 32 L20 14 L28 32Z" fill="#dcfce7" opacity="0.85" />
                <path d="M4 34 L10 22 L16 34Z" fill="#dcfce7" opacity="0.55" />
                <path d="M24 34 L30 20 L36 34Z" fill="#dcfce7" opacity="0.55" />
            </>
        ),
    },
    berry: {
        from: "#f0abfc",
        to: "#7e22ce",
        shapes: (
            <>
                <circle cx="14" cy="16" r="5" fill="#fdf4ff" opacity="0.85" />
                <circle cx="27" cy="22" r="7" fill="#fdf4ff" opacity="0.6" />
                <circle cx="15" cy="31" r="3.5" fill="#fdf4ff" opacity="0.8" />
            </>
        ),
    },
    dusk: {
        from: "#6366f1",
        to: "#fb923c",
        shapes: (
            <>
                <circle cx="26" cy="15" r="6" fill="#fef9c3" />
                <circle cx="29" cy="13" r="5" fill="#6366f1" opacity="0.55" />
            </>
        ),
    },
    mint: {
        from: "#5eead4",
        to: "#047857",
        shapes: <path d="M20 8 C32 14 32 28 20 34 C8 28 8 14 20 8Z" fill="#ecfdf5" opacity="0.8" />,
    },
    ember: {
        from: "#fbbf24",
        to: "#dc2626",
        shapes: <path d="M20 8 C26 16 30 20 28 27 C26 33 14 33 12 27 C10 21 16 18 20 8Z" fill="#fff7ed" opacity="0.85" />,
    },
    slate: {
        from: "#94a3b8",
        to: "#334155",
        shapes: (
            <>
                <rect x="-4" y="12" width="48" height="4" fill="#f1f5f9" opacity="0.35" transform="rotate(-20 20 20)" />
                <rect x="-4" y="21" width="48" height="4" fill="#f1f5f9" opacity="0.5" transform="rotate(-20 20 20)" />
                <rect x="-4" y="30" width="48" height="4" fill="#f1f5f9" opacity="0.35" transform="rotate(-20 20 20)" />
            </>
        ),
    },
}

export const AVATAR_LABELS: Record<AvatarKey, string> = {
    sunrise: "Sunrise",
    ocean: "Ocean",
    forest: "Forest",
    berry: "Berry",
    dusk: "Dusk",
    mint: "Mint",
    ember: "Ember",
    slate: "Slate",
}

/** A built-in avatar, drawn as an SVG that fills its container (make the container round). */
export function PresetAvatar({ avatar, className }: { avatar: AvatarKey; className?: string }) {
    const id = useId()
    const art = ARTS[avatar]
    return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden>
            <defs>
                <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor={art.from} />
                    <stop offset="1" stopColor={art.to} />
                </linearGradient>
            </defs>
            <rect width="40" height="40" fill={`url(#${id})`} />
            {art.shapes}
        </svg>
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
