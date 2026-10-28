"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { ComponentProps, PointerEvent as ReactPointerEvent } from "react"
import { motion, useDragControls } from "motion/react"
import { cn } from "@/lib/utils"
import { NotesHeader } from "./notes-header"
import { NotesBody } from "./notes-body"
import { createLocalId } from "./notes-task-list"
import type { NotesTask } from "./notes-task-list"

export type { NotesTask }

type MotionDivProps = ComponentProps<typeof motion.div>

// How long a press has to hold still before it turns into a drag, and how
// far it's allowed to drift in that window before being treated as a click/
// scroll/selection instead.
const HOLD_MS = 350
const HOLD_SLOP_PX = 6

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
    /** Backspace on an already-empty task row already moved focus back. */
    onTaskBack?: (taskId: string, previousTaskId: string | null) => void
    onDelete?: () => void
    /**
     * Holding a press anywhere on the note (no drag icon, no hover styling)
     * picks it up and starts dragging it — the cursor only switches to a
     * "grabbing" hand once that actually happens. A quick click or tap still
     * reaches the text, checkboxes, or delete button underneath as normal.
     */
    draggable?: boolean
    /**
     * Bounds where the note can be dragged — a ref to the scrollable/canvas
     * container to drag within, or an explicit `{top, left, right, bottom}`
     * box. Passed straight through to Motion's `dragConstraints`; omit to
     * drag anywhere in the DOM. No effect unless `draggable` is set.
     */
    dragConstraints?: MotionDivProps["dragConstraints"]
    onDragStart?: MotionDivProps["onDragStart"]
    /** Fires continuously while dragging — e.g. to live-preview a reorder. */
    onDrag?: MotionDivProps["onDrag"]
    onDragEnd?: MotionDivProps["onDragEnd"]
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
    onDelete,
    draggable = false,
    dragConstraints,
    onDragStart,
    onDrag,
    onDragEnd,
    className,
}: NotesProps) {
    const [title, setTitle] = useState(initialTitle)
    const [isDragging, setIsDragging] = useState(false)
    const dragControls = useDragControls()
    const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
    const holdOrigin = useRef<{ x: number; y: number } | null>(null)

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

    useEffect(() => {
        return () => {
            if (holdTimer.current) clearTimeout(holdTimer.current)
        }
    }, [])

    const handleTitleChange = (value: string) => {
        setTitle(value)
        onTitleChange?.(value)
    }

    const cancelHold = () => {
        if (holdTimer.current) {
            clearTimeout(holdTimer.current)
            holdTimer.current = null
        }
        holdOrigin.current = null
    }

    // Arms a drag after HOLD_MS of holding still, rather than starting
    // immediately — a plain click/tap on the text, a checkbox, or delete
    // underneath is over well before that, so it goes through untouched.
    const handlePointerDown = (event: ReactPointerEvent) => {
        if (!draggable) return
        cancelHold()
        holdOrigin.current = { x: event.clientX, y: event.clientY }
        holdTimer.current = setTimeout(() => {
            holdTimer.current = null
            dragControls.start(event)
        }, HOLD_MS)
    }

    const handlePointerMove = (event: ReactPointerEvent) => {
        if (!holdOrigin.current) return
        const dx = event.clientX - holdOrigin.current.x
        const dy = event.clientY - holdOrigin.current.y
        if (Math.hypot(dx, dy) > HOLD_SLOP_PX) cancelHold()
    }

    return (
        <motion.div
            className={cn(
                // min-h, not aspect-square: a near-square floor for an empty
                // note, but it still grows past that with its tasks. A fixed
                // solid light yellow in both themes — a sticky note, not a
                // dark-mode-aware surface.
                "group/notes relative flex w-full min-h-52 flex-col gap-3 rounded-2xl bg-[#FFF3B0] p-3",
                // Only once the hold has actually turned into a drag — not on
                // hover or a plain click — does the cursor say so.
                isDragging && "cursor-grabbing",
                className,
            )}
            drag={draggable}
            // Position-only layout animation: lets the *other* notes glide
            // smoothly into place when a drag reorders them, without fighting
            // the actively-dragged instance's own drag-driven position.
            layout={draggable ? "position" : undefined}
            transition={{ type: "spring", stiffness: 500, damping: 40 }}
            // Motion never starts the drag itself on a press — handlePointerDown
            // above does, and only after the hold delay — so cursor/hover stay
            // whatever the content underneath would normally show. The grab
            // icon (passed to NotesHeader below) bypasses the hold entirely.
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={dragConstraints}
            dragElastic={0.12}
            dragMomentum={false}
            whileDrag={{ scale: 1.03, zIndex: 50, boxShadow: "0 16px 32px rgba(0,0,0,0.28)" }}
            onDragStart={(event, info) => {
                setIsDragging(true)
                onDragStart?.(event, info)
            }}
            onDrag={onDrag}
            onDragEnd={(event, info) => {
                setIsDragging(false)
                onDragEnd?.(event, info)
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={cancelHold}
            onPointerLeave={cancelHold}
        >
            <NotesHeader
                title={title}
                onTitleChange={handleTitleChange}
                onDelete={onDelete}
                onGrabPointerDown={draggable ? (event) => dragControls.start(event) : undefined}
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
            />
        </motion.div>
    )
}

export default Notes
