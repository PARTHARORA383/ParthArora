"use client"

import type { ReactNode } from "react"
import { useNotesDnd } from "./notes-dnd-context"

/** Registers its own element as a category's drop zone for note drag-and-drop. */
export function CategoryDropZone({
    categoryId,
    className,
    children,
}: {
    categoryId: string
    className?: string
    children: ReactNode
}) {
    const { registerCategory } = useNotesDnd()

    return (
        <div
            ref={(el) => registerCategory(categoryId, el)}
            className={className}
        >
            {children}
        </div>
    )
}

export default CategoryDropZone
