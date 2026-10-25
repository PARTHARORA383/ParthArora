import ApiError from "../common/utils/error.js"
import { db } from "../db/index.js"
import { categoriesTable } from "../db/schema.js"
import { type categoryInput, type updateCategoryInput } from "./category.types.js"
import { eq } from "drizzle-orm"

const CategoryService = {

    getCategories: async () => {
        return db.select().from(categoriesTable)
    }
    ,
    createCategory: async (input: categoryInput) => {
        const { title, position } = input

        const [existing] = await db.select().from(categoriesTable).where(eq(categoriesTable.title, title))

        if (existing) {
            throw ApiError.badRequest("Category with this title already exists")
        }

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
    updateCategory: async (id: string, input: updateCategoryInput) => {
        const [existing] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, id))

        if (!existing) {
            throw ApiError.notFound("Category not found")
        }

        if (input.title) {
            const [titleTaken] = await db.select().from(categoriesTable).where(eq(categoriesTable.title, input.title))

            if (titleTaken && titleTaken.id !== id) {
                throw ApiError.badRequest("Category with this title already exists")
            }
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
    deleteCategory: async (id: string) => {
        const [existing] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, id))

        if (!existing) {
            throw ApiError.notFound("Category not found")
        }

        await db.delete(categoriesTable).where(eq(categoriesTable.id, id))

        return existing
    }
}

export default CategoryService;
