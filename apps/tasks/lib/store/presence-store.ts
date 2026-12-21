import { create } from "zustand"
import type { PresenceUser } from "@/lib/realtime/types"

type PresenceState = {
    /** Everyone on the board right now, including the signed-in user. */
    users: PresenceUser[]
    /** The signed-in user, so "someone else is editing" can leave out your own tabs. */
    selfId: string | null
    setSelfId: (id: string | null) => void
    setUsers: (users: PresenceUser[]) => void
    clear: () => void
}

export const usePresenceStore = create<PresenceState>((set) => ({
    users: [],
    selfId: null,
    setSelfId: (selfId) => set({ selfId }),
    setUsers: (users) => set({ users }),
    clear: () => set({ users: [] }),
}))
