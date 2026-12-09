import ApiError from "../common/utils/error.js"
import { categoriesTable } from "../db/schema.js"
import { type categoryInput, type updateCategoryInput } from "./category.types.js"
import { eq } from "drizzle-orm"
import type { Db } from "../db/index.js"

const CategoryService = {

    getCategories: async (db: Db) => {
        return db.select().from(categoriesTable)
    }
    ,
    createCategory: async (db: Db, input: categoryInput) => {
        const { title, position } = input

        const [newCategory] = await db.insert(categoriesTable).values({
            title,
            position,
        }).returning()

        if (!newCategory) {
            throw ApiError.internal("Failed to create category")
        }

        return newCategory
    }
    ,
    updateCategory: async (db: Db, id: string, input: updateCategoryInput) => {
        const [existing] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, id))

        if (!existing) {
            throw ApiError.notFound("Category not found")
        }

        const [updatedCategory] = await db.update(categoriesTable)
            .set({ ...input, updatedAt: new Date() })
            .where(eq(categoriesTable.id, id))
            .returning()

        if (!updatedCategory) {
            throw ApiError.internal("Failed to update category")
        }

        return updatedCategory
    }
    ,
    deleteCategory: async (db: Db, id: string) => {
        const [existing] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, id))

        if (!existing) {
            throw ApiError.notFound("Category not found")
        }

        await db.delete(categoriesTable).where(eq(categoriesTable.id, id))

        return existing
    }
}

export default CategoryService;
