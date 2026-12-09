import z from "zod"

const createNoteSchema = z.object({
    categoryId: z.uuid("Invalid category id"),
    title: z.string().min(1, "Title is required"),
    content: z.string().optional(),
    done: z.boolean().optional(),
    deadline: z.iso.datetime().nullable().optional(),
    position: z.number().positive("Position must be a positive number"),
})

const updateNoteSchema = z.object({
    categoryId: z.uuid("Invalid category id").optional(),
    title: z.string().min(1, "Title is required").optional(),
    content: z.string().optional(),
    done: z.boolean().optional(),
    deadline: z.iso.datetime().nullable().optional(),
    position: z.number().positive("Position must be a positive number").optional(),
})

const reorderNoteSchema = z.object({
    prevPosition: z.number().optional(),
    nextPosition: z.number().optional(),
})

// Query string values always arrive as strings — coerce before checking
// they're non-negative integers, so a bad value (negative, decimal,
// non-numeric) is rejected at the route, before the controller ever runs.
const getNotesQuerySchema = z.object({
    limit: z.coerce.number().int().nonnegative().optional(),
    offset: z.coerce.number().int().nonnegative().optional(),
})

type createNoteInput = z.infer<typeof createNoteSchema>
type updateNoteInput = z.infer<typeof updateNoteSchema>
type reorderNoteInput = z.infer<typeof reorderNoteSchema>
type getNotesQueryInput = z.infer<typeof getNotesQuerySchema>

export {
    createNoteSchema,
    updateNoteSchema,
    reorderNoteSchema,
    getNotesQuerySchema,
}

export type {
    createNoteInput,
    updateNoteInput,
    reorderNoteInput,
    getNotesQueryInput,
}
