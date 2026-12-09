import api from "./instance"
import type { Note, CreateNoteInput, UpdateNoteInput, ReorderNoteInput } from "./types/notes"

export type { Note, CreateNoteInput, UpdateNoteInput, ReorderNoteInput }

export const getNotesByCategory = async (categoryId: string) => {
    const res = await api.get<{ data: Note[] }>(`/notes/${categoryId}`)
    return res.data.data
}

export const createNote = async (input: CreateNoteInput) => {
    const res = await api.post<{ data: Note }>("/notes", input)
    return res.data.data
}

export const updateNote = async (id: string, input: UpdateNoteInput) => {
    const res = await api.put<{ data: Note }>(`/notes/${id}`, input)
    return res.data.data
}

export const deleteNote = async (id: string) => {
    const res = await api.delete<{ data: Note }>(`/notes/${id}`)
    return res.data.data
}

export const reorderNote = async (id: string, input: ReorderNoteInput) => {
    const res = await api.patch<{ data: Note }>(`/notes/${id}/reorder`, input)
    return res.data.data
}
