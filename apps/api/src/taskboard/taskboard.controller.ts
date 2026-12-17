import type { Context } from "hono"
import type { AppEnv } from "../common/types/app.js"
import ApiResponse from "../common/utils/response.js"
import TaskboardService from "./taskboard.service.js"
import type { taskboardInput, updateTaskboardInput } from "./taskboard.types.js"

const TaskboardController = {

    getTaskboards: async (c: Context<AppEnv>) => {
        const userId = c.get('user').id
        const taskboards = await TaskboardService.getTaskboards(c.get('db'), userId)
        return ApiResponse.success(c, taskboards, 'Taskboards fetched successfully')
    }
    ,
    getTaskboard: async (c: Context<AppEnv>) => {
        const userId = c.get('user').id
        const id = c.req.param('id') as string
        const taskboard = await TaskboardService.getTaskboard(c.get('db'), userId, id)
        return ApiResponse.success(c, taskboard, 'Taskboard fetched successfully')
    }
    ,
    createTaskboard: async (c: Context<AppEnv>) => {
        const userId = c.get('user').id
        const taskboard = await TaskboardService.createTaskboard(
            c.get('db'),
            userId,
            c.get('validatedBody') as taskboardInput,
        )
        return ApiResponse.created(c, taskboard, 'Taskboard created successfully')
    }
    ,
    updateTaskboard: async (c: Context<AppEnv>) => {
        const userId = c.get('user').id
        const id = c.req.param('id') as string
        const taskboard = await TaskboardService.updateTaskboard(
            c.get('db'),
            userId,
            id,
            c.get('validatedBody') as updateTaskboardInput,
        )
        return ApiResponse.success(c, taskboard, 'Taskboard updated successfully')
    }
    ,
    deleteTaskboard: async (c: Context<AppEnv>) => {
        const userId = c.get('user').id
        const id = c.req.param('id') as string
        const taskboard = await TaskboardService.deleteTaskboard(c.get('db'), userId, id)
        return ApiResponse.success(c, taskboard, 'Taskboard deleted successfully')
    }

}

export default TaskboardController
