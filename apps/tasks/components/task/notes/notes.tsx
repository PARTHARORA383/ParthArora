"use client"

import { memo, useMemo } from "react"
import { useDeadlineReached } from "ui/lib/use-deadline-reached"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "ui/components/tooltip"
import { cn } from "@/lib/utils"
import type { Subtask } from "@/lib/axios/types/notes"
import { NoteDoneCheck, NoteDoneLabel, useDoneStage } from "./note-done-check"
import { NotesHeader } from "./notes-header"
import { renderInlineHtml, renderInlineMarkdown } from "./inline-markdown"

export type NotesProps = {
    id: string
    title: string
    /** Rich-text HTML — only used here to derive a short plain-text preview. */
    content?: string | null
    done?: boolean
    /** ISO date-time. When it has passed and the note isn't done, the card turns red. */
    deadline?: string | null
    subtasks?: Subtask[]
    onDoneChange?: (done: boolean) => void
    /** Toggles one subtask from the card. Omit for a read-only list (e.g. the drag overlay). */
    onSubtaskDoneChange?: (subtaskId: string, done: boolean) => void
    /** Shows a delete button on the card. */
    onDelete?: () => void
    /** Opens the note editor sheet for this note — the card itself is just a header + preview. */
    onOpen?: () => void
    /**
     * Spread onto the grab handle button — e.g. a drag-and-drop library's own
     * attributes and event listeners. This component doesn't do any dragging
     * itself; a host wires up whatever DnD system it wants and just hands the
     * handle its props. Omit to render without a grab handle.
     */
    dragHandleProps?: Record<string, unknown>
    className?: string
}

// The editor stores rich text as HTML. We only use this to decide whether
// there is anything to preview; the preview itself is built as React elements
// (renderInlineHtml), never injected as HTML.
function toPlainText(html: string) {
    return html
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
}

// Keeps neighbouring paragraphs / list items from running together on one line.
function spaceBetweenBlocks(html: string) {
    return html.replace(/<\/(p|li|h[1-6]|blockquote|pre)>/g, "$& ")
}

/**
 * A note card: header (checkbox, title, drag handle), short plain-text
 * preview of the body, and inline subtask progress/preview when subtasks
 * exist. The body and subtasks are edited in NoteEditorSheet.
 */
function NotesImpl({ title, content, done, deadline, subtasks = [], onDoneChange, onSubtaskDoneChange, onDelete, onOpen, dragHandleProps, className }: NotesProps) {
    // Parsed once per content change, not on every render: the whole list re-renders whenever any
    // note changes, and re-parsing every description each time showed up as dropped frames.
    const preview = useMemo(() => (content ? toPlainText(content) : ""), [content])
    const descriptionNode = useMemo(() => renderInlineHtml(content ?? ""), [content])
    // Lifted here (rather than one instance each in the header and the
    // preview) so the title and the description strike through off the same
    // animation instead of drifting out of sync.
    const stage = useDoneStage(done ?? false)

    const deadlineReached = useDeadlineReached(deadline, done ?? false)

    const orderedSubtasks = subtasks.slice().sort((a, b) => a.position - b.position)

    // Always wrapped (shown only once the deadline is reached) so the card keeps the same
    // element tree, and its done animation, when it becomes overdue or is marked done.
    return (
        <TooltipProvider>
            <Tooltip open={deadlineReached ? undefined : false}>
                <TooltipTrigger asChild>
                    <div
                        role={onOpen ? "button" : undefined}
                        tabIndex={onOpen ? 0 : undefined}
                        onClick={onOpen}
                        onKeyDown={(event) => {
                            if (onOpen && (event.key === "Enter" || event.key === " ")) {
                                event.preventDefault()
                                onOpen()
                            }
                        }}
                        className={cn(
                            "group/notes relative flex min-h-36 w-full flex-col gap-1.5 rounded-lg border bg-card p-3 pb-5 text-card-foreground",
                            onOpen && "cursor-pointer",
                            className,
                            // After `className` so an overdue note stays red even while it is the open one.
                            deadlineReached && "border-red-400 dark:border-red-500/70",
                        )}
                    >
                        <NotesHeader
                            title={title}
                            done={done}
                            onDoneChange={onDoneChange}
                            onDelete={onDelete}
                            stage={stage}
                            dragHandleProps={dragHandleProps}
                        />

                        {/* No description -> nothing here at all, so the title is followed
                            directly by the subtasks (or stands alone). */}
                        {preview && (
                            <div className={cn("-mt-1.5 min-w-0", onDoneChange && "pl-8")}>
                                <p className="line-clamp-2 overflow-hidden text-sm 2xl:text-base text-foreground/75">
                                    <NoteDoneLabel
                                        struck={stage.struck}
                                        nudging={false}
                                        onStruck={stage.onStruck}
                                        onFlicked={() => { }}
                                        className="break-words"
                                    >
                                        {descriptionNode}
                                    </NoteDoneLabel>
                                </p>
                            </div>
                        )}

                        {orderedSubtasks.length > 0 && (
                            <div className={cn(onDoneChange && "pl-8", preview && "mt-3")}>
                            <ul className="space-y-3" aria-label="Subtasks">
                                {orderedSubtasks.map((subtask) => (
                                    <SubtaskRow
                                        key={subtask.id}
                                        title={subtask.title}
                                        content={subtask.content}
                                        deadline={subtask.deadline}
                                        done={subtask.done}
                                        onDoneChange={
                                            onSubtaskDoneChange
                                                ? (nextDone) => onSubtaskDoneChange(subtask.id, nextDone)
                                                : undefined
                                        }
                                    />
                                ))}
                            </ul>
                            </div>
                        )}
                    </div>
                </TooltipTrigger>
                <TooltipContent>Deadline reached</TooltipContent>
            </Tooltip>
        </TooltipProvider>
    )
}

/**
 * Memoised: the board re-renders its whole list whenever any one note changes, and a card whose own
 * props are unchanged should cost nothing. Pass stable callbacks (see CategoryPanelBody's NoteItem).
 */
export const Notes = memo(NotesImpl)

export default Notes

/** One subtask line: its own circle + strike, driven by its own done stage. */
function SubtaskRow({
    title,
    content,
    deadline,
    done,
    onDoneChange,
}: {
    title: string
    /** The subtask's rich-text details; shown as a one-line preview when there is any text. */
    content?: string | null
    /** ISO date-time. Once it has passed and the subtask isn't done, the title turns red. */
    deadline?: string | null
    done: boolean
    onDoneChange?: (done: boolean) => void
}) {
    const stage = useDoneStage(done)
    const deadlineReached = useDeadlineReached(deadline, done)
    const hasDescription = useMemo(() => (content ? toPlainText(content) !== "" : false), [content])
    const titleNode = useMemo(() => renderInlineMarkdown(title), [title])
    const descriptionNode = useMemo(
        () => (hasDescription ? renderInlineHtml(spaceBetweenBlocks(content ?? "")) : null),
        [hasDescription, content],
    )

    return (
        <li className="flex items-start gap-2">
            <NoteDoneCheck
                small
                filled={stage.filled}
                onDrawn={stage.onDrawn}
                onToggle={() => onDoneChange?.(!done)}
                className={cn("-ml-px mt-0.5", !onDoneChange && "pointer-events-none")}
            />
            <div className="min-w-0 flex-1">
                <div
                    className={cn(
                        "line-clamp-2 overflow-hidden text-base leading-6 text-foreground",
                        deadlineReached && "text-red-600 dark:text-red-400",
                    )}
                >
                    <NoteDoneLabel
                        struck={stage.struck}
                        nudging={stage.nudging}
                        onStruck={stage.onStruck}
                        onFlicked={stage.onFlicked}
                        className="break-words"
                    >
                        {titleNode}
                    </NoteDoneLabel>
                </div>
                {hasDescription && (
                    <p className="line-clamp-1 overflow-hidden text-sm leading-5 text-foreground/75">
                        <NoteDoneLabel
                            struck={stage.struck}
                            nudging={false}
                            onStruck={() => { }}
                            onFlicked={() => { }}
                            className="break-words"
                        >
                            {descriptionNode}
                        </NoteDoneLabel>
                    </p>
                )}
            </div>
        </li>
    )
}
