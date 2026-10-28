import { useMutation, useQuery } from "@tanstack/react-query"
import { getCategories, createCategory, updateCategory, deleteCategory } from "@/lib/axios/category"
import type { CreateCategoryInput, UpdateCategoryInput } from "@/lib/axios/category"

export const categoryKeys = {
    all: ["categories"] as const,
}

export const useCategories = () =>
    useQuery({
        queryKey: categoryKeys.all,
        queryFn: getCategories,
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
