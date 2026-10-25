import z from "zod";

const categorySchema = z.object({
    title: z.string().min(1, "Title is required"),
    position: z.number().int().min(1, "Position must be a positive integer"),
})

type categoryInput = z.infer<typeof categorySchema>

export {
    categorySchema,
    categoryInput
}