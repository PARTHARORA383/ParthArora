import { Hono } from 'hono'
import type { AppEnv } from '../../common/types/app.js'
import CategoryController from './category.controller.js'
import { requireAuth } from '../../common/middleware/auth.js'
import { userRateLimit } from '../../common/middleware/rate-limit.js'
import validateBody, { validateQuery, validateUuidParam } from '../../common/middleware/validate.js'
import { categorySchema, updateCategorySchema, getCategoriesQuerySchema } from './category.types.js'

const router = new Hono<AppEnv>()

router.use('*', requireAuth)
router.use('*', userRateLimit)

router.get('/', validateQuery(getCategoriesQuerySchema), CategoryController.getCategories)
router.post('/', validateBody(categorySchema), CategoryController.createCategory)
router.patch('/:id', validateUuidParam('id'), validateBody(updateCategorySchema), CategoryController.updateCategory)
router.delete('/:id', validateUuidParam('id'), CategoryController.deleteCategory)

export default router
