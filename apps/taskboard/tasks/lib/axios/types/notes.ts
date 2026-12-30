export interface Subtask {
    id: string
    categoryId: string
    parentId: string | null
    title: string
    content: string | null
    done: boolean
    position: number
    deadline: string | null
    createdAt: string
    updatedAt: string
}

export interface Note {
    id: string
    categoryId: string
    parentId: string | null
    title: string
    content: string | null
    done: boolean
    position: number
    deadline: string | null
    /** Optimistic-concurrency token; bumped by the server on every PUT. */
    version: number
    createdAt: string
    updatedAt: string
    subtasks?: Subtask[]
}

export interface CreateSubtaskInput {
    /** Client-generated id, so the note's document can reference the subtask before it is saved. */
    id?: string
    title: string
    content?: string | null
    done?: boolean
    deadline?: string | null
    position?: number
}

export interface UpdateSubtaskInput {
    id?: string
    title: string
    content?: string | null
    done?: boolean
    deadline?: string | null
    position?: number
}

export interface CreateNoteInput {
    categoryId: string
    title: string
    position: number
    content?: string | null
    done?: boolean
    deadline?: string | null
    subtasks?: CreateSubtaskInput[]
}

export interface UpdateNoteInput {
    /** Required whenever `content` or `subtasks` is sent. */
    version?: number
    categoryId?: string
    title?: string
    position?: number
    content?: string | null
    done?: boolean
    deadline?: string | null
    subtasks?: UpdateSubtaskInput[]
}

export interface ReorderNoteInput {
    prevPosition?: number
    nextPosition?: number
}
