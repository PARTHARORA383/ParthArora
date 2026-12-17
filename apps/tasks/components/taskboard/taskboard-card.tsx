"use client"

import Link from "next/link"
import { Pencil, Trash2 } from "lucide-react"
import { useState } from "react"
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from "ui/components/context-menu"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "ui/components/dialog"
import { PillButton } from "ui/components/pill-button"
import { Folder } from "@/components/folder"
import { TaskboardNameDialog } from "./taskboard-name-dialog"
import { statusToast } from "@/components/task/status-toast"
import { getApiErrorMessage } from "@/lib/axios/error"
import { queryClient } from "@/lib/axios/query/query-client"
import { taskboardKeys, useDeleteTaskboard, useUpdateTaskboard } from "@/lib/axios/query/taskboard"
import type { Taskboard } from "@/lib/axios/types/taskboard"

/** One taskboard on the home page: a blue folder with its name, linking to the board. Right-click for rename / delete. */
export function TaskboardCard({ taskboard }: { taskboard: Taskboard }) {
    const [renaming, setRenaming] = useState(false)
    const [deleting, setDeleting] = useState(false)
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

    return (
        <>
            <ContextMenu>
                <ContextMenuTrigger asChild>
                    <Link
                        href={`/tasks/${taskboard.id}`}
                        className="flex flex-col items-center gap-2 rounded-xl pb-3 pt-10 outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                    >
                        <div className="h-44 w-full">
                            <Folder color="blue" size="sm" />
                        </div>
                        <span className="max-w-full truncate px-3 text-sm font-medium text-foreground">{taskboard.name}</span>
                    </Link>
                </ContextMenuTrigger>
                <ContextMenuContent>
                    <ContextMenuItem onSelect={() => setRenaming(true)}>
                        <Pencil />
                        Edit name
                    </ContextMenuItem>
                    <ContextMenuSeparator />
                    <ContextMenuItem variant="destructive" onSelect={() => setDeleting(true)}>
                        <Trash2 />
                        Delete board
                    </ContextMenuItem>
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
