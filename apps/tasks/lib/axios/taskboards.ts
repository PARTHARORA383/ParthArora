import api from "./instance"
import type { Taskboard, CreateTaskboardInput, UpdateTaskboardInput } from "./types/taskboard"

export type { Taskboard, CreateTaskboardInput, UpdateTaskboardInput }

export const getTaskboards = async () => {
    const res = await api.get<{ data: Taskboard[] }>("/taskboards")
    return res.data.data
}

export const getTaskboard = async (id: string) => {
    const res = await api.get<{ data: Taskboard }>(`/taskboards/${id}`)
    return res.data.data
}

export const createTaskboard = async (input: CreateTaskboardInput) => {
    const res = await api.post<{ data: Taskboard }>("/taskboards", input)
    return res.data.data
}

export const updateTaskboard = async (id: string, input: UpdateTaskboardInput) => {
    const res = await api.patch<{ data: Taskboard }>(`/taskboards/${id}`, input)
    return res.data.data
}

export const deleteTaskboard = async (id: string) => {
    const res = await api.delete<{ data: Taskboard }>(`/taskboards/${id}`)
    return res.data.data
}
