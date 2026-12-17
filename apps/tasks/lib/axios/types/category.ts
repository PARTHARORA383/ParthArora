export interface Category {
    id: string
    title: string
    position: number
    createdAt: string
    updatedAt: string
}

export interface CreateCategoryInput {
    title: string
    position: number
    taskboardId: string
}

export interface UpdateCategoryInput {
    title?: string
    position?: number
}
