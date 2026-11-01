"use client"

import { Bold, Code, Italic } from "lucide-react"
import type { CSSProperties, MouseEvent } from "react"
import { cn } from "@/lib/utils"

export type NotesFormattingToolbarProps = {
    style: CSSProperties
    onBold: () => void
    onItalic: () => void
    onCode: () => void
    className?: string
}

// Clicking a button would normally blur the textarea first (losing the very
// selection we're about to format) — mousedown fires before that blur, so
// preventing its default there keeps focus (and the selection) right where
// it is. The actual action still runs on click, same as a normal button.
const keepSelection = (event: MouseEvent) => event.preventDefault()

/**
 * A small floating bar of formatting actions, positioned by the caller
 * (typically over the current text selection). Only wraps selected text in
 * markdown syntax — it doesn't track or reflect which formatting, if any,
 * is already applied.
 */
export function NotesFormattingToolbar({ style, onBold, onItalic, onCode, className }: NotesFormattingToolbarProps) {
    return (
        <div
            style={style}
            onMouseDown={keepSelection}
            className={cn(
                "fixed z-50 flex items-center gap-0.5 rounded-lg bg-neutral-900 p-1 text-neutral-100 shadow-lg",
                className,
            )}
        >
            <button
                type="button"
                onClick={onBold}
                aria-label="Bold"
                className="flex size-7 items-center justify-center rounded-md hover:bg-neutral-700"
            >
                <Bold className="size-4" />
            </button>
            <button
                type="button"
                onClick={onItalic}
                aria-label="Italic"
                className="flex size-7 items-center justify-center rounded-md hover:bg-neutral-700"
            >
                <Italic className="size-4" />
            </button>
            <button
                type="button"
                onClick={onCode}
                aria-label="Code"
                className="flex size-7 items-center justify-center rounded-md hover:bg-neutral-700"
            >
                <Code className="size-4" />
            </button>
        </div>
    )
}

export default NotesFormattingToolbar
