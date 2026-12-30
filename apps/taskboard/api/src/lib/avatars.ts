// The built-in avatars a user can pick instead of their Google/GitHub picture ("Default").
// The key is what is stored (user.avatar); the pictures themselves live in the frontend
// (apps/taskboard/tasks/public/avatars/<key>.png), so the two lists must match.
export const AVATAR_KEYS = ["avatar-1", "avatar-2", "avatar-3", "avatar-4", "avatar-5", "avatar-6", "avatar-7", "avatar-8"] as const

export type AvatarKey = (typeof AVATAR_KEYS)[number]

export function isAvatarKey(value: unknown): value is AvatarKey {
  return typeof value === "string" && (AVATAR_KEYS as readonly string[]).includes(value)
}

/** "" or nothing means "use the default picture" (null); anything else must be a known avatar. */
export function normalizeAvatar(value: unknown): AvatarKey | null {
  if (value === undefined || value === null || value === "") return null
  if (!isAvatarKey(value)) throw new RangeError("Unknown avatar")
  return value
}
