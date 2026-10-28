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
    /** Registers (or, with `null`, unregisters) the whole board's outer element. */
    registerBoard: (el: HTMLElement | null) => void
    /**
     * A stable ref-like object pointing at the whole board — passed straight
     * to Motion's `dragConstraints` so a dragged note can be moved between
     * categories but can never be rendered outside the board itself, however
     * its drag gesture ends up (including a drag that never gets a clean end).
     */
    boardRef: { current: HTMLElement | null }
}

const NotesDndContext = createContext<NotesDndContextValue | null>(null)

/**
 * Lets a note being dragged figure out which category it's currently over —
 * each category panel registers its own drop-zone element here, and a drag
 * in progress just asks "which one contains this point".
 */
export function NotesDndProvider({ children }: { children: ReactNode }) {
    const categories = useRef(new Map<string, HTMLElement>())
    const boardRef = useRef<HTMLElement | null>(null)

    const registerCategory = useCallback((categoryId: string, el: HTMLElement | null) => {
        if (el) categories.current.set(categoryId, el)
        else categories.current.delete(categoryId)
    }, [])

    const registerBoard = useCallback((el: HTMLElement | null) => {
        boardRef.current = el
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
        <NotesDndContext.Provider
            value={{ registerCategory, getCategoryAtPoint, getCategoryContainer, registerBoard, boardRef }}
        >
            {children}
        </NotesDndContext.Provider>
    )
}

export function useNotesDnd() {
    const ctx = useContext(NotesDndContext)
    if (!ctx) throw new Error("useNotesDnd must be used within a NotesDndProvider")
    return ctx
}
