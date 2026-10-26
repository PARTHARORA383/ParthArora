import { create } from "zustand"
import type { Category } from "@/lib/axios/types/category"
import type { NoteWithTasks } from "@/lib/axios/types/notes"
import type { Task } from "@/lib/axios/types/tasks"

type BoardState = {
    categories: Category[]
    // Notes are fetched per category (GET /notes/:categoryId), so they're
    // kept grouped by categoryId rather than one flat list.
    notesByCategoryId: Record<string, NoteWithTasks[]>

    setCategories: (categories: Category[]) => void
    addCategory: (category: Category) => void
    updateCategory: (id: string, patch: Partial<Category>) => void
    removeCategory: (id: string) => void

    setNotesForCategory: (categoryId: string, notes: NoteWithTasks[]) => void
    addNote: (note: NoteWithTasks) => void
    updateNote: (categoryId: string, noteId: string, patch: Partial<NoteWithTasks>) => void
    removeNote: (categoryId: string, noteId: string) => void

    addTask: (categoryId: string, noteId: string, task: Task) => void
    updateTask: (categoryId: string, noteId: string, taskId: string, patch: Partial<Task>) => void
    removeTask: (categoryId: string, noteId: string, taskId: string) => void
}

export const useBoardStore = create<BoardState>((set) => ({
    categories: [],
    notesByCategoryId: {},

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
        set((state) => ({
            notesByCategoryId: { ...state.notesByCategoryId, [categoryId]: notes },
        })),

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
        })),

    removeNote: (categoryId, noteId) =>
        set((state) => ({
            notesByCategoryId: {
                ...state.notesByCategoryId,
                [categoryId]: (state.notesByCategoryId[categoryId] ?? []).filter(
                    (note) => note.id !== noteId,
                ),
            },
        })),

    addTask: (categoryId, noteId, task) =>
        set((state) => ({
            notesByCategoryId: {
                ...state.notesByCategoryId,
                [categoryId]: (state.notesByCategoryId[categoryId] ?? []).map((note) =>
                    note.id === noteId ? { ...note, tasks: [...note.tasks, task] } : note,
                ),
            },
        })),

    updateTask: (categoryId, noteId, taskId, patch) =>
        set((state) => ({
            notesByCategoryId: {
                ...state.notesByCategoryId,
                [categoryId]: (state.notesByCategoryId[categoryId] ?? []).map((note) =>
                    note.id === noteId
                        ? {
                            ...note,
                            tasks: note.tasks.map((task) =>
                                task.id === taskId ? { ...task, ...patch } : task,
                            ),
                        }
                        : note,
                ),
            },
        })),

    removeTask: (categoryId, noteId, taskId) =>
        set((state) => ({
            notesByCategoryId: {
                ...state.notesByCategoryId,
                [categoryId]: (state.notesByCategoryId[categoryId] ?? []).map((note) =>
                    note.id === noteId
                        ? { ...note, tasks: note.tasks.filter((task) => task.id !== taskId) }
                        : note,
                ),
            },
        })),
}))
