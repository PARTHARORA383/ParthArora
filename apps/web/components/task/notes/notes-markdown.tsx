"use client"

import ReactMarkdown from "react-markdown"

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

export type NotesMarkdownProps = {
    /** Markdown source — e.g. a note or task title as typed and stored. */
    value: string
    className?: string
}

/** Renders a short line of markdown (bold/italic/links/lists/code) inline. */
export function NotesMarkdown({ value, className }: NotesMarkdownProps) {
    return (
        <span className={className}>
            <ReactMarkdown components={MARKDOWN_COMPONENTS}>{value}</ReactMarkdown>
        </span>
    )
}

export default NotesMarkdown
