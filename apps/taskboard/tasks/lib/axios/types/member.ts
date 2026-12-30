import type { Role } from "./taskboard"

export type AssignableRole = Exclude<Role, "owner">

export interface Member {
    userId: string
    role: Role
    joinedAt: string
    name: string
    email: string
}

export interface PendingInvite {
    id: string
    email: string
    role: AssignableRole
    expiresAt: string
    createdAt: string
}

export interface MembersResponse {
    members: Member[]
    invites: PendingInvite[]
}

export interface CreateInviteInput {
    email: string
    role: AssignableRole
}

export interface CreateInviteResult {
    invite: PendingInvite
    /** False when the invitation was saved but the email could not be sent. */
    emailSent: boolean
}
