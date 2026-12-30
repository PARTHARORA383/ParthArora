import z from "zod"
import { BOARD_COLORS } from "../lib/board-colors.js"

const MAX_NAME_LENGTH = 100

const name = z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(MAX_NAME_LENGTH, `Name cannot exceed ${MAX_NAME_LENGTH} characters`)

const position = z.number().finite("Position must be a valid number").positive("Position must be a positive number")

const color = z.enum(BOARD_COLORS, { message: `Color must be one of: ${BOARD_COLORS.join(", ")}` })

// `position` is optional on create: the server puts a new board at the end of the user's list.
const taskboardSchema = z.object({
    name,
    color: color.optional(),
    position: position.optional(),
})

const updateTaskboardSchema = z
    .object({
        name: name.optional(),
        color: color.optional(),
        position: position.optional(),
    })
    .refine((value) => value.name !== undefined || value.color !== undefined || value.position !== undefined, {
        message: "Provide a name, a color or a position to update",
    })

type taskboardInput = z.infer<typeof taskboardSchema>
type updateTaskboardInput = z.infer<typeof updateTaskboardSchema>

export {
    MAX_NAME_LENGTH,
    taskboardSchema,
    updateTaskboardSchema,
}

export type {
    taskboardInput,
    updateTaskboardInput,
}
