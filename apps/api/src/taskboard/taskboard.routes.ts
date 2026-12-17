import { Hono } from 'hono'
import type { AppEnv } from '../common/types/app.js'
import TaskboardController from './taskboard.controller.js'
import { requireAuth } from '../common/middleware/auth.js'
import { userRateLimit } from '../common/middleware/rate-limit.js'
import validateBody, { validateUuidParam } from '../common/middleware/validate.js'
import { taskboardSchema, updateTaskboardSchema } from './taskboard.types.js'

const router = new Hono<AppEnv>()

router.use('*', requireAuth)
router.use('*', userRateLimit)

router.get('/', TaskboardController.getTaskboards)
router.get('/:id', validateUuidParam('id'), TaskboardController.getTaskboard)
router.post('/', validateBody(taskboardSchema), TaskboardController.createTaskboard)
router.patch('/:id', validateUuidParam('id'), validateBody(updateTaskboardSchema), TaskboardController.updateTaskboard)
router.delete('/:id', validateUuidParam('id'), TaskboardController.deleteTaskboard)

export default router
