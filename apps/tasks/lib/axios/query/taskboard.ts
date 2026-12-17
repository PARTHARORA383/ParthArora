import { useMutation, useQuery } from "@tanstack/react-query"
import { getTaskboards, getTaskboard, createTaskboard, updateTaskboard, deleteTaskboard } from "@/lib/axios/taskboards"
import type { CreateTaskboardInput, UpdateTaskboardInput } from "@/lib/axios/taskboards"

export const taskboardKeys = {
    all: ["taskboards"] as const,
    detail: (id: string) => ["taskboards", id] as const,
}

export const useTaskboards = () =>
    useQuery({
        queryKey: taskboardKeys.all,
        queryFn: getTaskboards,
    })

export const useTaskboard = (id: string) =>
    useQuery({
        queryKey: taskboardKeys.detail(id),
        queryFn: () => getTaskboard(id),
        enabled: !!id,
    })

export const useCreateTaskboard = () =>
    useMutation({
        mutationFn: (input: CreateTaskboardInput) => createTaskboard(input),
    })

export const useUpdateTaskboard = () =>
    useMutation({
        mutationFn: ({ id, input }: { id: string; input: UpdateTaskboardInput }) => updateTaskboard(id, input),
    })

export const useDeleteTaskboard = () =>
    useMutation({
        mutationFn: (id: string) => deleteTaskboard(id),
    })
