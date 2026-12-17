"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "ui/components/dialog"
import { PillButton } from "ui/components/pill-button"

const MAX_NAME_LENGTH = 100

type Props = {
    open: boolean
    onOpenChange: (open: boolean) => void
    title: string
    description: string
    /** The name the field starts with (empty when creating, the current name when renaming). */
    initialName?: string
    submitLabel: string
    pendingLabel: string
    /** Saves the name. Resolve true to close the dialog, false to keep it open (the caller shows the error). */
    onSubmit: (name: string) => Promise<boolean>
}

/** Asks for a taskboard name. Used both to create a board and to rename one. */
export function TaskboardNameDialog({ open, onOpenChange, ...rest }: Props) {
    const [pending, setPending] = useState(false)

    return (
        <Dialog open={open} onOpenChange={(next) => { if (!pending) onOpenChange(next) }}>
            <DialogContent>
                {/* Mounted only while open, so the field starts fresh every time. */}
                <NameForm {...rest} pending={pending} setPending={setPending} close={() => onOpenChange(false)} />
            </DialogContent>
        </Dialog>
    )
}

function NameForm({
    title,
    description,
    initialName = "",
    submitLabel,
    pendingLabel,
    onSubmit,
    pending,
    setPending,
    close,
}: Omit<Props, "open" | "onOpenChange"> & { pending: boolean; setPending: (p: boolean) => void; close: () => void }) {
    const [name, setName] = useState(initialName)
    const trimmed = name.trim()
    const canSubmit = trimmed.length > 0 && trimmed !== initialName

    const submit = async () => {
        if (!canSubmit || pending) return
        setPending(true)
        try {
            if (await onSubmit(trimmed)) close()
        } finally {
            setPending(false)
        }
    }

    return (
        <form onSubmit={(e) => { e.preventDefault(); void submit() }} className="flex flex-col gap-4">
            <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>{description}</DialogDescription>
            </DialogHeader>
            <input
                autoFocus
                aria-label="Board name"
                placeholder="Board name"
                value={name}
                maxLength={MAX_NAME_LENGTH}
                onChange={(e) => setName(e.target.value)}
                className="h-9 w-full rounded-md border bg-transparent px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
            />
            <DialogFooter>
                <PillButton type="button" variant="secondary" onClick={close} disabled={pending}>
                    Cancel
                </PillButton>
                <PillButton type="submit" disabled={!canSubmit || pending}>
                    {pending ? pendingLabel : submitLabel}
                </PillButton>
            </DialogFooter>
        </form>
    )
}
