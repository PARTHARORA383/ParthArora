"use client"

import Link from "next/link"
import { LogOut, Pencil, Trash2, Users } from "lucide-react"
import { Fragment, useState } from "react"
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from "ui/components/context-menu"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "ui/components/dialog"
import { PillButton } from "ui/components/pill-button"
import { Folder } from "@/components/folder"
import { BOARD_COLORS, DEFAULT_BOARD_COLOR, boardColorOf } from "@/lib/board-colors"
import { cn } from "@/lib/utils"
import { MembersDialog } from "./members-dialog"
import { TaskboardNameDialog } from "./taskboard-name-dialog"
import { statusToast } from "@/components/task/status-toast"
import { getApiErrorMessage } from "@/lib/axios/error"
import { queryClient } from "@/lib/axios/query/query-client"
import { useRemoveMember } from "@/lib/axios/query/member"
import { taskboardKeys, useDeleteTaskboard, useUpdateTaskboard } from "@/lib/axios/query/taskboard"
import { authClient } from "@/lib/auth-client"
import type { Taskboard } from "@/lib/axios/types/taskboard"

const DEFAULT_COLOR = BOARD_COLORS.find((c) => c.key === DEFAULT_BOARD_COLOR)!
const OTHER_COLORS = BOARD_COLORS.filter((c) => c.key !== DEFAULT_BOARD_COLOR)

/** One taskboard on the home page: a blue folder with its name, linking to the board. Right-click for rename / delete. */
export function TaskboardCard({ taskboard }: { taskboard: Taskboard }) {
    const [renaming, setRenaming] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [leaving, setLeaving] = useState(false)
    const [sharing, setSharing] = useState(false)
    const { data: session } = authClient.useSession()
    const { mutateAsync: removeMember, isPending: isLeaving } = useRemoveMember()
    // What this user may do here comes from their role on this board (the server enforces it too).
    const canRename = taskboard.permissions.includes("board.rename")
    const canDelete = taskboard.permissions.includes("board.delete")
    const canShare = taskboard.permissions.includes("members.manage")
    const isOwner = taskboard.role === "owner"
    const { mutateAsync: updateTaskboard } = useUpdateTaskboard()
    const { mutateAsync: deleteTaskboard, isPending: isDeleting } = useDeleteTaskboard()

    const handleRename = async (name: string) => {
        try {
            const updated = await updateTaskboard({ id: taskboard.id, input: { name } })
            queryClient.setQueryData<Taskboard[]>(taskboardKeys.all, (old) => old?.map((b) => (b.id === updated.id ? updated : b)))
            queryClient.setQueryData(taskboardKeys.detail(updated.id), updated)
            return true
        } catch (err) {
            statusToast.error(getApiErrorMessage(err, "Failed to rename taskboard"))
            return false
        }
    }

    // Recolour: shows at once, and goes back if the server says no.
    const handleColor = async (color: string) => {
        if (color === boardColorOf(taskboard.color)) return
        const previous = queryClient.getQueryData<Taskboard[]>(taskboardKeys.all)
        queryClient.setQueryData<Taskboard[]>(taskboardKeys.all, (old) => old?.map((b) => (b.id === taskboard.id ? { ...b, color } : b)))
        try {
            const updated = await updateTaskboard({ id: taskboard.id, input: { color } })
            queryClient.setQueryData(taskboardKeys.detail(updated.id), updated)
        } catch (err) {
            queryClient.setQueryData(taskboardKeys.all, previous)
            statusToast.error(getApiErrorMessage(err, "Failed to change the color"))
        }
    }

    const handleDelete = async () => {
        try {
            await deleteTaskboard(taskboard.id)
            queryClient.setQueryData<Taskboard[]>(taskboardKeys.all, (old) => old?.filter((b) => b.id !== taskboard.id))
            queryClient.removeQueries({ queryKey: taskboardKeys.detail(taskboard.id) })
            queryClient.removeQueries({ queryKey: ["categories", taskboard.id] })
            setDeleting(false)
        } catch (err) {
            setDeleting(false)
            statusToast.error(getApiErrorMessage(err, "Failed to delete taskboard"))
        }
    }

    const handleLeave = async () => {
        if (!session?.user.id) return
        try {
            await removeMember({ taskboardId: taskboard.id, userId: session.user.id })
            queryClient.setQueryData<Taskboard[]>(taskboardKeys.all, (old) => old?.filter((b) => b.id !== taskboard.id))
            queryClient.removeQueries({ queryKey: ["categories", taskboard.id] })
            setLeaving(false)
        } catch (err) {
            setLeaving(false)
            statusToast.error(getApiErrorMessage(err, "Failed to leave taskboard"))
        }
    }

    return (
        <>
            <ContextMenu>
                <ContextMenuTrigger asChild>
                    <Link
                        href={`/tasks/${taskboard.id}`}
                        className="flex flex-col items-center gap-2 rounded-xl pb-3 pt-10 outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                    >
                        <div className="h-44 w-full">
                            <Folder color={boardColorOf(taskboard.color)} size="sm" />
                        </div>
                        <span className="max-w-full truncate px-3 text-sm font-medium text-foreground">{taskboard.name}</span>
                        {!isOwner && (
                            <span className="-mt-1 text-xs capitalize text-muted-foreground">Shared &middot; {taskboard.role}</span>
                        )}
                    </Link>
                </ContextMenuTrigger>
                <ContextMenuContent>
                    {canRename && (
                        <ContextMenuItem onSelect={() => setRenaming(true)}>
                            <Pencil />
                            Edit name
                        </ContextMenuItem>
                    )}
                    {canShare && (
                        <ContextMenuItem onSelect={() => setSharing(true)}>
                            <Users />
                            Share
                        </ContextMenuItem>
                    )}
                    {canRename && (
                        <div role="radiogroup" aria-label="Folder color" className="flex items-center gap-1.5 px-2 py-1.5">
                            {[DEFAULT_COLOR, ...OTHER_COLORS].map((c, i) => {
                                const selected = c.key === boardColorOf(taskboard.color)
                                return (
                                    <Fragment key={c.key}>
                                        <button
                                            type="button"
                                            role="radio"
                                            aria-checked={selected}
                                            aria-label={i === 0 ? `${c.label} (default)` : c.label}
                                            title={i === 0 ? `${c.label} (default)` : c.label}
                                            onClick={() => handleColor(c.key)}
                                            className={cn(
                                                "size-5 shrink-0 rounded-full outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring",
                                                selected && "ring-2 ring-foreground ring-offset-2 ring-offset-popover",
                                            )}
                                            style={{ backgroundColor: c.swatch }}
                                        />
                                        {i === 0 && (
                                            <>
                                                <span className="mr-1 text-xs text-muted-foreground">Default</span>
                                                <span aria-hidden className="mx-1 h-4 w-px bg-border" />
                                            </>
                                        )}
                                    </Fragment>
                                )
                            })}
                        </div>
                    )}
                    {(canRename || canShare) && canDelete && <ContextMenuSeparator />}
                    {canDelete && (
                        <ContextMenuItem variant="destructive" onSelect={() => setDeleting(true)}>
                            <Trash2 />
                            Delete board
                        </ContextMenuItem>
                    )}
                    {!isOwner && (
                        <ContextMenuItem variant="destructive" onSelect={() => setLeaving(true)}>
                            <LogOut />
                            Leave board
                        </ContextMenuItem>
                    )}
                </ContextMenuContent>
            </ContextMenu>

            <TaskboardNameDialog
                open={renaming}
                onOpenChange={setRenaming}
                title="Edit board name"
                description="Give this taskboard a new name."
                initialName={taskboard.name}
                submitLabel="Save"
                pendingLabel="Saving..."
                onSubmit={handleRename}
            />

            <Dialog open={deleting} onOpenChange={(open) => { if (!isDeleting) setDeleting(open) }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete board?</DialogTitle>
                        <DialogDescription>
                            Deleting &ldquo;{taskboard.name}&rdquo; will permanently delete all of its internal data: every category, note and subtask on this board. This can&apos;t be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <PillButton type="button" variant="secondary" onClick={() => setDeleting(false)} disabled={isDeleting}>
                            Cancel
                        </PillButton>
                        <PillButton type="button" variant="destructive" onClick={handleDelete} disabled={isDeleting}>
                            {isDeleting ? "Deleting..." : "Delete board"}
                        </PillButton>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {canShare && (
                <MembersDialog taskboardId={taskboard.id} taskboardName={taskboard.name} open={sharing} onOpenChange={setSharing} />
            )}

            <Dialog open={leaving} onOpenChange={(open) => { if (!isLeaving) setLeaving(open) }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Leave board?</DialogTitle>
                        <DialogDescription>
                            You&apos;ll lose access to &ldquo;{taskboard.name}&rdquo;. The owner can invite you again.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <PillButton type="button" variant="secondary" onClick={() => setLeaving(false)} disabled={isLeaving}>
                            Cancel
                        </PillButton>
                        <PillButton type="button" variant="destructive" onClick={handleLeave} disabled={isLeaving}>
                            {isLeaving ? "Leaving..." : "Leave board"}
                        </PillButton>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}

/** Placeholder shown while a taskboard is loading or being created. */
export function TaskboardCardSkeleton() {
    return (
        <div role="status" aria-label="Loading taskboard" className="flex flex-col items-center gap-2 pb-3 pt-10">
            <div className="flex h-44 w-full items-center justify-center">
                <div className="h-[160px] w-[209px] animate-pulse rounded-2xl bg-foreground/10" />
            </div>
            <div className="h-4 w-24 animate-pulse rounded bg-foreground/10" />
        </div>
    )
}
