"use client"

import type { ReactNode } from "react"
import { useNotesDnd } from "./notes-dnd-context"

/** Registers its own element as the whole board's bounds for note dragging. */
export function BoardContainer({ className, children }: { className?: string; children: ReactNode }) {
    const { registerBoard } = useNotesDnd()

    return (
        <div ref={(el) => registerBoard(el)} className={className}>
            {children}
        </div>
    )
}

export default BoardContainer
