import { useMutation, useQuery } from "@tanstack/react-query"
import { getNotesByCategory, createNote, updateNote, deleteNote, reorderNote } from "@/lib/axios/notes"
import type { CreateNoteInput, UpdateNoteInput, ReorderNoteInput } from "@/lib/axios/notes"

export const noteKeys = {
    byCategory: (categoryId: string) => ["notes", categoryId] as const,
}

export const useNotes = (categoryId: string) =>
    useQuery({
        queryKey: noteKeys.byCategory(categoryId),
        queryFn: () => getNotesByCategory(categoryId),
        enabled: !!categoryId,
    })

export const useCreateNote = () =>
    useMutation({
        mutationFn: (input: CreateNoteInput) => createNote(input),
    })

export const useUpdateNote = () =>
    useMutation({
        mutationFn: ({ id, input }: { id: string; input: UpdateNoteInput }) => updateNote(id, input),
    })

export const useDeleteNote = () =>
    useMutation({
        mutationFn: (id: string) => deleteNote(id),
    })

export const useReorderNote = () =>
    useMutation({
        mutationFn: ({ id, input }: { id: string; input: ReorderNoteInput }) => reorderNote(id, input),
    })
