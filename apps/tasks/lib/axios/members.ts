import api from "./instance"
import type { AssignableRole, CreateInviteInput, CreateInviteResult, MembersResponse } from "./types/member"

export type { AssignableRole, CreateInviteInput, CreateInviteResult, MembersResponse }
export type { Member, PendingInvite } from "./types/member"

export const getMembers = async (taskboardId: string) => {
    const res = await api.get<{ data: MembersResponse }>(`/taskboards/${taskboardId}/members`)
    return res.data.data
}

export const updateMemberRole = async (taskboardId: string, userId: string, role: AssignableRole) => {
    await api.patch(`/taskboards/${taskboardId}/members/${userId}`, { role })
}

export const removeMember = async (taskboardId: string, userId: string) => {
    await api.delete(`/taskboards/${taskboardId}/members/${userId}`)
}

export const createInvite = async (taskboardId: string, input: CreateInviteInput) => {
    const res = await api.post<{ data: CreateInviteResult }>(`/taskboards/${taskboardId}/invites`, input)
    return res.data.data
}

export const revokeInvite = async (taskboardId: string, inviteId: string) => {
    await api.delete(`/taskboards/${taskboardId}/invites/${inviteId}`)
}

export const acceptInvite = async (token: string) => {
    const res = await api.post<{ data: { taskboardId: string } }>("/taskboards/invites/accept", { token })
    return res.data.data
}
