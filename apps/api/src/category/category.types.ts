import z from "zod";

const categorySchema = z.object({
    title: z.string().min(1, "Title is required"),
    position: z.number().positive("Position must be a positive number"),
    // Which taskboard the category goes on. Optional so a client that doesn't send it yet keeps working:
    // the category then goes on the user's first taskboard.
    taskboardId: z.uuid("Invalid taskboard id").optional(),
})

// A category can't be moved to another taskboard by an update.
const updateCategorySchema = categorySchema.omit({ taskboardId: true }).partial()

const getCategoriesQuerySchema = z.object({
    taskboardId: z.uuid("Invalid taskboard id").optional(),
})

type categoryInput = z.infer<typeof categorySchema>
type updateCategoryInput = z.infer<typeof updateCategorySchema>

export {
    categorySchema,
    updateCategorySchema,
    getCategoriesQuerySchema,
}

type getCategoriesQueryInput = z.infer<typeof getCategoriesQuerySchema>

export type {
    categoryInput,
    updateCategoryInput,
    getCategoriesQueryInput,
}