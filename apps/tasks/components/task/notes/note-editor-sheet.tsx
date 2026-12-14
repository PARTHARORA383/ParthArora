"use client"

import { useEffect, useState } from "react"
import { ChevronsRight } from "lucide-react"
import { toast } from "sonner"
import { Editor } from "ui/editor"
import { Button } from "ui/components/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "ui/components/tooltip"
import { cn } from "@/lib/utils"
import { useBoardStore } from "@/lib/store/board-store"
import { getApiErrorMessage } from "@/lib/axios/error"
import { queryClient } from "@/lib/axios/query/query-client"
import { noteKeys, useUpdateNote } from "@/lib/axios/query/notes"
import type { Note } from "@/lib/axios/types/notes"
import { Deadline } from "./deadline"

/**
 * The note editor panel: a permanent sibling of the board (not an overlay),
 * so the two sit side by side on screen with no overlap. Collapses to zero
 * width (board takes the full width) until `noteEditor` is set in the store,
 * sliding open/shut by animating that width rather than mounting/unmounting
 * abruptly. Only ever edits an existing note — a new note is created via the
 * API before this opens, so there's nothing to "create" here.
 */
export function NoteEditorSheet() {
    const noteEditor = useBoardStore((state) => state.noteEditor)

    // Kept mounted a moment after `noteEditor` clears, so the width transition
    // below has something to animate shut instead of disappearing instantly.
    const [renderedNote, setRenderedNote] = useState(noteEditor)
    const [open, setOpen] = useState(false)

    useEffect(() => {
        if (noteEditor) {
            setRenderedNote(noteEditor)
            const frame = requestAnimationFrame(() => setOpen(true))
            return () => cancelAnimationFrame(frame)
        }
        setOpen(false)
    }, [noteEditor])

    if (!renderedNote) return null

    return (
        <div
            className={cn(
                "h-full shrink-0 overflow-hidden transition-[width] duration-300 ease-out will-change-[width]",
                open
                    ? "w-xs xl:w-sm 2xl:w-md 3xl:w-lg"
                    : "w-0",
            )}
            onTransitionEnd={(event) => {
                if (event.propertyName === "width" && !open) setRenderedNote(null)
            }}
        >
            <div className="mr-3 h-full w-xs overflow-hidden border-l bg-background xl:w-sm 2xl:w-md 3xl:w-lg">
                {/* Keyed by note id: a fresh key per note remounts the panel, so its
                    title/content state starts from the right value synchronously
                    instead of via an effect that would run a render too late for
                    the (non-reactive) Editor content. */}
                <NoteEditorPanel key={renderedNote.id} note={renderedNote} />
            </div>
        </div>
    )
}

function NoteEditorPanel({ note }: { note: Note }) {
    const closeNoteEditor = useBoardStore((state) => state.closeNoteEditor)
    const updateNoteInStore = useBoardStore((state) => state.updateNote)

    const { mutateAsync: updateNote, isPending: isSaving } = useUpdateNote()

    const [title, setTitle] = useState(note.title)
    const [content, setContent] = useState(note.content ?? "")
    const [deadline, setDeadline] = useState<Date | null>(() =>
        note.deadline ? new Date(note.deadline) : null,
    )

    const handleSave = async () => {
        const trimmedTitle = title.trim() || "Untitled"
        const deadlineIso = deadline ? deadline.toISOString() : null
        try {
            const updated = await updateNote({
                id: note.id,
                input: { title: trimmedTitle, content, deadline: deadlineIso },
            })
            updateNoteInStore(updated.categoryId, updated.id, {
                title: updated.title,
                content: updated.content,
                deadline: updated.deadline,
                categoryId: updated.categoryId,
            })
            await queryClient.invalidateQueries({ queryKey: noteKeys.byCategory(updated.categoryId) })
            closeNoteEditor()
        } catch (err) {
            toast.error(getApiErrorMessage(err, "Failed to update note"))
        }
    }

    return (
        <div className="flex h-full w-full flex-col">
            <TooltipProvider>
                <div className="flex shrink-0 items-center justify-between gap-2 border-b p-2">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button
                                type="button"
                                onClick={closeNoteEditor}
                                aria-label="Close"
                                className={cn(
                                    "flex size-7 items-center justify-center rounded-md text-muted-foreground",
                                    "hover:bg-accent hover:text-accent-foreground",
                                )}
                            >
                                <ChevronsRight className="size-4" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent>Close</TooltipContent>
                    </Tooltip>

                    <Deadline value={deadline} onChange={setDeadline} disabled={isSaving} />
                </div>
            </TooltipProvider>

            <div className="flex shrink-0 items-start p-4">
                <input
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="Untitled"
                    className="w-full truncate bg-transparent text-2xl font-semibold text-foreground outline-none placeholder:text-muted-foreground"
                    aria-label="Note title"
                />
            </div>

            <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 py-3">
                <Editor content={content} onChange={setContent} config={{ placeholder: "Write something…" }} />
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2 border-t p-4">
                <Button variant="outline" onClick={closeNoteEditor} disabled={isSaving}>
                    Cancel
                </Button>
                <Button onClick={handleSave} disabled={isSaving}>
                    Save
                </Button>
            </div>
        </div>
    )
}

export default NoteEditorSheet
