"use client"

import { Editor } from "ui/editor"
import { cn } from "@/lib/utils"

export type NotesBodyProps = {
    content?: string
    onChange?: (content: string) => void
    placeholder?: string
    className?: string
}

/** Grows with its content — no fixed/aspect height, no internal scroll. */
export function NotesBody({ content, onChange, placeholder = "Add a task", className }: NotesBodyProps) {
    return (
        <div className={cn("flex flex-col", className)}>
            <Editor
                content={content}
                onChange={onChange}
                config={{
                    placeholder,
                    features: { headings: false, tables: false, dragHandle: false },
                }}
            />
        </div>
    )
}

export default NotesBody
