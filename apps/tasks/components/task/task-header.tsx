"use client"

import { Plus } from "lucide-react"
import { Button } from "ui/components/button"
import { useCreateCategory } from "@/lib/axios/query/category"
import { useBoardStore } from "@/lib/store/board-store"
import { ThemeToggle } from "@/components/task/theme-toggle"

export function TaskHeader({ heading }: { heading: string }) {
    const categories = useBoardStore((state) => state.categories)
    const addCategory = useBoardStore((state) => state.addCategory)
    const { mutateAsync: createCategory, isPending: isCreating } = useCreateCategory()

    const handleAddCategory = async () => {
        const maxPosition = categories.reduce(
            (max, category) => Math.max(max, category.position),
            0,
        )
        const category = await createCategory({
            title: "New Category",
            position: maxPosition + 1,
        })
        addCategory(category)
    }

    return (
        <div className="flex items-center justify-between px-4 py-3">
            <h1 className="text-xl font-medium">{heading}</h1>
            <div className="flex items-center gap-2">
                <ThemeToggle />
                <Button onClick={handleAddCategory} disabled={isCreating} size="sm">
                    <Plus />
                    Add Category
                </Button>
            </div>
        </div>
    )
}
