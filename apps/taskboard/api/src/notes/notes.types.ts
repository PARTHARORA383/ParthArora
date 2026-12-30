import z from "zod"

const MAX_TITLE_LENGTH = 500
const MAX_CONTENT_LENGTH = 100_000
const MAX_SUBTASK_CONTENT_LENGTH = 50_000
const MAX_SUBTASKS_PER_NOTE = 100

const baseSubtaskFields = {
    title: z
        .string()
        .trim()
        .min(1, "Subtask title is required")
        .max(MAX_TITLE_LENGTH, `Subtask title cannot exceed ${MAX_TITLE_LENGTH} characters`),
    content: z
        .string()
        .max(MAX_SUBTASK_CONTENT_LENGTH, `Subtask content cannot exceed ${MAX_SUBTASK_CONTENT_LENGTH} characters`)
        .nullable()
        .optional(),
    done: z.boolean().optional(),
    deadline: z.iso.datetime().nullable().optional(),
    position: z
        .number()
        .finite("Subtask position must be a valid number")
        .nonnegative("Subtask position must be non-negative")
        .optional(),
}

// Keep only known fields, and only the keys that were actually sent: an
// omitted `deadline` must stay omitted (so the service leaves it alone)
// rather than becoming `deadline: undefined`, which still counts as "in".
function pickSubtaskFields(val: {
    id?: string
    title: string
    content?: string | null
    done?: boolean
    deadline?: string | null
    position?: number
}) {
    const out: {
        id?: string
        title: string
        content?: string | null
        done?: boolean
        deadline?: string | null
        position?: number
    } = { title: val.title }
    if (val.id !== undefined) out.id = val.id
    if (val.content !== undefined) out.content = val.content
    if (val.done !== undefined) out.done = val.done
    if (val.deadline !== undefined) out.deadline = val.deadline
    if (val.position !== undefined) out.position = val.position
    return out
}

const createSubtaskSchema = z
    .object({
        id: z.uuid("Invalid subtask id").optional(),
        ...baseSubtaskFields,
    })
    .passthrough()
    .refine(
        (val) => !("subtasks" in val && val.subtasks !== undefined),
        { message: "Nested subtasks are not supported" },
    )
    .transform(pickSubtaskFields)

const updateSubtaskSchema = z
    .object({
        id: z.uuid("Invalid subtask id").optional(),
        ...baseSubtaskFields,
    })
    .passthrough()
    .refine(
        (val) => !("subtasks" in val && val.subtasks !== undefined),
        { message: "Nested subtasks are not supported" },
    )
    .transform(pickSubtaskFields)

function rejectDuplicateIds(subtasks: Array<{ id?: string }>, ctx: z.RefinementCtx) {
    const seen = new Set<string>()
    subtasks.forEach((subtask, index) => {
        if (!subtask.id) return
        if (seen.has(subtask.id)) {
            ctx.addIssue({ code: "custom", path: [index, "id"], message: "Duplicate subtask id" })
            return
        }
        seen.add(subtask.id)
    })
}

const createNoteSchema = z.object({
    categoryId: z.uuid("Invalid category id"),
    // May be empty: a new note starts untitled, and the UI shows a placeholder.
    title: z
        .string()
        .trim()
        .max(MAX_TITLE_LENGTH, `Title cannot exceed ${MAX_TITLE_LENGTH} characters`),
    content: z
        .string()
        .max(MAX_CONTENT_LENGTH, `Content cannot exceed ${MAX_CONTENT_LENGTH} characters`)
        .nullable()
        .optional(),
    done: z.boolean().optional(),
    deadline: z.iso.datetime().nullable().optional(),
    position: z.number().finite().positive("Position must be a positive number"),
    subtasks: z
        .array(createSubtaskSchema)
        .max(MAX_SUBTASKS_PER_NOTE, `Cannot have more than ${MAX_SUBTASKS_PER_NOTE} subtasks`)
        .superRefine(rejectDuplicateIds)
        .optional(),
})

const updateNoteSchema = z.object({
    // Optimistic-concurrency token. Required whenever `content` or `subtasks`
    // is sent (enforced in the service) so a stale editor cannot overwrite or
    // delete newer data.
    version: z.number().int().positive().optional(),
    categoryId: z.uuid("Invalid category id").optional(),
    title: z
        .string()
        .trim()
        .max(MAX_TITLE_LENGTH, `Title cannot exceed ${MAX_TITLE_LENGTH} characters`)
        .optional(),
    content: z
        .string()
        .max(MAX_CONTENT_LENGTH, `Content cannot exceed ${MAX_CONTENT_LENGTH} characters`)
        .nullable()
        .optional(),
    done: z.boolean().optional(),
    deadline: z.iso.datetime().nullable().optional(),
    position: z.number().finite().positive("Position must be a positive number").optional(),
    subtasks: z
        .array(updateSubtaskSchema)
        .max(MAX_SUBTASKS_PER_NOTE, `Cannot have more than ${MAX_SUBTASKS_PER_NOTE} subtasks`)
        .superRefine(rejectDuplicateIds)
        .optional(),
})

const reorderNoteSchema = z.object({
    prevPosition: z.number().finite().optional(),
    nextPosition: z.number().finite().optional(),
})

// Query string values always arrive as strings — coerce before checking
// they're non-negative integers, so a bad value (negative, decimal,
// non-numeric) is rejected at the route, before the controller ever runs.
const getNotesQuerySchema = z.object({
    limit: z.coerce.number().int().nonnegative().optional(),
    offset: z.coerce.number().int().nonnegative().optional(),
})

type createSubtaskInput = z.infer<typeof createSubtaskSchema>
type updateSubtaskInput = z.infer<typeof updateSubtaskSchema>
type createNoteInput = z.infer<typeof createNoteSchema>
type updateNoteInput = z.infer<typeof updateNoteSchema>
type reorderNoteInput = z.infer<typeof reorderNoteSchema>
type getNotesQueryInput = z.infer<typeof getNotesQuerySchema>

export {
    createSubtaskSchema,
    updateSubtaskSchema,
    createNoteSchema,
    updateNoteSchema,
    reorderNoteSchema,
    getNotesQuerySchema,
    MAX_SUBTASKS_PER_NOTE,
}

export type {
    createSubtaskInput,
    updateSubtaskInput,
    createNoteInput,
    updateNoteInput,
    reorderNoteInput,
    getNotesQueryInput,
}
