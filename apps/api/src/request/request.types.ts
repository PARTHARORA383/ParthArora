import z from "zod";

export const MAX_REQUEST_TEXT_LENGTH = 2000

// Only the text comes from the client. The sender's name and email are taken from the
// signed-in session, so a request can't be submitted under someone else's identity.
const requestSchema = z.object({
    text: z
        .string()
        .trim()
        .min(1, "Request text is required")
        .max(MAX_REQUEST_TEXT_LENGTH, `Request text must be at most ${MAX_REQUEST_TEXT_LENGTH} characters`),
})

type requestInput = z.infer<typeof requestSchema>

export {
    requestSchema,
}

export type {
    requestInput,
}
