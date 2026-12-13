import { Hono } from 'hono'
import type { AppEnv } from '../common/types/app.js'
import CategoryController from './category.controller.js'
import { requireAuth } from '../common/middleware/auth.js'
import validateBody, { validateUuidParam } from '../common/middleware/validate.js'
import { categorySchema, updateCategorySchema } from './category.types.js'

const router = new Hono<AppEnv>()

router.use('*', requireAuth)

router.get('/', CategoryController.getCategories)
router.post('/', validateBody(categorySchema), CategoryController.createCategory)
router.patch('/:id', validateUuidParam('id'), validateBody(updateCategorySchema), CategoryController.updateCategory)
router.delete('/:id', validateUuidParam('id'), CategoryController.deleteCategory)

export default router
