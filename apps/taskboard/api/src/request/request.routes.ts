import { Hono } from 'hono'
import type { AppEnv } from '../common/types/app.js'
import RequestController from './request.controller.js'
import { requireAuth } from '../common/middleware/auth.js'
import validateBody from '../common/middleware/validate.js'
import { requestSchema } from './request.types.js'

const router = new Hono<AppEnv>()

router.use('*', requireAuth)

router.post('/', validateBody(requestSchema), RequestController.createRequest)

export default router
