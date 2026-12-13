import type { Context } from "hono"
import type { AppEnv } from "../common/types/app.js"
import ApiResponse from "../common/utils/response.js"
import ApiError from "../common/utils/error.js"
import CategoryService from "./category.service.js"
import type { categoryInput, updateCategoryInput } from "./category.types.js"

const CategoryController = {

    getCategories: async (c: Context<AppEnv>) => {
        try {
            const userId = c.get('user').id
            const categories = await CategoryService.getCategories(c.get('db'), userId)
            return ApiResponse.success(c, categories, 'Categories fetched successfully')
        } catch (err) {
            throw err instanceof ApiError ? err : ApiError.internal()
        }
    }
    ,
    createCategory: async (c: Context<AppEnv>) => {
        try {
            const userId = c.get('user').id
            const category = await CategoryService.createCategory(
                c.get('db'),
                userId,
                c.get('validatedBody') as categoryInput,
            )
            return ApiResponse.created(c, category, 'Category created successfully')
        } catch (err) {
            throw err instanceof ApiError ? err : ApiError.internal()
        }
    }
    ,
    updateCategory: async (c: Context<AppEnv>) => {
        try {
            const userId = c.get('user').id
            const id = c.req.param('id') as string
            const category = await CategoryService.updateCategory(
                c.get('db'),
                userId,
                id,
                c.get('validatedBody') as updateCategoryInput,
            )
            return ApiResponse.success(c, category, 'Category updated successfully')
        } catch (err) {
            throw err instanceof ApiError ? err : ApiError.internal()
        }
    }
    ,
    deleteCategory: async (c: Context<AppEnv>) => {
        try {
            const userId = c.get('user').id
            const id = c.req.param('id') as string
            const category = await CategoryService.deleteCategory(c.get('db'), userId, id)
            return ApiResponse.success(c, category, 'Category deleted successfully')
        } catch (err) {
            throw err instanceof ApiError ? err : ApiError.internal()
        }
    }

}

export default CategoryController
