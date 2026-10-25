import type { Request, Response, NextFunction } from "express"
import ApiResponse from "../common/utils/response.js"
import ApiError from "../common/utils/error.js"
import CategoryService from "./category.service.js"

const CategoryController = {

    getCategories: async (_req: Request, res: Response, next: NextFunction) => {
        try {
            const categories = await CategoryService.getCategories()
            ApiResponse.success(res, categories, 'Categories fetched successfully')
        } catch (err) {
            next(err instanceof ApiError ? err : ApiError.internal())
        }
    }

}

export default CategoryController
