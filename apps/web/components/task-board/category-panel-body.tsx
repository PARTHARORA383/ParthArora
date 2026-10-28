"use client"

import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { useBoardStore } from "@/lib/store/board-store"
import { useNotes } from "@/lib/axios/query/notes"
import { createNote, updateNote } from "@/lib/axios/notes"
import { createTask, updateTask as updateTaskApi } from "@/lib/axios/tasks"
import { NoteBlock } from "@/components/task-board/note-block"
import type { Category } from "@/lib/axios/types/category"
import type { NoteWithTasks } from "@/lib/axios/types/notes"

// Stable reference: a fresh `?? []` fallback on every render makes the
// zustand selector return a new value each time, which useSyncExternalStore
// treats as a change forever (infinite re-render loop).
const EMPTY_NOTES: NoteWithTasks[] = []

export function CategoryPanelBody({ category }: { category: Category }) {
    const notes = useBoardStore((state) => state.notesByCategoryId[category.id] ?? EMPTY_NOTES)
    const setNotesForCategory = useBoardStore((state) => state.setNotesForCategory)
    const addNote = useBoardStore((state) => state.addNote)
    const updateNoteInStore = useBoardStore((state) => state.updateNote)
    const addTask = useBoardStore((state) => state.addTask)
    const updateTaskInStore = useBoardStore((state) => state.updateTask)

    const { data } = useNotes(category.id)
    const [isCreatingNote, setIsCreatingNote] = useState(false)

    useEffect(() => {
        if (data) setNotesForCategory(category.id, data)
    }, [data, category.id, setNotesForCategory])

    const handleAddNote = async () => {
        setIsCreatingNote(true)
        try {
            const maxPosition = notes.reduce((max, note) => Math.max(max, note.position), 0)
            const note = await createNote({
                categoryId: category.id,
                title: "New Note",
                position: maxPosition + 1,
            })
            addNote({ ...note, tasks: [] })
        } finally {
            setIsCreatingNote(false)
        }
    }

    const handleTitleChange = async (noteId: string, title: string) => {
        updateNoteInStore(category.id, noteId, { title })

        try {
            await updateNote(noteId, { title })
        } catch {
            // Request failed: leave the optimistic value as is; a refetch would
            // correct it if the save actually failed server-side.
        }
    }

    const handleAddTask = async (noteId: string) => {
        const task = await createTask({ noteId, title: "New Task" })
        addTask(category.id, noteId, task)
    }

    const handleToggleTask = async (noteId: string, taskId: string, done: boolean) => {
        updateTaskInStore(category.id, noteId, taskId, { done })

        try {
            await updateTaskApi(taskId, { done })
        } catch {
            // Request failed: flip it back.
            updateTaskInStore(category.id, noteId, taskId, { done: !done })
        }
    }

    return (
        <div className="grid grid-cols-1 gap-3">
            {notes.map((note) => (
                <NoteBlock
                    key={note.id}
                    note={note}
                    onTitleChange={(title) => handleTitleChange(note.id, title)}
                    onAddTask={() => handleAddTask(note.id)}
                    onToggleTask={(taskId, done) => handleToggleTask(note.id, taskId, done)}
                />
            ))}

            <button
                type="button"
                onClick={handleAddNote}
                disabled={isCreatingNote}
                aria-label="Add note"
                className="flex aspect-square w-full items-center justify-center rounded-2xl border border-dashed text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
            >
                <Plus className="size-5" />
            </button>
        </div>
    )
}

export default CategoryPanelBody
