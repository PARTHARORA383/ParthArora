"use client"

import { useEffect, useRef } from "react"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { useBoardStore } from "@/lib/store/board-store"
import { useNotes, useUpdateNote, useDeleteNote } from "@/lib/axios/query/notes"
import { useCreateTask, useUpdateTask, useDeleteTask } from "@/lib/axios/query/tasks"
import { SortableNoteCard } from "./sortable-note-card"
import type { NotesTask } from "@/components/notes"
import type { Category } from "@/lib/axios/types/category"
import type { NoteWithTasks } from "@/lib/axios/types/notes"

// Stable reference: a fresh `?? []` fallback on every render makes the
// zustand selector return a new value each time, which useSyncExternalStore
// treats as a change forever (infinite re-render loop).
const EMPTY_NOTES: NoteWithTasks[] = []

export function CategoryPanelBody({ category }: { category: Category }) {
    // This array's order IS the display order — the notes DnD provider owns
    // reordering/reparenting it (optimistically, on drag), so it's rendered
    // as-is rather than re-sorted by `position` on every render.
    const notes = useBoardStore((state) => state.notesByCategoryId[category.id] ?? EMPTY_NOTES)
    const setNotesForCategory = useBoardStore((state) => state.setNotesForCategory)
    const updateNoteInStore = useBoardStore((state) => state.updateNote)
    const removeNoteInStore = useBoardStore((state) => state.removeNote)
    const addNoteInStore = useBoardStore((state) => state.addNote)
    const addTaskInStore = useBoardStore((state) => state.addTask)
    const updateTaskInStore = useBoardStore((state) => state.updateTask)
    const removeTaskInStore = useBoardStore((state) => state.removeTask)

    const { data } = useNotes(category.id)
    const { mutateAsync: updateNote } = useUpdateNote()
    const { mutateAsync: deleteNote } = useDeleteNote()
    const { mutateAsync: updateTask } = useUpdateTask()
    const { mutateAsync: createTask } = useCreateTask()
    const { mutateAsync: deleteTask } = useDeleteTask()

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

    // A row (still-unsaved or already-persisted) is gone from the note for
    // good — merged back via Backspace on an empty row, or part of a
    // multi-row selection cleared the same way. Deletes it server-side if it
    // was ever actually created there.
    const removeTask = async (noteId: string, taskId: string) => {
        if (unsavedTaskIds.current.has(taskId)) {
            // Never got a title, so it was never created server-side either —
            // nothing to clean up remotely.
            unsavedTaskIds.current.delete(taskId)
            return
        }

        const id = resolveTaskId(taskId)
        const task = notes.find((note) => note.id === noteId)?.tasks.find((candidate) => candidate.id === id)
        pendingTaskIds.current.delete(taskId)
        removeTaskInStore(category.id, noteId, id)

        try {
            await deleteTask(id)
        } catch {
            // Request failed: put it back.
            if (task) addTaskInStore(category.id, noteId, task)
        }
    }

    const handleTaskBack = (noteId: string, taskId: string) => {
        void removeTask(noteId, taskId)
    }

    const handleTasksRemoved = (noteId: string, taskIds: string[]) => {
        taskIds.forEach((taskId) => void removeTask(noteId, taskId))
    }

    return (
        <SortableContext items={notes.map((note) => note.id)} strategy={verticalListSortingStrategy}>
            <div className="grid grid-cols-1 gap-3">
                {notes.map((note) => (
                    <SortableNoteCard
                        key={note.id}
                        categoryId={category.id}
                        id={note.id}
                        title={note.title}
                        tasks={note.tasks}
                        onTitleChange={(title) => handleTitleChange(note.id, title)}
                        onTaskToggle={(taskId, done) => handleToggleTask(note.id, taskId, done)}
                        onTaskTitleChange={(taskId, title) => handleTaskTitleChange(note.id, taskId, title)}
                        onTaskEnter={handleTaskEnter}
                        onTaskBack={(taskId) => handleTaskBack(note.id, taskId)}
                        onTasksRemoved={(taskIds) => handleTasksRemoved(note.id, taskIds)}
                        onDelete={() => handleDeleteNote(note)}
                    />
                ))}
            </div>
        </SortableContext>
    )
}

export default CategoryPanelBody
