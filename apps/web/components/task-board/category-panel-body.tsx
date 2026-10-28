"use client"

import { useEffect, useRef } from "react"
import { useBoardStore } from "@/lib/store/board-store"
import { useNotes, useUpdateNote, useDeleteNote, useReorderNote } from "@/lib/axios/query/notes"
import { useCreateTask, useUpdateTask } from "@/lib/axios/query/tasks"
import { useNotesDnd } from "./notes-dnd-context"
import { Notes } from "@/components/notes"
import type { NotesTask } from "@/components/notes"
import type { Category } from "@/lib/axios/types/category"
import type { NoteWithTasks } from "@/lib/axios/types/notes"

// Stable reference: a fresh `?? []` fallback on every render makes the
// zustand selector return a new value each time, which useSyncExternalStore
// treats as a change forever (infinite re-render loop).
const EMPTY_NOTES: NoteWithTasks[] = []

export function CategoryPanelBody({ category }: { category: Category }) {
    const notes = useBoardStore((state) => state.notesByCategoryId[category.id] ?? EMPTY_NOTES)
    const setNotesForCategory = useBoardStore((state) => state.setNotesForCategory)
    const updateNoteInStore = useBoardStore((state) => state.updateNote)
    const removeNoteInStore = useBoardStore((state) => state.removeNote)
    const addNoteInStore = useBoardStore((state) => state.addNote)
    const addTaskInStore = useBoardStore((state) => state.addTask)
    const updateTaskInStore = useBoardStore((state) => state.updateTask)

    const { data } = useNotes(category.id)
    const { mutateAsync: updateNote } = useUpdateNote()
    const { mutateAsync: deleteNote } = useDeleteNote()
    const { mutateAsync: reorderNote } = useReorderNote()
    const { mutateAsync: updateTask } = useUpdateTask()
    const { mutateAsync: createTask } = useCreateTask()
    const { getCategoryAtPoint, getCategoryContainer } = useNotesDnd()

    // Notes creates a task with a local-only id the instant Enter is
    // pressed, before this has a title to create it with server-side (and
    // before it even knows whether the row will get one — Backspace on a
    // still-empty row removes it again with nothing ever persisted). Local
    // ids waiting on their first real title live in `unsavedTaskIds`; once
    // created, `pendingTaskIds` maps that local id to the real one, since
    // Notes keeps using the local id for every toggle/rename after.
    const unsavedTaskIds = useRef(new Set<string>())
    const pendingTaskIds = useRef(new Map<string, string>())
    const resolveTaskId = (taskId: string) => pendingTaskIds.current.get(taskId) ?? taskId

    useEffect(() => {
        if (data) setNotesForCategory(category.id, data)
    }, [data, category.id, setNotesForCategory])

    const handleTitleChange = async (noteId: string, title: string) => {
        updateNoteInStore(category.id, noteId, { title })

        try {
            await updateNote({ id: noteId, input: { title } })
        } catch {
            // Request failed: leave the optimistic value as is; a refetch would
            // correct it if the save actually failed server-side.
        }
    }

    const handleToggleTask = async (noteId: string, taskId: string, done: boolean) => {
        const id = resolveTaskId(taskId)
        updateTaskInStore(category.id, noteId, id, { done })

        try {
            await updateTask({ id, input: { done } })
        } catch {
            // Request failed: flip it back.
            updateTaskInStore(category.id, noteId, id, { done: !done })
        }
    }

    const handleDeleteNote = async (note: NoteWithTasks) => {
        removeNoteInStore(category.id, note.id)

        try {
            await deleteNote(note.id)
        } catch {
            // Request failed: put it back.
            addNoteInStore(note)
        }
    }

    const handleTaskTitleChange = async (noteId: string, taskId: string, title: string) => {
        // First real title for a row that only exists locally so far: this is
        // the moment it actually gets created server-side (the API won't
        // accept an empty title, so it couldn't happen any earlier).
        if (unsavedTaskIds.current.has(taskId)) {
            unsavedTaskIds.current.delete(taskId)
            try {
                const task = await createTask({ noteId, title })
                pendingTaskIds.current.set(taskId, task.id)
                addTaskInStore(category.id, noteId, task)
            } catch {
                // Creation failed: the row stays local-only, so later edits to
                // it will keep failing quietly until the note is reloaded.
            }
            return
        }

        const id = resolveTaskId(taskId)
        updateTaskInStore(category.id, noteId, id, { title })

        try {
            await updateTask({ id, input: { title } })
        } catch {
            // Request failed: leave the optimistic value as is; a refetch would
            // correct it if the save actually failed server-side.
        }
    }

    // Notes has already inserted `newTask` (a local-only id, empty title)
    // and focused it by the time this runs. Nothing to persist yet — there's
    // no title, and the row may still be deleted empty via Backspace before
    // it ever gets one.
    const handleTaskEnter = (newTask: NotesTask) => {
        unsavedTaskIds.current.add(newTask.id)
    }

    const handleTaskBack = (taskId: string) => {
        // Never got a title, so it was never created server-side either —
        // nothing to clean up remotely.
        unsavedTaskIds.current.delete(taskId)
    }

    // Picked up from `category` and dropped somewhere — maybe just a new spot
    // in this same list, maybe a different category's list entirely. Figures
    // out where, computes the sibling gap to drop it into, and (per the
    // product's own rule) moves it to the new category first before ever
    // calling reorder, so reorder always runs scoped to the note's *current*
    // category.
    const handleNoteDragEnd = async (note: NoteWithTasks, point: { x: number; y: number }) => {
        const dropX = point.x - window.scrollX
        const dropY = point.y - window.scrollY
        const targetCategoryId = getCategoryAtPoint(dropX, dropY) ?? category.id

        const targetNotes = useBoardStore
            .getState()
            .notesByCategoryId[targetCategoryId]
            ?.filter((candidate) => candidate.id !== note.id)
            .sort((a, b) => a.position - b.position) ?? []

        const container = getCategoryContainer(targetCategoryId)
        let insertIndex = targetNotes.length
        if (container) {
            const siblingEls = Array.from(container.querySelectorAll<HTMLElement>("[data-note-id]")).filter(
                (el) => el.dataset.noteId !== note.id,
            )
            const foundIndex = siblingEls.findIndex((el) => {
                const rect = el.getBoundingClientRect()
                return dropY < rect.top + rect.height / 2
            })
            if (foundIndex !== -1) insertIndex = foundIndex
        }

        const prevPosition = targetNotes[insertIndex - 1]?.position
        const nextPosition = targetNotes[insertIndex]?.position

        try {
            if (targetCategoryId !== category.id) {
                await updateNote({ id: note.id, input: { categoryId: targetCategoryId } })
                removeNoteInStore(category.id, note.id)
                addNoteInStore({ ...note, categoryId: targetCategoryId })
            }

            const reordered = await reorderNote({ id: note.id, input: { prevPosition, nextPosition } })
            updateNoteInStore(targetCategoryId, note.id, { position: reordered.position })
        } catch {
            // Request failed: leave it where the optimistic move put it; a
            // refetch would correct it if the save actually failed server-side.
        }
    }

    const sortedNotes = [...notes].sort((a, b) => a.position - b.position)

    return (
        <div className="grid grid-cols-1 gap-3">
            {sortedNotes.map((note) => (
                <div key={note.id} data-note-id={note.id}>
                    <Notes
                        // Motion doesn't reset a dropped drag's offset on its
                        // own — without a position in the key, the note would
                        // render in its new list slot still visually shifted
                        // by however far it got dragged. Keying on position
                        // forces a fresh mount (offset back to zero) whenever
                        // a reorder actually lands.
                        key={`${note.id}:${note.position}`}
                        id={note.id}
                        title={note.title}
                        tasks={note.tasks}
                        draggable
                        onTitleChange={(title) => handleTitleChange(note.id, title)}
                        onTaskToggle={(taskId, done) => handleToggleTask(note.id, taskId, done)}
                        onTaskTitleChange={(taskId, title) => handleTaskTitleChange(note.id, taskId, title)}
                        onTaskEnter={handleTaskEnter}
                        onTaskBack={(taskId) => handleTaskBack(taskId)}
                        onDelete={() => handleDeleteNote(note)}
                        onDragEnd={(_event, info) => handleNoteDragEnd(note, info.point)}
                    />
                </div>
            ))}
        </div>
    )
}

export default CategoryPanelBody
