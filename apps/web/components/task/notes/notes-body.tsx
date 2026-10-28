"use client"

import { cn } from "@/lib/utils"
import { NotesTaskList } from "./notes-task-list"
import type { NotesTask, NotesTaskListProps } from "./notes-task-list"

export type { NotesTask }

export type NotesBodyProps = NotesTaskListProps & {
    className?: string
}

/** Grows with its tasks — no fixed/aspect height, no internal scroll. */
export function NotesBody({ className, ...taskListProps }: NotesBodyProps) {
    return (
        <div className={cn("flex flex-col", className)}>
            <NotesTaskList {...taskListProps} />
        </div>
    )
}

export default NotesBody
