"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import type { ChangeEvent, ComponentProps, FocusEvent, KeyboardEvent } from "react"
import { cn } from "@/lib/utils"
import { useDebouncedCallback } from "@/hooks/use-debounced-callback"

// Mirrors the Task row's card look (components/task-board/task-list.tsx) so an
// editable field reads as "a task" by default, not a form input.
const CARD =
    "bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_3px_10px_rgba(0,0,0,0.06)] hover:shadow-[0_1px_2px_rgba(0,0,0,0.05),0_6px_18px_rgba(0,0,0,0.09)] dark:bg-[#1F1F1F] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_3px_10px_rgba(0,0,0,0.3)] dark:hover:shadow-[0_1px_2px_rgba(0,0,0,0.45),0_6px_18px_rgba(0,0,0,0.4)]"

const SIZES = {
    sm: "gap-2.5 rounded-xl px-3 py-2 text-[13px] leading-5",
    md: "gap-3 rounded-[14px] px-3.5 py-2.5 text-[15px] leading-6",
    lg: "gap-3.5 rounded-2xl px-4 py-3 text-[17px] leading-7",
} as const

export type EditableTextSize = keyof typeof SIZES

type CommonProps = Omit<
    ComponentProps<"input">,
    "value" | "onChange" | "size" | "className" | "onFocus" | "onBlur" | "onKeyDown"
>

export type EditableTextProps = CommonProps & {
    /** Last committed value (e.g. from the server/store). */
    value: string
    /** Called with the trimmed value, debounced while typing and flushed on blur/Enter. */
    onChange: (value: string) => void
    /** Debounce window for the in-flight `onChange`, in ms. */
    debounceMs?: number
    size?: EditableTextSize
    /** "card" matches the Task row look; "plain" is just the bare text, no chrome. */
    variant?: "card" | "plain"
    className?: string
    /** Skip committing empty strings and fall back to the last value instead. */
    allowEmpty?: boolean
    /**
     * Renders a height-auto-growing textarea that wraps instead of an
     * `<input>`, which can only scroll sideways. Enter still commits (no
     * newlines) unless `allowNewline` is set.
     */
    multiline?: boolean
    allowNewline?: boolean
    onFocus?: (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void
    onBlur?: (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void
    onKeyDown?: (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void
}

export function EditableText({
    value,
    onChange,
    debounceMs = 1500,
    size = "md",
    variant = "card",
    className,
    allowEmpty = false,
    multiline = false,
    allowNewline = false,
    onFocus,
    onBlur,
    onKeyDown,
    ...props
}: EditableTextProps) {
    const [draft, setDraft] = useState(value)
    const editingRef = useRef(false)
    const elementRef = useRef<HTMLTextAreaElement | null>(null)

    const { debounced, flush, cancel } = useDebouncedCallback(onChange, debounceMs)

    // Stay in sync with external updates (e.g. a refetch), but never clobber
    // what the user is actively typing.
    useEffect(() => {
        if (!editingRef.current) setDraft(value)
    }, [value])

    // Grows the textarea to fit its content instead of scrolling internally.
    useLayoutEffect(() => {
        const el = elementRef.current
        if (!el) return
        el.style.height = "auto"
        el.style.height = `${el.scrollHeight}px`
    }, [draft, multiline])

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

    const handleFocus = (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        editingRef.current = true
        onFocus?.(event)
    }

    const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const next = event.target.value
        setDraft(next)
        scheduleCommit(next)
    }

    const handleBlur = (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        editingRef.current = false
        const trimmed = draft.trim()
        if (trimmed && trimmed !== value) {
            flush(trimmed)
        } else if (!trimmed && !allowEmpty) {
            revert()
        } else {
            cancel()
        }
        onBlur?.(event)
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (event.key === "Enter" && !(multiline && allowNewline)) {
            event.preventDefault()
            event.currentTarget.blur()
        }
        if (event.key === "Escape") {
            revert()
            event.currentTarget.blur()
        }
        onKeyDown?.(event)
    }

    const sharedClassName = cn(
        "min-w-0 resize-none border-none bg-transparent font-medium tracking-[-0.01em] text-neutral-800 outline-none transition-shadow duration-300 placeholder:text-neutral-400 dark:text-neutral-100 dark:placeholder:text-neutral-500",
        // The card look is a fake button, so it keeps a focus ring for
        // accessibility. Plain text has nothing to ring around.
        variant === "card" && "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        variant === "card" && [CARD, SIZES[size]],
        className,
    )

    if (multiline) {
        return (
            <textarea
                {...(props as ComponentProps<"textarea">)}
                ref={elementRef}
                rows={1}
                value={draft}
                onFocus={handleFocus}
                onChange={handleChange}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
                className={cn(sharedClassName, "overflow-hidden whitespace-pre-wrap break-words")}
            />
        )
    }

    return (
        <input
            {...props}
            value={draft}
            onFocus={handleFocus}
            onChange={handleChange}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className={sharedClassName}
        />
    )
}

export default EditableText
