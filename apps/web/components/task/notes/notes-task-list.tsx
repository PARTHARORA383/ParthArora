"use client"

import { useEffect, useRef, useState } from "react"
import type { CSSProperties, KeyboardEvent, Ref } from "react"
import { motion, useReducedMotion, type Transition } from "motion/react"
import { cn } from "@/lib/utils"
import { NotesText } from "./notes-text"
import type { NotesTextHandle } from "./notes-text"

const ACCENT_VAR = "--notes-task-accent"
const DEFAULT_ACCENT = "#FF5F2E"

const EASE_OUT = [0.22, 1, 0.36, 1] as const
const FILL: Transition = { duration: 0.24, ease: EASE_OUT }
const POP: Transition = { duration: 0.34, ease: EASE_OUT, times: [0, 0.4, 1] }
const TICK: Transition = { duration: 0.22, ease: EASE_OUT, delay: 0.06 }
const INSTANT: Transition = { duration: 0 }
const POP_SCALE = [1, 1.08, 1]
const RING_R = 11
const RING_DASH = `1 ${(2 * Math.PI * RING_R) / 13 - 1}`

function useTiming() {
    const reduced = useReducedMotion() ?? false
    return (transition: Transition) => (reduced ? INSTANT : transition)
}

// A host that persists tasks server-side will usually replace this id when
// its own onEnter handler saves the row; it only has to be unique locally
// until then. Exported so Notes can seed a brand-new note's first empty row
// the same way.
export function createLocalId() {
    return typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `local-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

/** The animated check circle, driven directly by `done` — no click handling of its own. */
export function NotesTaskCheck({ done, className }: { done: boolean; className?: string }) {
    const timing = useTiming()

    return (
        <motion.svg
            viewBox="0 0 24 24"
            aria-hidden
            className={cn("h-[21px] w-[21px] shrink-0 text-neutral-300", className)}
            initial={false}
            animate={{ scale: done ? POP_SCALE : 1 }}
            transition={done ? timing(POP) : INSTANT}
        >
            <motion.circle
                cx="12"
                cy="12"
                r={RING_R}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={RING_DASH}
                initial={false}
                animate={{ opacity: done ? 0 : 1 }}
                transition={timing(FILL)}
            />
            <motion.circle
                cx="12"
                cy="12"
                r="12"
                fill={`var(${ACCENT_VAR})`}
                style={{ transformBox: "view-box", transformOrigin: "12px 12px" }}
                initial={false}
                animate={{ scale: done ? 1 : 0 }}
                transition={timing(FILL)}
            />
            <motion.path
                d="M7.4 12.4 10.6 15.5 16.6 8.9"
                fill="none"
                stroke="white"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={false}
                animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
                transition={timing(TICK)}
            />
        </motion.svg>
    )
}

export type NotesTask = {
    id: string
    title: string
    done?: boolean
}

export type NotesTaskItemProps = {
    task: NotesTask
    accent?: string
    onToggle: (done: boolean) => void
    onTitleChange: (title: string) => void
    /** Enter in this row's title — committed first, no newline inserted. */
    onEnter?: () => void
    /** Backspace while this row's title is already empty. */
    onBack?: () => void
    /** Lets a list owner focus this row's title imperatively (e.g. after Enter). */
    textRef?: Ref<NotesTextHandle>
    /**
     * Shown (and gives the row something to click on) while the title is
     * empty — an empty title renders as an empty, effectively invisible and
     * unclickable element otherwise.
     */
    placeholder?: string
    className?: string
}

/** One row: only the circle toggles done — clicking the title just edits it. */
export function NotesTaskItem({
    task,
    accent = DEFAULT_ACCENT,
    onToggle,
    onTitleChange,
    onEnter,
    onBack,
    textRef,
    placeholder,
    className,
}: NotesTaskItemProps) {
    return (
        <div
            style={{ [ACCENT_VAR]: accent } as CSSProperties}
            className={cn("flex items-start gap-2.5", className)}
        >
            <button
                type="button"
                role="checkbox"
                aria-checked={!!task.done}
                aria-label={task.done ? "Mark task not done" : "Mark task done"}
                onClick={() => onToggle(!task.done)}
                className={`shrink-0 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(${ACCENT_VAR})] focus-visible:ring-offset-2`}
            >
                <NotesTaskCheck done={!!task.done} />
            </button>

            <NotesText
                ref={textRef}
                value={task.title}
                onChange={onTitleChange}
                onEnter={onEnter}
                onBack={onBack}
                placeholder={placeholder}
                formattingToolbar
                multiline
                aria-label="Task title"
                // "items-start" above keeps the circle pinned to the first line;
                // leading-[21px] matches the checkbox's own height so the two
                // line up there instead of centering on the whole wrapped block.
                className={cn(
                    "min-w-0 flex-1 text-[14px] leading-[21px] font-medium text-neutral-800 transition-colors",
                    task.done && "text-neutral-400 line-through decoration-neutral-400",
                )}
            />
        </div>
    )
}

export type NotesTaskListProps = {
    /** Controlled task list; omit to let the list manage its own state. */
    tasks?: NotesTask[]
    defaultTasks?: NotesTask[]
    accent?: string
    /** Fired with the whole list on any change. */
    onTasksChange?: (tasks: NotesTask[]) => void
    /** Fired for the one task that changed — handy for a per-task API call. */
    onToggle?: (taskId: string, done: boolean) => void
    onTaskTitleChange?: (taskId: string, title: string) => void
    /**
     * Fired after Enter has already inserted `newTask` right after
     * `afterTaskId` (or at the top, when `afterTaskId` is null) and moved
     * focus there. A host hangs an API call off this to persist the row.
     */
    onEnter?: (newTask: NotesTask, afterTaskId: string | null) => void
    /**
     * Fired after Backspace on an empty `taskId` has already removed that
     * row and moved focus to `previousTaskId`. Never fires for the first
     * row — there's nothing above it to merge into, so it's left in place
     * (empty) instead of being removed. A host deletes the row server-side
     * from here, if it was ever persisted.
     */
    onBack?: (taskId: string, previousTaskId: string) => void
    /**
     * Fired after a native text selection spanning two or more rows was
     * cleared by Backspace/Delete, with the ids of every row that was
     * removed. A host deletes each one server-side from here, if it was
     * ever persisted.
     */
    onRemoveSelected?: (taskIds: string[]) => void
    /** Placeholder for an empty row's title — also what makes it clickable at all. */
    placeholder?: string
    /** Focuses this task's title as soon as it mounts — e.g. a freshly-seeded empty row. */
    focusTaskId?: string
    className?: string
}

/** Self-contained — no store, no server calls. State lives here unless `tasks` is passed. */
export function NotesTaskList({
    tasks,
    defaultTasks = [],
    accent,
    onTasksChange,
    onToggle,
    onTaskTitleChange,
    onEnter,
    onBack,
    onRemoveSelected,
    placeholder = "Add a task",
    focusTaskId,
    className,
}: NotesTaskListProps) {
    const [own, setOwn] = useState(defaultTasks)
    const current = tasks ?? own

    // Imperative focus handles, keyed by task id, so Enter/Backspace can jump
    // to a sibling row without the rows themselves knowing about each other.
    const handles = useRef(new Map<string, NotesTextHandle>())
    // Each row's own list-item element, so a native text selection spanning
    // several of them can be mapped back to which tasks it actually covers.
    const itemEls = useRef(new Map<string, HTMLLIElement>())
    // Lazy-initialized from `focusTaskId` so a row seeded as already-focused
    // (e.g. a brand-new note's first empty task) is picked up on first mount,
    // the same way a row added via Enter is.
    const pendingFocusId = useRef<string | null>(focusTaskId ?? null)

    // Runs after the DOM commits, so a row added this render has already
    // mounted and registered its ref by the time this checks for it.
    useEffect(() => {
        if (!pendingFocusId.current) return
        const handle = handles.current.get(pendingFocusId.current)
        if (handle) {
            handle.focus()
            pendingFocusId.current = null
        }
    })

    // Takes an updater (not a precomputed array): Enter fires a rename and an
    // insert back to back in the same keydown handler, and both need to see
    // each other's result rather than each starting over from the `current`
    // this render closed over — setOwn(updater) is how React guarantees that.
    const commit = (updater: (prev: NotesTask[]) => NotesTask[]) => {
        if (tasks === undefined) {
            setOwn((prev) => {
                const next = updater(prev)
                onTasksChange?.(next)
                return next
            })
        } else {
            onTasksChange?.(updater(tasks))
        }
    }

    const toggle = (taskId: string, done: boolean) => {
        commit((prev) => prev.map((task) => (task.id === taskId ? { ...task, done } : task)))
        onToggle?.(taskId, done)
    }

    const rename = (taskId: string, title: string) => {
        commit((prev) => prev.map((task) => (task.id === taskId ? { ...task, title } : task)))
        onTaskTitleChange?.(taskId, title)
    }

    const addTaskAfter = (taskId: string) => {
        const newTask: NotesTask = { id: createLocalId(), title: "" }
        commit((prev) => {
            const index = prev.findIndex((task) => task.id === taskId)
            return [...prev.slice(0, index + 1), newTask, ...prev.slice(index + 1)]
        })
        pendingFocusId.current = newTask.id
        onEnter?.(newTask, taskId)
    }

    const goBack = (taskId: string) => {
        const index = current.findIndex((task) => task.id === taskId)
        // The very first row has nothing to merge back into — it stays put
        // (empty) rather than disappearing, so the note always keeps at
        // least one row to type into. Committed to "" locally (not through
        // `rename`/`onTaskTitleChange` — an empty title is never persisted)
        // rather than left untouched, so NotesText's own "resync from value"
        // effect doesn't see its old title again and revert the row's
        // display right back to it.
        if (index <= 0) {
            commit((prev) => prev.map((task) => (task.id === taskId ? { ...task, title: "" } : task)))
            return
        }

        const previous = current[index - 1]
        // Unlike a freshly-added row, the previous one is already mounted —
        // no need to wait for a render, just focus it now.
        handles.current.get(previous.id)?.focus()
        // The row only gets here empty (NotesText only fires onBack then),
        // so going back also drops it rather than leaving a dead blank row.
        commit((prev) => prev.filter((task) => task.id !== taskId))
        handles.current.delete(taskId)
        onBack?.(taskId, previous.id)
    }

    // A plain (unediting) row's title is rendered as real, selectable text —
    // click-dragging across several of them makes a normal browser text
    // selection spanning their elements. Backspace/Delete then reads that
    // selection back off the DOM to find out which rows it covers, and
    // removes all of them at once. A single row's own empty-row Backspace is
    // handled by `goBack` instead (that one has no selection to speak of).
    const handleListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
        if (event.key !== "Backspace" && event.key !== "Delete") return

        const selection = window.getSelection()
        if (!selection || selection.isCollapsed || selection.rangeCount === 0) return

        const range = selection.getRangeAt(0)
        const selectedIds = current
            .filter((task) => {
                const el = itemEls.current.get(task.id)
                return el && range.intersectsNode(el)
            })
            .map((task) => task.id)

        if (selectedIds.length < 2) return

        event.preventDefault()
        selection.removeAllRanges()
        selectedIds.forEach((id) => {
            handles.current.delete(id)
            itemEls.current.delete(id)
        })

        commit((prev) => {
            const remaining = prev.filter((task) => !selectedIds.includes(task.id))
            // Never leave the note with zero rows — same reasoning as
            // `goBack` keeping the first one in place.
            if (remaining.length > 0) return remaining
            const fresh: NotesTask = { id: createLocalId(), title: "" }
            pendingFocusId.current = fresh.id
            return [fresh]
        })
        onRemoveSelected?.(selectedIds)
    }

    return (
        <ul className={cn("flex flex-col gap-3", className)} onKeyDown={handleListKeyDown}>
            {current.map((task) => (
                <li
                    key={task.id}
                    ref={(el) => {
                        if (el) itemEls.current.set(task.id, el)
                        else itemEls.current.delete(task.id)
                    }}
                >
                    <NotesTaskItem
                        task={task}
                        accent={accent}
                        onToggle={(done) => toggle(task.id, done)}
                        onTitleChange={(title) => rename(task.id, title)}
                        onEnter={() => addTaskAfter(task.id)}
                        onBack={() => goBack(task.id)}
                        placeholder={placeholder}
                        textRef={(handle) => {
                            if (handle) handles.current.set(task.id, handle)
                            else handles.current.delete(task.id)
                        }}
                    />
                </li>
            ))}
        </ul>
    )
}

export default NotesTaskList
