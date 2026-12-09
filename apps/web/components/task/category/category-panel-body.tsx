"use client"

import { useEffect } from "react"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { useBoardStore } from "@/lib/store/board-store"
import { useNotes, useUpdateNote, useDeleteNote } from "@/lib/axios/query/notes"
import { useNotesDebounce } from "../notes/use-notes-debounce"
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

    const { data } = useNotes(category.id)
    const { mutateAsync: updateNote } = useUpdateNote()
    const { mutateAsync: deleteNote } = useDeleteNote()

    // Every keystroke in the editor fires onChange — persist that on a
    // delay rather than on every single one.
    const { debounced: persistContent } = useNotesDebounce(
        (noteId: string, content: string) => void updateNote({ id: noteId, input: { content } }),
        500,
    )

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

    const handleContentChange = (noteId: string, content: string) => {
        updateNoteInStore(category.id, noteId, { content })
        persistContent(noteId, content)
    }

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

    return (
        <SortableContext items={notes.map((note) => note.id)} strategy={verticalListSortingStrategy}>
            <div className="grid grid-cols-1 gap-3">
                {notes.map((note) => (
                    <SortableNoteCard
                        key={note.id}
                        categoryId={category.id}
                        id={note.id}
                        title={note.title}
                        content={note.content ?? ""}
                        deadline={note.deadline}
                        onTitleChange={(title) => handleTitleChange(note.id, title)}
                        onContentChange={(content) => handleContentChange(note.id, content)}
                        onDeadlineChange={(deadline) => handleDeadlineChange(note.id, deadline)}
                        onDelete={() => handleDeleteNote(note)}
                    />
                ))}
            </div>
        </SortableContext>
    )
}

export default CategoryPanelBody
