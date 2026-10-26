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
