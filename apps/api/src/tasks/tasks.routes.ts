import { Router } from 'express'
import TasksController from './tasks.controller.js'
import validateBody from '../common/middleware/validate.js'
import { createTaskSchema, updateTaskSchema, reorderTaskSchema } from './tasks.types.js'

const router = Router()

router.post('/', validateBody(createTaskSchema), TasksController.createTask)
router.put('/:id', validateBody(updateTaskSchema), TasksController.updateTask)
router.delete('/:id', TasksController.deleteTask)
router.patch('/:id/reorder', validateBody(reorderTaskSchema), TasksController.reorderTask)

export default router
