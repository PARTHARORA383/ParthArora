import { useMutation } from "@tanstack/react-query"
import { createTask, updateTask, reorderTask } from "@/lib/axios/tasks"
import type { CreateTaskInput, UpdateTaskInput, ReorderTaskInput } from "@/lib/axios/tasks"

export const useCreateTask = () =>
    useMutation({
        mutationFn: (input: CreateTaskInput) => createTask(input),
    })

export const useUpdateTask = () =>
    useMutation({
        mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) => updateTask(id, input),
    })

export const useReorderTask = () =>
    useMutation({
        mutationFn: ({ id, input }: { id: string; input: ReorderTaskInput }) => reorderTask(id, input),
    })
