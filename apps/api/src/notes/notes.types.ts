import z from "zod"

const taskInputSchema = z.object({
    title: z.string().min(1, "Title is required"),
    position: z.number().positive("Position must be a positive number"),
    deadline: z.iso.datetime().nullable().optional(),
})

const createNoteSchema = z.object({
    categoryId: z.uuid("Invalid category id"),
    title: z.string().min(1, "Title is required"),
    deadline: z.iso.datetime().nullable().optional(),
    position: z.number().positive("Position must be a positive number"),
    tasks: z.array(taskInputSchema).optional().default([]),
})

const updateNoteSchema = z.object({
    categoryId: z.uuid("Invalid category id").optional(),
    title: z.string().min(1, "Title is required").optional(),
    deadline: z.iso.datetime().nullable().optional(),
    position: z.number().positive("Position must be a positive number").optional(),
})

const reorderNoteSchema = z.object({
    prevPosition: z.number().optional(),
    nextPosition: z.number().optional(),
})

type taskInput = z.infer<typeof taskInputSchema>
type createNoteInput = z.infer<typeof createNoteSchema>
type updateNoteInput = z.infer<typeof updateNoteSchema>
type reorderNoteInput = z.infer<typeof reorderNoteSchema>

export {
    taskInputSchema,
    createNoteSchema,
    updateNoteSchema,
    reorderNoteSchema,
}

export type {
    taskInput,
    createNoteInput,
    updateNoteInput,
    reorderNoteInput,
}
