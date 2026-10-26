export interface Task {
    id: string
    noteId: string
    title: string
    position: number
    done: boolean
    deadline: string | null
    createdAt: string
    updatedAt: string
}

export interface CreateTaskInput {
    noteId: string
    title: string
    done?: boolean
    deadline?: string | null
}

export interface UpdateTaskInput {
    noteId?: string
    title?: string
    done?: boolean
    deadline?: string | null
}

export interface ReorderTaskInput {
    prevPosition?: number
    nextPosition?: number
}
