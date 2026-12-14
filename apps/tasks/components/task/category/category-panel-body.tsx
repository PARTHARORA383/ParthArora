"use client"

import { useEffect } from "react"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { toast } from "sonner"
import { useBoardStore } from "@/lib/store/board-store"
import { getApiErrorMessage } from "@/lib/axios/error"
import { queryClient } from "@/lib/axios/query/query-client"
import { noteKeys, useNotes, useUpdateNote } from "@/lib/axios/query/notes"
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
    const openNoteEditor = useBoardStore((state) => state.openNoteEditor)

    const { data } = useNotes(category.id)
    const { mutateAsync: updateNote } = useUpdateNote()

    useEffect(() => {
        if (data) setNotesForCategory(category.id, data)
    }, [data, category.id, setNotesForCategory])

    const handleDoneChange = async (noteId: string, done: boolean) => {
        const previous = notes.find((note) => note.id === noteId)?.done ?? false
        updateNoteInStore(category.id, noteId, { done })

        try {
            await updateNote({ id: noteId, input: { done } })
            await queryClient.invalidateQueries({ queryKey: noteKeys.byCategory(category.id) })
        } catch (err) {
            // Request failed: put the previous value back.
            updateNoteInStore(category.id, noteId, { done: previous })
            toast.error(getApiErrorMessage(err, "Failed to update note"))
        }
    }

    return (
        <SortableContext items={notes.map((note) => note.id)} strategy={verticalListSortingStrategy}>
            <div className="grid grid-cols-1 gap-3 no-scrollbar">
                {notes.map((note) => (
                    <SortableNoteCard
                        key={note.id}
                        categoryId={category.id}
                        id={note.id}
                        title={note.title}
                        content={note.content}
                        done={note.done}
                        onOpen={() => openNoteEditor(note)}
                        onDoneChange={(done) => handleDoneChange(note.id, done)}
                    />
                ))}
            </div>
        </SortableContext>
    )
}

export default CategoryPanelBody
