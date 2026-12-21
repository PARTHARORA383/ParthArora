import { create } from "zustand"
import type { PresenceUser } from "@/lib/realtime/types"

type PresenceState = {
    /** Everyone on the board right now, including the signed-in user. */
    users: PresenceUser[]
    setUsers: (users: PresenceUser[]) => void
    clear: () => void
}

export const usePresenceStore = create<PresenceState>((set) => ({
    users: [],
    setUsers: (users) => set({ users }),
    clear: () => set({ users: [] }),
}))
