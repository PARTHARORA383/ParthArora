import type { Request, Response } from "express"
import ApiResponse from "../common/utils/response.js"
import ApiError from "../common/utils/error.js"
import CategoryService from "./category.service.js"
import type { categoryInput, updateCategoryInput } from "./category.types.js"

const CategoryController = {

    getCategories: async (_req: Request, res: Response) => {
        try {
            const categories = await CategoryService.getCategories()
            ApiResponse.success(res, categories, 'Categories fetched successfully')
        } catch (err) {
            console.error(err)
            const error = err instanceof ApiError ? err : ApiError.internal()
            error.send(res)
        }
    }
    ,
    createCategory: async (req: Request, res: Response) => {
        try {
            const category = await CategoryService.createCategory(req.body as categoryInput)
            ApiResponse.created(res, category, 'Category created successfully')
        } catch (err) {
            console.error(err)
            const error = err instanceof ApiError ? err : ApiError.internal()
            error.send(res)
        }
    }
    ,
    updateCategory: async (req: Request, res: Response) => {
        try {
            const id = String(req.params.id)
            const category = await CategoryService.updateCategory(id, req.body as updateCategoryInput)
            ApiResponse.success(res, category, 'Category updated successfully')
        } catch (err) {
            console.error(err)
            const error = err instanceof ApiError ? err : ApiError.internal()
            error.send(res)
        }
    }
    ,
    deleteCategory: async (req: Request, res: Response) => {
        try {
            const id = String(req.params.id)
            const category = await CategoryService.deleteCategory(id)
            ApiResponse.success(res, category, 'Category deleted successfully')
        } catch (err) {
            console.error(err)
            const error = err instanceof ApiError ? err : ApiError.internal()
            error.send(res)
        }
    }

}

export default CategoryController
