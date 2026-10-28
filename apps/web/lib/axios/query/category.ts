import { useQuery } from "@tanstack/react-query"
import { getCategories } from "@/lib/axios/category"

export const categoryKeys = {
    all: ["categories"] as const,
}

export const useCategories = () =>
    useQuery({
        queryKey: categoryKeys.all,
        queryFn: getCategories,
    })
