import api from "./instance"
import type { Note, NoteTaskInput, CreateNoteInput, UpdateNoteInput } from "./types/notes"

export type { Note, NoteTaskInput, CreateNoteInput, UpdateNoteInput }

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
