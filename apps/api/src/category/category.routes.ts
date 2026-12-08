import { Hono } from 'hono'
import type { AppEnv } from '../common/types/app.js'
import CategoryController from './category.controller.js'
import validateBody from '../common/middleware/validate.js'
import { categorySchema, updateCategorySchema } from './category.types.js'

const router = new Hono<AppEnv>()

router.get('/', CategoryController.getCategories)
router.post('/', validateBody(categorySchema), CategoryController.createCategory)
router.patch('/:id', validateBody(updateCategorySchema), CategoryController.updateCategory)
router.delete('/:id', CategoryController.deleteCategory)

export default router
