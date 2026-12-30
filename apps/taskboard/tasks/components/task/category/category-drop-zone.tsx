"use client"

import type { ReactNode } from "react"
import { useDroppable } from "@dnd-kit/core"
import { categoryDroppableId } from "../notes/notes-dnd-context"

/**
 * Registers its own element as a category's drop target — needed so a note
 * can be dropped into an empty category, or past the last note in a full one,
 * not just directly onto another note.
 */
export function CategoryDropZone({
    categoryId,
    className,
    children,
}: {
    categoryId: string
    className?: string
    children: ReactNode
}) {
    const { setNodeRef } = useDroppable({ id: categoryDroppableId(categoryId) })

    return (
        <div ref={setNodeRef} className={className}>
            {children}
        </div>
    )
}

export default CategoryDropZone
