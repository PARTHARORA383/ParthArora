"use client"

import { useEffect } from "react"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { useBoardStore } from "@/lib/store/board-store"
import { useNotes, useUpdateNote, useDeleteNote } from "@/lib/axios/query/notes"
import { SortableNoteCard } from "../notes/sortable-note-card"
import type { Category } from "@/lib/axios/types/category"
import type { Note } from "@/lib/axios/types/notes"

// Stable reference: a fresh `?? []` fallback on every render makes the
// zustand selector return a new value each time, which useSyncExternalStore
// treats as a change forever (infinite re-render loop).
const EMPTY_NOTES: Note[] = []

export function CategoryPanelBody({ category }: { category: Category }) {
    // This array's order IS the display order — the notes DnD provider owns
    // reordering/reparenting it (optimistically, on drag), so it's rendered
    // as-is rather than re-sorted by `position` on every render.
    const notes = useBoardStore((state) => state.notesByCategoryId[category.id] ?? EMPTY_NOTES)
    const setNotesForCategory = useBoardStore((state) => state.setNotesForCategory)
    const updateNoteInStore = useBoardStore((state) => state.updateNote)
    const removeNoteInStore = useBoardStore((state) => state.removeNote)
    const addNoteInStore = useBoardStore((state) => state.addNote)
    const openNoteEditor = useBoardStore((state) => state.openNoteEditor)

    const { data } = useNotes(category.id)
    const { mutateAsync: updateNote } = useUpdateNote()
    const { mutateAsync: deleteNote } = useDeleteNote()

    useEffect(() => {
        if (data) setNotesForCategory(category.id, data)
    }, [data, category.id, setNotesForCategory])

    const handleDeadlineChange = async (noteId: string, deadline: string | null) => {
        const previous = notes.find((note) => note.id === noteId)?.deadline ?? null
        updateNoteInStore(category.id, noteId, { deadline })

        try {
            await updateNote({ id: noteId, input: { deadline } })
        } catch {
            // Request failed: put the previous value back.
            updateNoteInStore(category.id, noteId, { deadline: previous })
        }
    }

    const handleDeleteNote = async (note: Note) => {
        removeNoteInStore(category.id, note.id)

        try {
            await deleteNote(note.id)
        } catch {
            // Request failed: put it back.
            addNoteInStore(note)
        }
    }

    const handleDoneChange = async (noteId: string, done: boolean) => {
        const previous = notes.find((note) => note.id === noteId)?.done ?? false
        updateNoteInStore(category.id, noteId, { done })

        try {
            await updateNote({ id: noteId, input: { done } })
        } catch {
            // Request failed: put the previous value back.
            updateNoteInStore(category.id, noteId, { done: previous })
        }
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
                        content={note.content}
                        deadline={note.deadline}
                        done={note.done}
                        onOpen={() => openNoteEditor(note)}
                        onDeadlineChange={(deadline) => handleDeadlineChange(note.id, deadline)}
                        onDoneChange={(done) => handleDoneChange(note.id, done)}
                        onDelete={() => handleDeleteNote(note)}
                    />
                ))}
            </div>
        </SortableContext>
    )
}

export default CategoryPanelBody
