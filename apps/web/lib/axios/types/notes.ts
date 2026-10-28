import type { Task } from "./tasks"

export interface NoteTaskInput {
    title: string
    position: number
    deadline?: string | null
}

export interface Note {
    id: string
    categoryId: string
    title: string
    position: number
    deadline: string | null
    createdAt: string
    updatedAt: string
}

// Shape returned by GET /notes/:categoryId — a note with its tasks nested in.
export interface NoteWithTasks extends Note {
    tasks: Task[]
}

export interface CreateNoteInput {
    categoryId: string
    title: string
    position: number
    deadline?: string | null
    tasks?: NoteTaskInput[]
}

export interface UpdateNoteInput {
    categoryId?: string
    title?: string
    position?: number
    deadline?: string | null
}

export interface ReorderNoteInput {
    prevPosition?: number
    nextPosition?: number
}
