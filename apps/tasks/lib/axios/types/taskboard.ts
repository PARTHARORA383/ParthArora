export interface Taskboard {
    id: string
    name: string
    ownerId: string
    position: number
    createdAt: string
    updatedAt: string
}

export interface UpdateTaskboardInput {
    name?: string
    position?: number
}

export interface CreateTaskboardInput {
    name: string
    position?: number
}
