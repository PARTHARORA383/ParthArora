"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createCategory } from "@/lib/axios/category"
import { useBoardStore } from "@/lib/store/board-store"

export function TaskHeader({ heading }: { heading: string }) {
    const categories = useBoardStore((state) => state.categories)
    const addCategory = useBoardStore((state) => state.addCategory)
    const [isCreating, setIsCreating] = useState(false)

    const handleAddCategory = async () => {
        setIsCreating(true)
        try {
            const maxPosition = categories.reduce(
                (max, category) => Math.max(max, category.position),
                0,
            )
            const category = await createCategory({
                title: "New Category",
                position: maxPosition + 1,
            })
            addCategory(category)
        } finally {
            setIsCreating(false)
        }
    }

    return (
        <div className="flex items-center justify-between px-4 py-3">
            <h1 className="text-xl font-medium">{heading}</h1>
            <Button onClick={handleAddCategory} disabled={isCreating} size="sm">
                <Plus />
                Add Category
            </Button>
        </div>
    )
}
