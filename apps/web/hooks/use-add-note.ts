import { useState } from "react"
import { useBoardStore } from "@/lib/store/board-store"
import { createNote } from "@/lib/axios/notes"
import type { Category } from "@/lib/axios/types/category"

// Shared by the category header's "+" shortcut and the body's own "add note"
// tile, so both create a note the same way.
export function useAddNote(category: Category) {
    const notes = useBoardStore((state) => state.notesByCategoryId[category.id])
    const addNoteToStore = useBoardStore((state) => state.addNote)
    const [isCreating, setIsCreating] = useState(false)

    const addNote = async () => {
        setIsCreating(true)
        try {
            const maxPosition = (notes ?? []).reduce((max, note) => Math.max(max, note.position), 0)
            const note = await createNote({
                categoryId: category.id,
                title: "New Note",
                position: maxPosition + 1,
            })
            addNoteToStore({ ...note, tasks: [] })
        } finally {
            setIsCreating(false)
        }
    }

    return { addNote, isCreating }
}
