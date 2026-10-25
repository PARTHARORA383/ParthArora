import { db } from "../db/index.js"
import { categoriesTable } from "../db/schema.js"

const CategoryService = {

    getCategories: async () => {
        return db.select().from(categoriesTable)
    }

}

export default CategoryService
