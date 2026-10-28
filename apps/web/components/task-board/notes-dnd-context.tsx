"use client"

import { createContext, useCallback, useContext, useRef } from "react"
import type { ReactNode } from "react"

type NotesDndContextValue = {
    /** Registers (or, with `null`, unregisters) a category's drop-zone element. */
    registerCategory: (categoryId: string, el: HTMLElement | null) => void
    /** Which registered category's drop zone contains this viewport point, if any. */
    getCategoryAtPoint: (clientX: number, clientY: number) => string | null
    /** The registered drop-zone element for a category, to read its notes' positions from. */
    getCategoryContainer: (categoryId: string) => HTMLElement | null
}

const NotesDndContext = createContext<NotesDndContextValue | null>(null)

/**
 * Lets a note being dragged figure out which category it's currently over —
 * each category panel registers its own drop-zone element here, and a drag
 * in progress just asks "which one contains this point".
 */
export function NotesDndProvider({ children }: { children: ReactNode }) {
    const categories = useRef(new Map<string, HTMLElement>())

    const registerCategory = useCallback((categoryId: string, el: HTMLElement | null) => {
        if (el) categories.current.set(categoryId, el)
        else categories.current.delete(categoryId)
    }, [])

    const getCategoryAtPoint = useCallback((clientX: number, clientY: number) => {
        for (const [categoryId, el] of categories.current) {
            const rect = el.getBoundingClientRect()
            if (clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom) {
                return categoryId
            }
        }
        return null
    }, [])

    const getCategoryContainer = useCallback((categoryId: string) => {
        return categories.current.get(categoryId) ?? null
    }, [])

    return (
        <NotesDndContext.Provider value={{ registerCategory, getCategoryAtPoint, getCategoryContainer }}>
            {children}
        </NotesDndContext.Provider>
    )
}

export function useNotesDnd() {
    const ctx = useContext(NotesDndContext)
    if (!ctx) throw new Error("useNotesDnd must be used within a NotesDndProvider")
    return ctx
}
