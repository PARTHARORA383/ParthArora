import type { Request, Response, NextFunction } from "express"
import ApiResponse from "../common/utils/response.js"
import ApiError from "../common/utils/error.js"
import TasksService from "./tasks.service.js"
import type { createTaskInput, updateTaskInput, reorderTaskInput } from "./tasks.types.js"

const TasksController = {

    createTask: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const input = req.body as createTaskInput
            const task = await TasksService.createTask(input.noteId, input)
            ApiResponse.created(res, task, 'Task created successfully')
        } catch (err) {
            next(err instanceof ApiError ? err : ApiError.internal())
        }
    }
    ,
    updateTask: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const id = String(req.params.id)
            const task = await TasksService.updateTask(id, req.body as updateTaskInput)
            ApiResponse.success(res, task, 'Task updated successfully')
        } catch (err) {
            next(err instanceof ApiError ? err : ApiError.internal())
        }
    }
    ,
    deleteTask: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const id = String(req.params.id)
            const task = await TasksService.deleteTask(id)
            ApiResponse.success(res, task, 'Task deleted successfully')
        } catch (err) {
            next(err instanceof ApiError ? err : ApiError.internal())
        }
    }
    ,
    reorderTask: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const id = String(req.params.id)
            const task = await TasksService.reorderTask(id, req.body as reorderTaskInput)
            ApiResponse.success(res, task, 'Task reordered successfully')
        } catch (err) {
            next(err instanceof ApiError ? err : ApiError.internal())
        }
    }

}

export default TasksController
