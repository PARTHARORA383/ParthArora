import { useMutation, useQuery } from "@tanstack/react-query"
import { getCategories, createCategory, updateCategory, deleteCategory } from "@/lib/axios/category"
import type { CreateCategoryInput, UpdateCategoryInput } from "@/lib/axios/category"

export const categoryKeys = {
    // The prefix of every categories query: invalidating it refreshes whichever taskboard is open.
    all: ["categories"] as const,
    byTaskboard: (taskboardId: string) => ["categories", taskboardId] as const,
}

export const useCategories = (taskboardId: string) =>
    useQuery({
        queryKey: categoryKeys.byTaskboard(taskboardId),
        queryFn: () => getCategories(taskboardId),
        enabled: !!taskboardId,
    })

export const useCreateCategory = () =>
    useMutation({
        mutationFn: (input: CreateCategoryInput) => createCategory(input),
    })

export const useUpdateCategory = () =>
    useMutation({
        mutationFn: ({ id, input }: { id: string; input: UpdateCategoryInput }) => updateCategory(id, input),
    })

export const useDeleteCategory = () =>
    useMutation({
        mutationFn: (id: string) => deleteCategory(id),
    })
