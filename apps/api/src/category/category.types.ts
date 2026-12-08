import z from "zod";

const categorySchema = z.object({
    title: z.string().min(1, "Title is required"),
    position: z.number().positive("Position must be a positive number"),
})

const updateCategorySchema = categorySchema.partial()

type categoryInput = z.infer<typeof categorySchema>
type updateCategoryInput = z.infer<typeof updateCategorySchema>

export {
    categorySchema,
    updateCategorySchema,
}

export type {
    categoryInput,
    updateCategoryInput
}