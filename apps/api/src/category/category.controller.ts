import type { Request, Response, NextFunction } from "express"
import ApiResponse from "../common/utils/response.js"
import ApiError from "../common/utils/error.js"
import CategoryService from "./category.service.js"
import type { categoryInput, updateCategoryInput } from "./category.types.js"

const CategoryController = {

    getCategories: async (_req: Request, res: Response, next: NextFunction) => {
        try {
            const categories = await CategoryService.getCategories()
            ApiResponse.success(res, categories, 'Categories fetched successfully')
        } catch (err) {
            next(err instanceof ApiError ? err : ApiError.internal())
        }
    }
    ,
    createCategory: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const category = await CategoryService.createCategory(req.body as categoryInput)
            ApiResponse.created(res, category, 'Category created successfully')
        } catch (err) {
            next(err instanceof ApiError ? err : ApiError.internal())
        }
    }
    ,
    updateCategory: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const id = String(req.params.id)
            const category = await CategoryService.updateCategory(id, req.body as updateCategoryInput)
            ApiResponse.success(res, category, 'Category updated successfully')
        } catch (err) {
            next(err instanceof ApiError ? err : ApiError.internal())
        }
    }
    ,
    deleteCategory: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const id = String(req.params.id)
            const category = await CategoryService.deleteCategory(id)
            ApiResponse.success(res, category, 'Category deleted successfully')
        } catch (err) {
            next(err instanceof ApiError ? err : ApiError.internal())
        }
    }

}

export default CategoryController
