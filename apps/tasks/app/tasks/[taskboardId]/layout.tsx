import { notFound } from "next/navigation"
import type { ReactNode } from "react"
import { TaskboardProvider } from "@/components/task/taskboard-context"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Wraps every page under /tasks/<taskboardId>, so the board's id stays inside this route. */
export default async function TaskboardLayout({
    children,
    params,
}: {
    children: ReactNode
    params: Promise<{ taskboardId: string }>
}) {
    const { taskboardId } = await params
    // The API only knows UUIDs, so anything else is a dead link, not a board to look up.
    if (!UUID.test(taskboardId)) notFound()

    return <TaskboardProvider taskboardId={taskboardId}>{children}</TaskboardProvider>
}
