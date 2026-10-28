"use client"

import { useEffect, useMemo, useState } from "react"
import { cn } from "@/lib/utils"
import { NotesHeader } from "./notes-header"
import { NotesBody } from "./notes-body"
import { createLocalId } from "./notes-task-list"
import type { NotesTask } from "./notes-task-list"

export type { NotesTask }

export type NotesProps = {
    /** Seed values — state lives inside this component from then on, no store required. */
    id: string
    title: string
    tasks: NotesTask[]
    accent?: string
    /** All optional: wire these up only if a host app needs to persist changes. */
    onTitleChange?: (title: string) => void
    onTasksChange?: (tasks: NotesTask[]) => void
    onTaskToggle?: (taskId: string, done: boolean) => void
    onTaskTitleChange?: (taskId: string, title: string) => void
    /** Enter on a task row already inserted `newTask` and focused it; hang persistence off this. */
    onTaskEnter?: (newTask: NotesTask, afterTaskId: string | null) => void
    /** Backspace on an already-empty task row already moved focus back. Never fires for the first row. */
    onTaskBack?: (taskId: string, previousTaskId: string) => void
    /** A text selection spanning several rows was cleared by Backspace/Delete — these ids were removed. */
    onTasksRemoved?: (taskIds: string[]) => void
    onDelete?: () => void
    /**
     * Spread onto the grab handle button — e.g. a drag-and-drop library's own
     * attributes and event listeners. This component doesn't do any dragging
     * itself; a host wires up whatever DnD system it wants and just hands the
     * handle its props. Omit to render without a grab handle.
     */
    dragHandleProps?: Record<string, unknown>
    className?: string
}

/**
 * A self-contained sticky note: title + a checkable, markdown-aware task
 * list. Owns its own state (title, tasks) so it can be dropped into any
 * project — a host only needs to pass the initial `id`/`title`/`tasks` and,
 * optionally, listen for changes to persist them somewhere.
 */
export function Notes({
    id,
    title: initialTitle,
    tasks,
    accent,
    onTitleChange,
    onTasksChange,
    onTaskToggle,
    onTaskTitleChange,
    onTaskEnter,
    onTaskBack,
    onTasksRemoved,
    onDelete,
    dragHandleProps,
    className,
}: NotesProps) {
    const [title, setTitle] = useState(initialTitle)

    // A different note was loaded (new `id`): resync from the fresh seed.
    useEffect(() => {
        setTitle(initialTitle)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id])

    // A brand-new note starts with one empty, untitled row ready to type
    // into — without it there'd be no row to even press Enter from. Recomputed
    // only when `id` changes, matching NotesBody's own key={id} remount below.
    const seededTasks = useMemo<NotesTask[]>(
        () => (tasks.length > 0 ? tasks : [{ id: createLocalId(), title: "" }]),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [id],
    )

    // Mirrors a real Enter: the host's onTaskEnter (e.g. to create the row
    // server-side once it gets a title) fires for this seeded row exactly
    // like it would for one the user added themselves.
    useEffect(() => {
        if (tasks.length === 0) onTaskEnter?.(seededTasks[0], null)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id])

    const handleTitleChange = (value: string) => {
        setTitle(value)
        onTitleChange?.(value)
    }

    return (
        <div
            className={cn(
                // min-h, not aspect-square: a near-square floor for an empty
                // note, but it still grows past that with its tasks. A fixed
                // solid light yellow in both themes — a sticky note, not a
                // dark-mode-aware surface.
                "group/notes relative flex w-full min-h-52 flex-col gap-3 rounded-md bg-[#FFF3B0] p-3 pb-6",
                className,
            )}
        >
            <NotesHeader
                title={title}
                onTitleChange={handleTitleChange}
                onDelete={onDelete}
                dragHandleProps={dragHandleProps}
            />

            <NotesBody
                key={id}
                defaultTasks={seededTasks}
                // Only the seeded row (never a loaded one) should grab focus
                // the instant this note mounts.
                focusTaskId={tasks.length === 0 ? seededTasks[0].id : undefined}
                accent={accent}
                onTasksChange={onTasksChange}
                onToggle={onTaskToggle}
                onTaskTitleChange={onTaskTitleChange}
                onEnter={onTaskEnter}
                onBack={onTaskBack}
                onRemoveSelected={onTasksRemoved}
            />
        </div>
    )
}

export default Notes
