"use client"

import { createContext, useContext, type ReactNode } from "react"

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
