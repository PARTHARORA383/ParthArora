import api from "./instance"
import type { Category, CreateCategoryInput, UpdateCategoryInput } from "./types/category"

export type { Category, CreateCategoryInput, UpdateCategoryInput }

export const getCategories = async (taskboardId: string) => {
    const res = await api.get<{ data: Category[] }>("/category", { params: { taskboardId } })
    return res.data.data
}

export const createCategory = async (input: CreateCategoryInput) => {
    const res = await api.post<{ data: Category }>("/category", input)
    return res.data.data
}

export const updateCategory = async (id: string, input: UpdateCategoryInput) => {
    const res = await api.patch<{ data: Category }>(`/category/${id}`, input)
    return res.data.data
}

export const deleteCategory = async (id: string) => {
    const res = await api.delete<{ data: Category }>(`/category/${id}`)
    return res.data.data
}
