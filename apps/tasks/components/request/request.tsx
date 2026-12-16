"use client"

import { useState } from "react"
import { X } from "lucide-react"
import { PillButton } from "ui/components/pill-button"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "ui/components/dialog"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "ui/components/tooltip"
import { getApiErrorMessage } from "@/lib/axios/error"
import { useCreateRequest } from "@/lib/axios/query/request"
import { MAX_REQUEST_TEXT_LENGTH } from "@/lib/axios/types/request"
import { statusToast } from "@/components/task/status-toast"

type RequestDialogProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
}

/** "Request a feature" dialog: feature ideas and bug reports, sent to POST /request. */
export function RequestDialog({ open, onOpenChange }: RequestDialogProps) {
    const [text, setText] = useState("")
    const { mutateAsync: sendRequest, isPending } = useCreateRequest()

    const trimmed = text.trim()
    const canSend = trimmed.length > 0 && !isPending

    const handleOpenChange = (next: boolean) => {
        if (isPending) return // don't lose the message while it is being sent
        if (!next) setText("")
        onOpenChange(next)
    }

    const handleSend = async () => {
        if (!canSend) return
        try {
            await sendRequest({ text: trimmed })
            statusToast.success("Request sent. Thank you!")
            setText("")
            onOpenChange(false)
        } catch (err) {
            statusToast.error(getApiErrorMessage(err, "Failed to send request"))
        }
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            {/* Own close button (below) so it can carry a tooltip; no description, so no aria-describedby. */}
            <DialogContent showCloseButton={false} aria-describedby={undefined} className="bg-muted sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Request a feature or report a bug</DialogTitle>
                </DialogHeader>

                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <DialogClose
                                aria-label="Close"
                                disabled={isPending}
                                className="absolute top-4 right-4 rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none"
                            >
                                <X className="size-4" />
                            </DialogClose>
                        </TooltipTrigger>
                        <TooltipContent>Close</TooltipContent>
                    </Tooltip>
                </TooltipProvider>

                <div>
                    {/* Fixed height; long text scrolls vertically, with the scrollbar hidden. */}
                    <textarea
                        value={text}
                        onChange={(event) => setText(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                                event.preventDefault()
                                void handleSend()
                            }
                        }}
                        maxLength={MAX_REQUEST_TEXT_LENGTH}
                        placeholder="Write what you would like to see next in this app"
                        aria-label="Your request"
                        disabled={isPending}
                        className="no-scrollbar h-28 w-full resize-none overflow-y-auto rounded-lg border bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50"
                    />
                    <p className="mt-1.5 text-right text-xs text-muted-foreground">
                        {text.length}/{MAX_REQUEST_TEXT_LENGTH}
                    </p>
                </div>

                <DialogFooter>
                    <PillButton type="button" variant="secondary" onClick={() => handleOpenChange(false)} disabled={isPending}>
                        Cancel
                    </PillButton>
                    <PillButton type="button" onClick={handleSend} disabled={!canSend}>
                        {isPending ? "Sending..." : "Submit"}
                    </PillButton>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default RequestDialog
