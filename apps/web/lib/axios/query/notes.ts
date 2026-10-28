import { useQuery } from "@tanstack/react-query"
import { getNotesByCategory } from "@/lib/axios/notes"

export const noteKeys = {
    byCategory: (categoryId: string) => ["notes", categoryId] as const,
}

export const useNotes = (categoryId: string) =>
    useQuery({
        queryKey: noteKeys.byCategory(categoryId),
        queryFn: () => getNotesByCategory(categoryId),
        enabled: !!categoryId,
    })
