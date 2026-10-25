import z from "zod"

const taskFieldsSchema = z.object({
    noteId: z.string(),
    title: z.string().min(1, "Title is required"),
    done: z.boolean().optional(),
    deadline: z.iso.datetime().nullable().optional(),
})

const createTaskSchema = taskFieldsSchema

const updateTaskSchema = taskFieldsSchema.partial()

const reorderTaskSchema = z.object({
    prevPosition: z.number().optional(),
    nextPosition: z.number().optional(),
})

type createTaskInput = z.infer<typeof createTaskSchema>
type updateTaskInput = z.infer<typeof updateTaskSchema>
type reorderTaskInput = z.infer<typeof reorderTaskSchema>

export {
    createTaskSchema,
    updateTaskSchema,
    reorderTaskSchema,
}

export type {
    createTaskInput,
    updateTaskInput,
    reorderTaskInput,
}
