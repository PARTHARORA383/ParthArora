export interface Note {
    id: string
    categoryId: string
    title: string
    content: string | null
    done: boolean
    position: number
    deadline: string | null
    createdAt: string
    updatedAt: string
}

export interface CreateNoteInput {
    categoryId: string
    title: string
    position: number
    content?: string
    done?: boolean
    deadline?: string | null
}

export interface UpdateNoteInput {
    categoryId?: string
    title?: string
    position?: number
    content?: string
    done?: boolean
    deadline?: string | null
}

export interface ReorderNoteInput {
    prevPosition?: number
    nextPosition?: number
}
