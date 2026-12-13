import ApiError from "../common/utils/error.js"
import { categoriesTable } from "../db/schema.js"
import { type categoryInput, type updateCategoryInput } from "./category.types.js"
import { and, asc, eq } from "drizzle-orm"
import type { Db } from "../db/index.js"

const CategoryService = {

    getCategories: async (db: Db, userId: string) => {
        return db
            .select()
            .from(categoriesTable)
            .where(eq(categoriesTable.userId, userId))
            .orderBy(asc(categoriesTable.position))
    }
    ,
    createCategory: async (db: Db, userId: string, input: categoryInput) => {
        const { title, position } = input

        const [newCategory] = await db.insert(categoriesTable).values({
            userId,
            title,
            position,
        }).returning()

        if (!newCategory) {
            throw ApiError.internal("Failed to create category")
        }

        return newCategory
    }
    ,
    updateCategory: async (db: Db, userId: string, id: string, input: updateCategoryInput) => {
        const [updatedCategory] = await db.update(categoriesTable)
            .set({ ...input, updatedAt: new Date() })
            .where(and(eq(categoriesTable.id, id), eq(categoriesTable.userId, userId)))
            .returning()

        if (!updatedCategory) {
            throw ApiError.notFound("Category not found")
        }

        return updatedCategory
    }
    ,
    deleteCategory: async (db: Db, userId: string, id: string) => {
        const [deleted] = await db.delete(categoriesTable)
            .where(and(eq(categoriesTable.id, id), eq(categoriesTable.userId, userId)))
            .returning()

        if (!deleted) {
            throw ApiError.notFound("Category not found")
        }

        return deleted
    }
}

export default CategoryService;
