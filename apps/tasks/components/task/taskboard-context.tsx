"use client"

import { createContext, useContext, type ReactNode } from "react"
import { useTaskboard } from "@/lib/axios/query/taskboard"
import type { Permission, Role } from "@/lib/axios/types/taskboard"

const TaskboardIdContext = createContext<string | null>(null)

/** Makes the id of the taskboard in the URL available to everything inside the board page. */
export function TaskboardProvider({ taskboardId, children }: { taskboardId: string; children: ReactNode }) {
    return <TaskboardIdContext.Provider value={taskboardId}>{children}</TaskboardIdContext.Provider>
}

export function useTaskboardId() {
    const id = useContext(TaskboardIdContext)
    if (!id) throw new Error("useTaskboardId must be used inside a taskboard page")
    return id
}

/**
 * The signed-in user's role on the open taskboard, and what it allows. Until the board has loaded
 * nothing is allowed, so the page starts read-only and unlocks. The server enforces every rule
 * regardless; this only decides which controls to show.
 */
export function useTaskboardAccess() {
    const taskboardId = useTaskboardId()
    const { data } = useTaskboard(taskboardId)
    const role: Role | null = data?.role ?? null
    const permissions = data?.permissions
    return {
        role,
        can: (permission: Permission) => !!permissions?.includes(permission),
    }
}
