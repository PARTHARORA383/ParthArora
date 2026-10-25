import { Router } from 'express'
import CategoryController from './category.controller.js'
import validateBody from '../common/middleware/validate.js'
import { categorySchema, updateCategorySchema } from './category.types.js'

const router = Router()

router.get('/', CategoryController.getCategories)
router.post('/', validateBody(categorySchema), CategoryController.createCategory)
router.patch('/:id', validateBody(updateCategorySchema), CategoryController.updateCategory)
router.delete('/:id', CategoryController.deleteCategory)

export default router
