import z from "zod"

// Only the owner is the owner: people are invited as an admin or a contributor.
const assignableRole = z.enum(["admin", "contributor"])

const inviteSchema = z.object({
    email: z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address")),
    role: assignableRole,
})

const updateMemberSchema = z.object({
    role: assignableRole,
})

const acceptInviteSchema = z.object({
    token: z.string().min(20, "Invalid invitation").max(200, "Invalid invitation"),
})

type inviteInput = z.infer<typeof inviteSchema>
type updateMemberInput = z.infer<typeof updateMemberSchema>
type acceptInviteInput = z.infer<typeof acceptInviteSchema>

export {
    inviteSchema,
    updateMemberSchema,
    acceptInviteSchema,
}

export type {
    inviteInput,
    updateMemberInput,
    acceptInviteInput,
}
