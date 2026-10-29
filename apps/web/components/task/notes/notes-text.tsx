"use client"

import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react"
import type { ChangeEvent, FocusEvent, KeyboardEvent } from "react"
import ReactMarkdown from "react-markdown"
import { cn } from "@/lib/utils"
import { useNotesDebounce } from "./use-notes-debounce"

// Renders bold/italic/links/lists/code inline, without the block-level
// margins ReactMarkdown normally adds — these are short note/task lines,
// not articles.
const MARKDOWN_COMPONENTS = {
    p: ({ ...props }) => <span {...props} />,
    ul: ({ ...props }) => <span className="block pl-4" {...props} />,
    ol: ({ ...props }) => <span className="block pl-4" {...props} />,
    li: ({ ...props }) => <span className="block" {...props} />,
    a: ({ ...props }) => (
        <a
            {...props}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
            onClick={(event) => event.stopPropagation()}
        />
    ),
    code: ({ ...props }) => (
        // Solid fill, not a translucent overlay.
        <code className="rounded bg-[#E8DA8A] px-1 py-0.5 text-[0.9em]" {...props} />
    ),
}

export type NotesTextHandle = {
    /** Enters edit mode and focuses the field — e.g. to jump to a sibling row. */
    focus: () => void
}

export type NotesTextProps = {
    /** Last committed value (e.g. from the server/store). Markdown source. */
    value: string
    /** Called with the trimmed value, debounced while typing and flushed on blur/Enter. */
    onChange: (value: string) => void
    /** Debounce window for the in-flight `onChange`, in ms. */
    debounceMs?: number
    /** Renders a height-auto-growing field that wraps instead of an `<input>`. */
    multiline?: boolean
    placeholder?: string
    className?: string
    /** Skip committing empty strings and fall back to the last value instead. */
    allowEmpty?: boolean
    /** Set false to edit/display plain text with no markdown parsing. */
    markdown?: boolean
    /**
     * Fired when Enter is pressed (which commits and blurs first, instead of
     * inserting a newline even in multiline mode). A host uses this to, say,
     * insert a new row and call an API — this field doesn't do either itself.
     */
    onEnter?: () => void
    /** Fired when Backspace is pressed while the field is already empty. */
    onBack?: () => void
    "aria-label"?: string
}

export const NotesText = forwardRef<NotesTextHandle, NotesTextProps>(function NotesText(
    {
        value,
        onChange,
        debounceMs = 600,
        multiline = false,
        placeholder,
        className,
        allowEmpty = false,
        markdown = true,
        onEnter,
        onBack,
        ...rest
    },
    ref,
) {
    const [draft, setDraft] = useState(value)
    const [isEditing, setIsEditing] = useState(false)
    const elRef = useRef<HTMLTextAreaElement | null>(null)

    const { debounced, flush, cancel } = useNotesDebounce(onChange, debounceMs)

    useImperativeHandle(ref, () => ({
        // The textarea's own `autoFocus` picks up the actual DOM focus once
        // it mounts, so flipping isEditing here is all this needs to do.
        focus: () => setIsEditing(true),
    }))

    // Stay in sync with external updates, but never clobber active typing.
    useEffect(() => {
        if (!isEditing) setDraft(value)
    }, [value, isEditing])

    useLayoutEffect(() => {
        if (!multiline || !isEditing) return
        const el = elRef.current
        if (!el) return
        el.style.height = "auto"
        el.style.height = `${el.scrollHeight}px`
    }, [draft, multiline, isEditing])

    // `autoFocus` on a textarea with existing text puts the caret at the
    // very start by default; editing a line is almost always a "continue
    // typing" action, so the caret belongs at the end instead.
    useLayoutEffect(() => {
        if (!isEditing) return
        const el = elRef.current
        if (!el) return
        const end = el.value.length
        el.setSelectionRange(end, end)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isEditing])

    const scheduleCommit = (next: string) => {
        const trimmed = next.trim()
        if (!trimmed && !allowEmpty) {
            cancel()
            return
        }
        if (trimmed === value) {
            cancel()
            return
        }
        debounced(trimmed)
    }

    const revert = () => {
        cancel()
        setDraft(value)
    }

    const startEditing = () => setIsEditing(true)

    const commitAndBlur = (currentTarget: HTMLTextAreaElement) => {
        setIsEditing(false)
        const trimmed = draft.trim()
        if (trimmed && trimmed !== value) {
            flush(trimmed)
        } else if (!trimmed && !allowEmpty) {
            // Had real committed content before, now cleared: leaving the
            // field this way is the same "delete this row" signal as
            // Backspace-while-already-empty, not a typo to silently revert.
            // Only reverts when there was never anything to delete (a
            // never-typed-into placeholder row losing focus).
            if (value.trim() && onBack) {
                cancel()
                onBack()
            } else {
                revert()
            }
        } else {
            cancel()
        }
        currentTarget.blur()
    }

    const stopEditing = (event: FocusEvent<HTMLTextAreaElement>) => commitAndBlur(event.currentTarget)

    const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
        const next = event.target.value
        setDraft(next)
        scheduleCommit(next)
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        // Enter always commits — it never inserts a newline, even in
        // multiline mode, so a host's onEnter (e.g. "add the next row") can
        // rely on the current value already being saved. An empty field does
        // nothing: there's nothing to commit, and nothing worth adding a
        // sibling row for.
        if (event.key === "Enter") {
            event.preventDefault()
            if (!draft.trim()) return
            commitAndBlur(event.currentTarget)
            onEnter?.()
            return
        }
        if (event.key === "Backspace" && draft === "" && onBack) {
            event.preventDefault()
            onBack()
            return
        }
        if (event.key === "Escape") {
            revert()
            event.currentTarget.blur()
        }
    }

    if (!isEditing) {
        const isEmpty = !value.trim()
        return (
            <div
                role="textbox"
                tabIndex={0}
                onClick={startEditing}
                onFocus={startEditing}
                className={cn(
                    "cursor-text whitespace-pre-wrap break-words outline-none",
                    className,
                    // After `className` so an empty placeholder stays muted even
                    // when the caller sets its own (non-empty-state) text color.
                    // select-none too: it's a placeholder, not real text — it
                    // shouldn't be selectable, or look like it has a caret you
                    // can place partway through it.
                    isEmpty && "text-neutral-400 select-none",
                )}
                aria-label={rest["aria-label"]}
            >
                {isEmpty ? (
                    placeholder ?? ""
                ) : markdown ? (
                    <ReactMarkdown components={MARKDOWN_COMPONENTS}>{value}</ReactMarkdown>
                ) : (
                    value
                )}
            </div>
        )
    }

    return (
        <textarea
            ref={elRef}
            autoFocus
            rows={1}
            value={draft}
            placeholder={placeholder}
            onChange={handleChange}
            onBlur={stopEditing}
            onKeyDown={handleKeyDown}
            className={cn(
                "min-w-0 resize-none border-none bg-transparent p-0 outline-none placeholder:text-neutral-400",
                !multiline && "overflow-hidden whitespace-nowrap",
                multiline && "overflow-hidden whitespace-pre-wrap break-words",
                className,
            )}
            aria-label={rest["aria-label"]}
        />
    )
})

export default NotesText
