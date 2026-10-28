import api from "./instance"
import type { Task, CreateTaskInput, UpdateTaskInput, ReorderTaskInput } from "./types/tasks"

export type { Task, CreateTaskInput, UpdateTaskInput, ReorderTaskInput }

export const createTask = async (input: CreateTaskInput) => {
    const res = await api.post<{ data: Task }>("/tasks", input)
    return res.data.data
}

export const updateTask = async (id: string, input: UpdateTaskInput) => {
    const res = await api.put<{ data: Task }>(`/tasks/${id}`, input)
    return res.data.data
}

export const deleteTask = async (id: string) => {
    const res = await api.delete<{ data: Task }>(`/tasks/${id}`)
    return res.data.data
}

export const reorderTask = async (id: string, input: ReorderTaskInput) => {
    const res = await api.patch<{ data: Task }>(`/tasks/${id}/reorder`, input)
    return res.data.data
}
