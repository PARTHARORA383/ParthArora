"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import axios from "axios"
import { ChevronsRight, Pencil } from "lucide-react"
import { DeleteIcon } from "@/assets/icons"
import { statusToast } from "@/components/task/status-toast"
import { cancelMoveToBottom, scheduleMoveToBottom } from "./move-done-note"
import {
    Editor,
    collectSubtasks,
    hydrateSubtaskHtml,
    setAllSubtasksDone,
    stripSubtaskBlocks,
    type EditorProps,
} from "ui/editor"
import { PillButton } from "ui/components/pill-button"
import { renderInlineMarkdown } from "./inline-markdown"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "ui/components/dialog"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "ui/components/tooltip"
import { cn } from "@/lib/utils"
import { useTaskboardAccess } from "../taskboard-context"
import { useBoardStore } from "@/lib/store/board-store"
import { getApiErrorMessage } from "@/lib/axios/error"
import { queryClient } from "@/lib/axios/query/query-client"
import { noteKeys, useDeleteNote, useUpdateNote } from "@/lib/axios/query/notes"
import type { Note } from "@/lib/axios/types/notes"
import { useAnnounceEditing } from "@/hooks/use-announce-editing"
import { usePresenceStore } from "@/lib/store/presence-store"
import { Deadline } from "./deadline"
import { NoteDoneCheck, NoteDoneLabel, useDoneStage } from "./note-done-check"
import { NoteSubtaskExtension } from "./subtask-extension"

type TiptapEditor = Parameters<NonNullable<EditorProps["onEditorReady"]>>[0]

const EDITOR_EXTENSIONS = [NoteSubtaskExtension]
const EDITOR_FEATURES = { subtasks: true, dragHandle: false, emptyLinePlus: true }

// The stored document only holds `{ id }` placeholders for subtasks; merge the
// subtask rows back in so the editor shows complete blocks.
function toEditorContent(note: Note) {
    return hydrateSubtaskHtml(note.content, note.subtasks ?? [])
}

function normalizeHtml(html: string) {
    const trimmed = html.trim()
    return trimmed === "<p></p>" ? "" : trimmed
}

// Subtask blocks live inside `content`, so one string covers everything the
// user can edit; any change to a subtask changes the snapshot.
function serializeDraft({
    title,
    content,
    deadline,
    done,
}: {
    title: string
    content: string
    deadline: Date | null
    done: boolean
}) {
    return JSON.stringify({
        title: title.trim(),
        content: normalizeHtml(content),
        deadline: deadline ? deadline.toISOString() : null,
        done,
    })
}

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
    const pendingEditorAction = useBoardStore((state) => state.pendingEditorAction)
    const confirmPendingEditorAction = useBoardStore((state) => state.confirmPendingEditorAction)
    const cancelPendingEditorAction = useBoardStore((state) => state.cancelPendingEditorAction)

    // Kept mounted a moment after `noteEditor` clears, so the width transition
    // below has something to animate shut instead of disappearing instantly.
    const [renderedNote, setRenderedNote] = useState(noteEditor)
    const [open, setOpen] = useState(false)

    if (noteEditor && noteEditor !== renderedNote) {
        setRenderedNote(noteEditor)
    }

    useEffect(() => {
        if (noteEditor) {
            const frame = requestAnimationFrame(() => setOpen(true))
            return () => cancelAnimationFrame(frame)
        }
        const frame = requestAnimationFrame(() => setOpen(false))
        return () => cancelAnimationFrame(frame)
    }, [noteEditor])

    if (!renderedNote) return null

    const activeNote = noteEditor && noteEditor.id === renderedNote.id ? noteEditor : renderedNote

    return (
        <>
            <div
                className={cn(
                    "h-full shrink-0 overflow-hidden transition-[width] duration-300 ease-out will-change-[width]",
                    open
                        ? "w-sm xl:w-md 2xl:w-lg 3xl:w-xl"
                        : "w-0",
                )}
                onTransitionEnd={(event) => {
                    if (event.propertyName === "width" && !open) setRenderedNote(null)
                }}
            >
                <div className="mr-3 h-full w-sm overflow-hidden border-l bg-background xl:w-md 2xl:w-lg 3xl:w-xl">
                    {/* Keyed by note id: a fresh key per note remounts the panel, so its
                        title/content/subtasks state starts from the right value synchronously
                        instead of via an effect that would run a render too late for
                        the (non-reactive) Editor content. */}
                    <NoteEditorPanel key={activeNote.id} note={activeNote} />
                </div>
            </div>

            <Dialog
                open={pendingEditorAction !== null}
                onOpenChange={(nextOpen) => {
                    if (!nextOpen) cancelPendingEditorAction()
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Discard unsaved changes?</DialogTitle>
                        <DialogDescription>
                            You have unsaved edits in this note. If you leave now, your changes will be lost.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <PillButton type="button" variant="secondary" onClick={cancelPendingEditorAction}>
                            Keep editing
                        </PillButton>
                        <PillButton type="button" variant="destructive" onClick={confirmPendingEditorAction}>
                            Discard changes
                        </PillButton>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}

function NoteEditorPanel({ note }: { note: Note }) {
    const closeNoteEditor = useBoardStore((state) => state.closeNoteEditor)
    const requestCloseNoteEditor = useBoardStore((state) => state.requestCloseNoteEditor)
    const setNoteEditorDirty = useBoardStore((state) => state.setNoteEditorDirty)
    const updateNoteInStore = useBoardStore((state) => state.updateNote)
    const removeNoteInStore = useBoardStore((state) => state.removeNote)

    const { mutateAsync: updateNote, isPending: isSaving } = useUpdateNote()
    const { mutateAsync: deleteNote, isPending: isDeleting } = useDeleteNote()

    const [title, setTitle] = useState(note.title)
    const [titleFocused, setTitleFocused] = useState(false)
    const titleInputRef = useRef<HTMLTextAreaElement>(null)
    // Keep the title box exactly as tall as its wrapped text.
    useEffect(() => {
        const el = titleInputRef.current
        if (!el) return
        el.style.height = "auto"
        el.style.height = `${el.scrollHeight}px`
    }, [title, titleFocused])
    // Switching from the rendered title to the input: put the caret in it.
    useEffect(() => {
        if (titleFocused) titleInputRef.current?.focus()
    }, [titleFocused])
    const [content, setContent] = useState(() => toEditorContent(note))
    const [deadline, setDeadline] = useState<Date | null>(() =>
        note.deadline ? new Date(note.deadline) : null,
    )
    const [done, setDone] = useState(note.done)
    const doneStage = useDoneStage(done)
    const editorRef = useRef<TiptapEditor | null>(null)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

    // `version` is the server version this draft was started from. It is sent when saving, so a
    // change a teammate saved meanwhile (it also lands in `note` live) is caught as a conflict
    // instead of being silently overwritten.
    const [baseline, setBaseline] = useState(() => ({
        updatedAt: note.updatedAt,
        version: note.version,
        snapshot: serializeDraft({
            title: note.title,
            content: toEditorContent(note),
            deadline: note.deadline ? new Date(note.deadline) : null,
            done: note.done,
        }),
    }))

    const saveSeqRef = useRef(0)

    const currentSnapshot = useMemo(
        () => serializeDraft({ title, content, deadline, done }),
        [title, content, deadline, done],
    )
    const isDirty = currentSnapshot !== baseline.snapshot
    const readOnly = !useTaskboardAccess().can("note.manage")
    // Saving/deleting in flight, or a viewer who may look but not change anything.
    const isBusy = isSaving || isDeleting || readOnly

    // Let teammates know this note is open for editing, and warn if one of them has it open too.
    useAnnounceEditing(note.id, !readOnly)
    const otherEditor = usePresenceStore(
        (state) => state.users.find((user) => user.noteId === note.id && user.userId !== state.selfId)?.name,
    )

    useEffect(() => {
        setNoteEditorDirty(isDirty)
    }, [isDirty, setNoteEditorDirty])

    // Sync external updates (e.g. toggling the card checkbox on the board)
    // when the user hasn't made local unsaved edits yet.
    if (!isDirty && note.updatedAt !== baseline.updatedAt) {
        const nextDeadline = note.deadline ? new Date(note.deadline) : null
        const nextContent = toEditorContent(note)
        setTitle(note.title)
        setContent(nextContent)
        setDeadline(nextDeadline)
        setDone(note.done)
        setBaseline({
            updatedAt: note.updatedAt,
            version: note.version,
            snapshot: serializeDraft({
                title: note.title,
                content: nextContent,
                deadline: nextDeadline,
                done: note.done,
            }),
        })
    }

    // The editor only reads `content` when it is created, so push external
    // changes into it explicitly.
    const syncedUpdatedAt = useRef(baseline.updatedAt)
    useEffect(() => {
        if (syncedUpdatedAt.current === baseline.updatedAt) return
        syncedUpdatedAt.current = baseline.updatedAt
        editorRef.current?.commands.setContent(content, { emitUpdate: false })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [baseline.updatedAt])

    const handleEditorReady = (editor: TiptapEditor) => {
        editorRef.current = editor
        // TipTap normalises the HTML it is given; baseline against its own
        // output so merely opening a note never reads as "unsaved changes".
        const normalized = editor.getHTML()
        setContent(normalized)
        setBaseline((previous) => ({
            ...previous,
            snapshot: serializeDraft({
                title: note.title,
                content: normalized,
                deadline: note.deadline ? new Date(note.deadline) : null,
                done: note.done,
            }),
        }))
    }

    useEffect(() => {
        if (!isDirty) return
        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            event.preventDefault()
            event.returnValue = ""
        }
        window.addEventListener("beforeunload", handleBeforeUnload)
        return () => window.removeEventListener("beforeunload", handleBeforeUnload)
    }, [isDirty])

    const handleParentDoneToggle = (nextDone: boolean) => {
        setDone(nextDone)
        // The parent's state is pushed onto every subtask, completing or reopening.
        if (editorRef.current) setAllSubtasksDone(editorRef.current, nextDone)
    }

    const handleSave = async () => {
        const editor = editorRef.current
        if (!editor) return

        // Split the document: subtask blocks -> rows (in document order),
        // everything else -> the stored layout with blocks reduced to `{ id }`.
        const blocks = collectSubtasks(editor)
        if (blocks.some((block) => !block.title)) {
            statusToast.error("Each subtask needs a title (or remove empty ones before saving)")
            return
        }

        const seq = ++saveSeqRef.current
        // What is being saved. Edits made while the request is in flight stay "unsaved".
        const savedSnapshot = currentSnapshot
        const wasDone = note.done
        const trimmedTitle = title.trim()
        const deadlineIso = deadline ? deadline.toISOString() : null
        const layout = stripSubtaskBlocks(normalizeHtml(editor.getHTML()))

        try {
            const updated = await updateNote({
                id: note.id,
                input: {
                    version: baseline.version,
                    categoryId: note.categoryId,
                    title: trimmedTitle,
                    content: layout,
                    deadline: deadlineIso,
                    done,
                    position: note.position,
                    subtasks: blocks.map((block, index) => ({
                        id: block.id,
                        title: block.title,
                        content: block.details.trim() ? block.details : null,
                        done: done ? true : block.done,
                        deadline: block.deadline,
                        position: index + 1,
                    })),
                },
            })

            if (seq !== saveSeqRef.current) return

            // Stay open: the saved draft becomes the new baseline, so the note reads as
            // clean until the next edit.
            setBaseline({ updatedAt: updated.updatedAt, version: updated.version, snapshot: savedSnapshot })
            updateNoteInStore(updated.categoryId, updated.id, updated)
            await queryClient.invalidateQueries({ queryKey: noteKeys.byCategory(updated.categoryId) })
            // Marked done in the editor: it slides to the bottom of its category, like a card tick.
            if (updated.done && !wasDone) scheduleMoveToBottom(updated.categoryId, updated.id)
            else if (!updated.done) cancelMoveToBottom(updated.id)
            statusToast.success("Note saved")
        } catch (err) {
            if (seq !== saveSeqRef.current) return
            if (axios.isAxiosError(err) && err.response?.status === 409) {
                // Someone else saved first. Pull the latest copy (it updates `note.version`),
                // but keep this draft: saving again deliberately overwrites.
                await queryClient.invalidateQueries({ queryKey: noteKeys.byCategory(note.categoryId) })
                // Adopt the latest server version: the next Save deliberately overwrites it.
                const latest = queryClient.getQueryData<Note[]>(noteKeys.byCategory(note.categoryId))?.find((item) => item.id === note.id)
                if (latest) setBaseline((previous) => ({ ...previous, version: latest.version }))
                statusToast.error("This note was changed elsewhere. The latest version was loaded; press Save again to overwrite it.")
                return
            }
            statusToast.error(getApiErrorMessage(err, "Failed to update note"))
        }
    }

    const handleDeleteNote = async () => {
        try {
            await deleteNote(note.id)
            removeNoteInStore(note.categoryId, note.id)
            setDeleteDialogOpen(false)
            await queryClient.invalidateQueries({ queryKey: noteKeys.byCategory(note.categoryId) })
            closeNoteEditor()
        } catch (err) {
            statusToast.error(getApiErrorMessage(err, "Failed to delete note"))
        }
    }

    return (
        <div className="flex h-full w-full flex-col">
            <TooltipProvider>
                <div className="flex shrink-0 items-center justify-between gap-2 border-b p-2">
                    <div className="flex items-center gap-1.5">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <button
                                    type="button"
                                    onClick={requestCloseNoteEditor}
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
                    </div>

                    <div className="flex items-center gap-1">
                        {!readOnly && <Tooltip>
                            <TooltipTrigger asChild>
                                <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => setDeleteDialogOpen(true)}
                                    aria-label="Delete note"
                                    className={cn(
                                        "flex size-7 items-center justify-center rounded-md text-muted-foreground",
                                        "hover:bg-destructive/10 hover:text-destructive disabled:opacity-50",
                                    )}
                                >
                                    <DeleteIcon className="size-4" />
                                </button>
                            </TooltipTrigger>
                            <TooltipContent>Delete note</TooltipContent>
                        </Tooltip>}

                        <Deadline value={deadline} onChange={setDeadline} disabled={isBusy} />
                    </div>
                </div>
            </TooltipProvider>

            {otherEditor !== undefined && (
                // Same look as the status toasts: white card, dark text, 16px type, round icon.
                <div className="shrink-0 px-4 pt-3">
                    <div
                        role="status"
                        className="flex items-start gap-3 rounded-xl border border-black/10 bg-white px-5 py-4 text-base leading-6 text-[#0a0a0a] shadow-sm"
                    >
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white">
                            <Pencil className="size-3.5" />
                        </span>
                        <p>
                            <span className="font-semibold">Note: </span>
                            <span className="font-semibold">{otherEditor || "Someone"}</span> is editing this note. Try to save only once
                            they are done, as it might cause stale issues.
                        </p>
                    </div>
                </div>
            )}

            <div className="flex shrink-0 items-start gap-2.5 px-4 pt-4 pb-2">
                <NoteDoneCheck
                    filled={doneStage.filled}
                    onDrawn={doneStage.onDrawn}
                    onToggle={() => !isBusy && handleParentDoneToggle(!done)}
                    className={cn("mt-1", isBusy && "pointer-events-none opacity-50")}
                />
                {/* Not editing: the title is shown rendered (markdown + the same animated strike as
                    the cards, on every wrapped line). Focus swaps in the raw text area. */}
                {!titleFocused ? (
                    <div
                        role="textbox"
                        aria-label="Note title"
                        tabIndex={isBusy ? -1 : 0}
                        onClick={() => !isBusy && setTitleFocused(true)}
                        onFocus={() => !isBusy && setTitleFocused(true)}
                        className={cn(
                            "min-w-0 flex-1 cursor-text break-words text-2xl font-semibold text-foreground",
                            !title.trim() && "text-muted-foreground",
                        )}
                    >
                        <NoteDoneLabel
                            struck={doneStage.struck}
                            nudging={doneStage.nudging}
                            onStruck={doneStage.onStruck}
                            onFlicked={doneStage.onFlicked}
                            className="break-words"
                        >
                            {title.trim() ? renderInlineMarkdown(title) : "Untitled"}
                        </NoteDoneLabel>
                    </div>
                ) : (
                    <textarea
                        ref={titleInputRef}
                        rows={1}
                        value={title}
                        disabled={isBusy}
                        // A title is one logical line that wraps visually: no newlines, grows with its text.
                        onChange={(event) => setTitle(event.target.value.replace(/\s*\n+\s*/g, " "))}
                        onKeyDown={(event) => {
                            if (event.key === "Enter") event.preventDefault()
                        }}
                        onFocus={() => setTitleFocused(true)}
                        onBlur={() => setTitleFocused(false)}
                        placeholder="Untitled"
                        className={cn(
                            "block min-w-0 flex-1 resize-none overflow-hidden break-words bg-transparent text-2xl font-semibold text-foreground outline-none placeholder:text-muted-foreground",
                            done && "text-muted-foreground line-through",
                        )}
                        aria-label="Note title"
                    />
                )}
            </div>

            <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto py-3 pr-3 pl-0">
                {/* 16px gutter on the left (for the empty-line "+") keeps the text aligned with the title; the box is 20px wider than before. */}
                <Editor
                    className={cn("pl-4", doneStage.struck && "ui-editor-struck")}
                    content={content}
                    onChange={setContent}
                    onEditorReady={handleEditorReady}
                    config={{
                        editable: !isBusy,
                        placeholder: "Write something… type / for headings, lists and subtasks",
                        extensions: EDITOR_EXTENSIONS,
                        features: EDITOR_FEATURES,
                    }}
                />
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2 border-t p-4">
                <div className="flex items-center gap-2">
                    <PillButton variant="secondary" onClick={requestCloseNoteEditor} disabled={isSaving || isDeleting}>
                        {isDirty ? "Cancel" : "Close"}
                    </PillButton>
                    {!readOnly && (
                        <PillButton onClick={handleSave} disabled={isBusy}>
                            {isSaving ? "Saving..." : "Save"}
                        </PillButton>
                    )}
                </div>
            </div>

            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete note?</DialogTitle>
                        <DialogDescription>
                            This will permanently delete this note and all of its subtasks.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <PillButton
                            type="button"
                            variant="secondary"
                            onClick={() => setDeleteDialogOpen(false)}
                            disabled={isDeleting}
                        >
                            Cancel
                        </PillButton>
                        <PillButton
                            type="button"
                            variant="destructive"
                            onClick={handleDeleteNote}
                            disabled={isDeleting}
                        >
                            {isDeleting ? "Deleting..." : "Delete"}
                        </PillButton>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default NoteEditorSheet
