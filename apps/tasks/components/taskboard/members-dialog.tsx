"use client"

import { Mail, Trash2, X } from "lucide-react"
import { useState, type FormEvent } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "ui/components/dialog"
import { PillButton } from "ui/components/pill-button"
import { statusToast } from "@/components/task/status-toast"
import { getApiErrorMessage } from "@/lib/axios/error"
import { queryClient } from "@/lib/axios/query/query-client"
import { memberKeys, useCreateInvite, useMembers, useRemoveMember, useRevokeInvite, useUpdateMemberRole } from "@/lib/axios/query/member"
import type { AssignableRole } from "@/lib/axios/types/member"

const ROLE_LABEL: Record<AssignableRole, string> = {
    admin: "Admin",
    contributor: "Contributor",
}

const FIELD_CLASS =
    "h-9 rounded-md border bg-transparent px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/30"

function RoleSelect({ value, onChange, disabled, label }: { value: AssignableRole; onChange: (role: AssignableRole) => void; disabled?: boolean; label: string }) {
    return (
        <select
            aria-label={label}
            value={value}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value as AssignableRole)}
            className={`${FIELD_CLASS} bg-background pr-2 disabled:opacity-50`}
        >
            <option value="admin">{ROLE_LABEL.admin}</option>
            <option value="contributor">{ROLE_LABEL.contributor}</option>
        </select>
    )
}

/** Owner only: invite people by email, change their role, remove them, cancel pending invitations. */
export function MembersDialog({ taskboardId, taskboardName, open, onOpenChange }: {
    taskboardId: string
    taskboardName: string
    open: boolean
    onOpenChange: (open: boolean) => void
}) {
    const { data, isPending, isError, refetch } = useMembers(taskboardId, open)
    const { mutateAsync: createInvite, isPending: isInviting } = useCreateInvite()
    const { mutateAsync: updateRole } = useUpdateMemberRole()
    const { mutateAsync: removeMember } = useRemoveMember()
    const { mutateAsync: revokeInvite } = useRevokeInvite()

    const [email, setEmail] = useState("")
    const [role, setRole] = useState<AssignableRole>("contributor")
    const [busyId, setBusyId] = useState<string | null>(null)

    const refresh = () => queryClient.invalidateQueries({ queryKey: memberKeys.byTaskboard(taskboardId) })

    const handleInvite = async (event: FormEvent) => {
        event.preventDefault()
        const address = email.trim()
        if (!address || isInviting) return
        try {
            const result = await createInvite({ taskboardId, input: { email: address, role } })
            setEmail("")
            if (result.emailSent) statusToast.success(`Invitation sent to ${address}`)
            else statusToast.error(`Invitation created for ${address}, but the email couldn't be sent. Try inviting again.`)
            await refresh()
        } catch (err) {
            statusToast.error(getApiErrorMessage(err, "Failed to send invitation"))
        }
    }

    // Runs one row action with that row disabled meanwhile, then reloads the list.
    const run = async (id: string, action: () => Promise<unknown>, failure: string) => {
        setBusyId(id)
        try {
            await action()
            await refresh()
        } catch (err) {
            statusToast.error(getApiErrorMessage(err, failure))
        } finally {
            setBusyId(null)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Share &ldquo;{taskboardName}&rdquo;</DialogTitle>
                    <DialogDescription>
                        Invite people by email. Admins can add, edit and delete notes and categories; contributors can only view the board.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleInvite} className="flex items-center gap-2">
                    <input
                        type="email"
                        required
                        aria-label="Email address"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className={`${FIELD_CLASS} min-w-0 flex-1`}
                    />
                    <RoleSelect value={role} onChange={setRole} label="Role for the invitation" />
                    <PillButton type="submit" disabled={isInviting || !email.trim()}>
                        <Mail />
                        {isInviting ? "Sending..." : "Invite"}
                    </PillButton>
                </form>

                <div className="max-h-72 space-y-4 overflow-y-auto">
                    {isError ? (
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            Couldn&apos;t load members.
                            <PillButton variant="secondary" onClick={() => refetch()}>Try again</PillButton>
                        </div>
                    ) : isPending ? (
                        <p className="text-sm text-muted-foreground">Loading...</p>
                    ) : (
                        <>
                            <section aria-label="Members">
                                <h3 className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">People with access</h3>
                                <ul className="space-y-1">
                                    {data.members.map((member) => (
                                        <li key={member.userId} className="flex items-center gap-2 py-1">
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium">{member.name || member.email}</p>
                                                <p className="truncate text-xs text-muted-foreground">{member.email}</p>
                                            </div>
                                            {member.role === "owner" ? (
                                                <span className="text-xs text-muted-foreground">Owner</span>
                                            ) : (
                                                <>
                                                    <RoleSelect
                                                        label={`Role for ${member.email}`}
                                                        value={member.role as AssignableRole}
                                                        disabled={busyId === member.userId}
                                                        onChange={(next) => run(member.userId, () => updateRole({ taskboardId, userId: member.userId, role: next }), "Failed to change role")}
                                                    />
                                                    <button
                                                        type="button"
                                                        aria-label={`Remove ${member.email}`}
                                                        disabled={busyId === member.userId}
                                                        onClick={() => run(member.userId, () => removeMember({ taskboardId, userId: member.userId }), "Failed to remove member")}
                                                        className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </button>
                                                </>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </section>

                            {data.invites.length > 0 && (
                                <section aria-label="Pending invitations">
                                    <h3 className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">Pending invitations</h3>
                                    <ul className="space-y-1">
                                        {data.invites.map((invite) => (
                                            <li key={invite.id} className="flex items-center gap-2 py-1">
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm">{invite.email}</p>
                                                    <p className="text-xs text-muted-foreground">{ROLE_LABEL[invite.role]} &middot; waiting to accept</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    aria-label={`Cancel invitation for ${invite.email}`}
                                                    disabled={busyId === invite.id}
                                                    onClick={() => run(invite.id, () => revokeInvite({ taskboardId, inviteId: invite.id }), "Failed to cancel invitation")}
                                                    className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                                                >
                                                    <X className="size-4" />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}
                        </>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
