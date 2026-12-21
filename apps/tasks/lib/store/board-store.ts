import { create } from "zustand"
import type { Category } from "@/lib/axios/types/category"
import type { Note } from "@/lib/axios/types/notes"

type PendingEditorAction =
    | { type: "close" }
    | { type: "open"; note: Note }
    | null

type BoardState = {
    categories: Category[]
    // Notes are fetched per category (GET /notes/:categoryId), so they're
    // kept grouped by categoryId rather than one flat list.
    notesByCategoryId: Record<string, Note[]>
    // The note the sheet is open for, if any. A "new" note is created via
    // the API first (so it has a real id) and then opened here like any
    // other — the sheet itself only ever edits/updates, never creates.
    noteEditor: Note | null
    noteEditorDirty: boolean
    pendingEditorAction: PendingEditorAction
    // Create requests still in flight, shown as skeleton placeholders until the real item (or an
    // error) arrives. Counts, so two quick clicks show two skeletons.
    creatingCategories: number
    // Notes whose reorder request is still in flight: shown dimmed and locked until it settles.
    reorderingNoteIds: Record<string, true>
    setNoteReordering: (noteId: string, reordering: boolean) => void
    // Notes a teammate just changed (noteId -> their name), shown highlighted for a few seconds.
    remoteChanges: Record<string, string>
    markRemoteChange: (noteId: string, actorName: string) => void
    creatingNotesByCategoryId: Record<string, number>
    adjustCreatingCategories: (delta: number) => void
    adjustCreatingNotes: (categoryId: string, delta: number) => void

    setCategories: (categories: Category[]) => void
    addCategory: (category: Category) => void
    updateCategory: (id: string, patch: Partial<Category>) => void
    removeCategory: (id: string) => void

    setNotesForCategory: (categoryId: string, notes: Note[]) => void
    addNote: (note: Note) => void
    updateNote: (categoryId: string, noteId: string, patch: Partial<Note>) => void
    removeNote: (categoryId: string, noteId: string) => void
    // Purely local reorder/reparent while a drag is in progress — no position
    // math, just moving the note to `toIndex` in `toCategoryId`'s array (which
    // may be the same array it's already in). The array's order IS the
    // display order; only a drop computes real `position` values from it.
    moveNote: (fromCategoryId: string, toCategoryId: string, noteId: string, toIndex: number) => void

    setNoteEditorDirty: (dirty: boolean) => void
    openNoteEditor: (note: Note) => void
    closeNoteEditor: () => void
    requestOpenNoteEditor: (note: Note) => void
    requestCloseNoteEditor: () => void
    confirmPendingEditorAction: () => void
    cancelPendingEditorAction: () => void
    resetBoard: () => void
}

const REMOTE_CHANGE_MS = 4000
const remoteChangeTimers = new Map<string, ReturnType<typeof setTimeout>>()

export const useBoardStore = create<BoardState>((set) => ({
    categories: [],
    notesByCategoryId: {},
    noteEditor: null,
    noteEditorDirty: false,
    pendingEditorAction: null,
    creatingCategories: 0,
    creatingNotesByCategoryId: {},
    reorderingNoteIds: {},
    remoteChanges: {},

    markRemoteChange: (noteId, actorName) => {
        set((state) => ({ remoteChanges: { ...state.remoteChanges, [noteId]: actorName } }))
        clearTimeout(remoteChangeTimers.get(noteId))
        remoteChangeTimers.set(
            noteId,
            setTimeout(() => {
                remoteChangeTimers.delete(noteId)
                set((state) => {
                    const rest = { ...state.remoteChanges }
                    delete rest[noteId]
                    return { remoteChanges: rest }
                })
            }, REMOTE_CHANGE_MS),
        )
    },

    setNoteReordering: (noteId, reordering) =>
        set((state) => {
            if (!!state.reorderingNoteIds[noteId] === reordering) return state
            const next = { ...state.reorderingNoteIds }
            if (reordering) next[noteId] = true
            else delete next[noteId]
            return { reorderingNoteIds: next }
        }),

    adjustCreatingCategories: (delta) =>
        set((state) => ({ creatingCategories: Math.max(0, state.creatingCategories + delta) })),

    adjustCreatingNotes: (categoryId, delta) =>
        set((state) => ({
            creatingNotesByCategoryId: {
                ...state.creatingNotesByCategoryId,
                [categoryId]: Math.max(0, (state.creatingNotesByCategoryId[categoryId] ?? 0) + delta),
            },
        })),

    setCategories: (categories) => set({ categories }),

    addCategory: (category) =>
        set((state) => ({ categories: [...state.categories, category] })),

    updateCategory: (id, patch) =>
        set((state) => ({
            categories: state.categories.map((category) =>
                category.id === id ? { ...category, ...patch } : category,
            ),
        })),

    removeCategory: (id) =>
        set((state) => {
            const { [id]: _removed, ...rest } = state.notesByCategoryId
            return {
                categories: state.categories.filter((category) => category.id !== id),
                notesByCategoryId: rest,
            }
        }),

    setNotesForCategory: (categoryId, notes) =>
        set((state) => {
            const updatedOpen = state.noteEditor
                ? notes.find((note) => note.id === state.noteEditor?.id)
                : undefined
            return {
                notesByCategoryId: { ...state.notesByCategoryId, [categoryId]: notes },
                noteEditor: updatedOpen ?? state.noteEditor,
            }
        }),

    addNote: (note) =>
        set((state) => ({
            notesByCategoryId: {
                ...state.notesByCategoryId,
                [note.categoryId]: [...(state.notesByCategoryId[note.categoryId] ?? []), note],
            },
        })),

    updateNote: (categoryId, noteId, patch) =>
        set((state) => ({
            notesByCategoryId: {
                ...state.notesByCategoryId,
                [categoryId]: (state.notesByCategoryId[categoryId] ?? []).map((note) =>
                    note.id === noteId ? { ...note, ...patch } : note,
                ),
            },
            noteEditor:
                state.noteEditor?.id === noteId
                    ? { ...state.noteEditor, ...patch }
                    : state.noteEditor,
        })),

    removeNote: (categoryId, noteId) =>
        set((state) => ({
            notesByCategoryId: {
                ...state.notesByCategoryId,
                [categoryId]: (state.notesByCategoryId[categoryId] ?? []).filter(
                    (note) => note.id !== noteId,
                ),
            },
            ...(state.noteEditor?.id === noteId
                ? { noteEditor: null, noteEditorDirty: false, pendingEditorAction: null }
                : {}),
        })),

    moveNote: (fromCategoryId, toCategoryId, noteId, toIndex) =>
        set((state) => {
            const fromNotes = state.notesByCategoryId[fromCategoryId] ?? []
            const fromIndex = fromNotes.findIndex((note) => note.id === noteId)
            if (fromIndex === -1) return state

            if (fromCategoryId === toCategoryId) {
                const reordered = fromNotes.slice()
                const [note] = reordered.splice(fromIndex, 1)
                reordered.splice(toIndex, 0, note!)
                return { notesByCategoryId: { ...state.notesByCategoryId, [toCategoryId]: reordered } }
            }

            const nextFrom = fromNotes.slice()
            const [note] = nextFrom.splice(fromIndex, 1)
            const nextTo = (state.notesByCategoryId[toCategoryId] ?? []).slice()
            nextTo.splice(toIndex, 0, { ...note!, categoryId: toCategoryId })

            return {
                notesByCategoryId: {
                    ...state.notesByCategoryId,
                    [fromCategoryId]: nextFrom,
                    [toCategoryId]: nextTo,
                },
                noteEditor:
                    state.noteEditor?.id === noteId
                        ? { ...state.noteEditor, categoryId: toCategoryId }
                        : state.noteEditor,
            }
        }),

    setNoteEditorDirty: (dirty) => set({ noteEditorDirty: dirty }),

    openNoteEditor: (note) =>
        set({ noteEditor: note, noteEditorDirty: false, pendingEditorAction: null }),

    closeNoteEditor: () =>
        set({ noteEditor: null, noteEditorDirty: false, pendingEditorAction: null }),

    requestOpenNoteEditor: (note) =>
        set((state) => {
            if (state.noteEditor && state.noteEditor.id !== note.id && state.noteEditorDirty) {
                return { pendingEditorAction: { type: "open", note } }
            }
            if (state.noteEditor?.id === note.id) return state
            return { noteEditor: note, noteEditorDirty: false, pendingEditorAction: null }
        }),

    requestCloseNoteEditor: () =>
        set((state) => {
            if (state.noteEditor && state.noteEditorDirty) {
                return { pendingEditorAction: { type: "close" } }
            }
            return { noteEditor: null, noteEditorDirty: false, pendingEditorAction: null }
        }),

    confirmPendingEditorAction: () =>
        set((state) => {
            const action = state.pendingEditorAction
            if (!action) return state
            if (action.type === "close") {
                return { noteEditor: null, noteEditorDirty: false, pendingEditorAction: null }
            }
            return { noteEditor: action.note, noteEditorDirty: false, pendingEditorAction: null }
        }),

    cancelPendingEditorAction: () => set({ pendingEditorAction: null }),

    resetBoard: () =>
        set({
            categories: [],
            notesByCategoryId: {},
            noteEditor: null,
            noteEditorDirty: false,
            pendingEditorAction: null,
            creatingCategories: 0,
            creatingNotesByCategoryId: {},
            reorderingNoteIds: {},
            remoteChanges: {},
        }),
}))
