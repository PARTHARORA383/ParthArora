import { useMutation, useQuery } from "@tanstack/react-query"
import { acceptInvite, createInvite, getMembers, removeMember, revokeInvite, updateMemberRole } from "@/lib/axios/members"
import type { AssignableRole, CreateInviteInput } from "@/lib/axios/members"

export const memberKeys = {
    byTaskboard: (taskboardId: string) => ["members", taskboardId] as const,
}

export const useMembers = (taskboardId: string, enabled = true) =>
    useQuery({
        queryKey: memberKeys.byTaskboard(taskboardId),
        queryFn: () => getMembers(taskboardId),
        enabled: enabled && !!taskboardId,
    })

export const useUpdateMemberRole = () =>
    useMutation({
        mutationFn: ({ taskboardId, userId, role }: { taskboardId: string; userId: string; role: AssignableRole }) =>
            updateMemberRole(taskboardId, userId, role),
    })

export const useRemoveMember = () =>
    useMutation({
        mutationFn: ({ taskboardId, userId }: { taskboardId: string; userId: string }) => removeMember(taskboardId, userId),
    })

export const useCreateInvite = () =>
    useMutation({
        mutationFn: ({ taskboardId, input }: { taskboardId: string; input: CreateInviteInput }) => createInvite(taskboardId, input),
    })

export const useRevokeInvite = () =>
    useMutation({
        mutationFn: ({ taskboardId, inviteId }: { taskboardId: string; inviteId: string }) => revokeInvite(taskboardId, inviteId),
    })

export const useAcceptInvite = () =>
    useMutation({
        mutationFn: (token: string) => acceptInvite(token),
    })
