"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { LogOut, Plus } from "lucide-react"
import { statusToast } from "@/components/task/status-toast"
import { PillButton } from "ui/components/pill-button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "ui/components/dropdown-menu"
import { authClient } from "@/lib/auth-client"
import { getApiErrorMessage } from "@/lib/axios/error"
import { categoryKeys, useCreateCategory } from "@/lib/axios/query/category"
import { queryClient } from "@/lib/axios/query/query-client"
import { useBoardStore } from "@/lib/store/board-store"
import { ThemeToggle } from "@/components/task/theme-toggle"
import { RequestDialog } from "@/components/request/request"

export function TaskHeader({ heading }: { heading: string }) {
    const router = useRouter()
    const { data: session } = authClient.useSession()
    const categories = useBoardStore((state) => state.categories)
    const addCategory = useBoardStore((state) => state.addCategory)
    const resetBoard = useBoardStore((state) => state.resetBoard)
    const { mutateAsync: createCategory, isPending: isCreating } = useCreateCategory()
    const [isSigningOut, setIsSigningOut] = useState(false)
    const [requestOpen, setRequestOpen] = useState(false)

    const handleAddCategory = async () => {
        const maxPosition = categories.reduce(
            (max, category) => Math.max(max, category.position),
            0,
        )
        try {
            const category = await createCategory({
                title: "New Category",
                position: maxPosition + 1,
            })
            addCategory(category)
            await queryClient.invalidateQueries({ queryKey: categoryKeys.all })
        } catch (err) {
            statusToast.error(getApiErrorMessage(err, "Failed to create category"))
        }
    }

    const handleLogout = async () => {
        setIsSigningOut(true)
        try {
            await authClient.signOut()
        } finally {
            resetBoard()
            queryClient.clear()
            router.replace("/login")
        }
    }

    const user = session?.user
    const initials = (user?.name || user?.email || "U")
        .trim()
        .slice(0, 2)
        .toUpperCase()

    return (
        <div className="flex items-center justify-between px-4 py-3">
            <h1 className="text-xl font-medium">{heading}</h1>
            <div className="flex items-center gap-2">
                <PillButton variant="secondary" onClick={() => setRequestOpen(true)}>
                    Request a feature
                </PillButton>
                <ThemeToggle />
                <PillButton onClick={handleAddCategory} disabled={isCreating}>
                    <Plus />
                    Add Category
                </PillButton>
                {user && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <PillButton
                                variant="secondary"
                                className="gap-2"
                                aria-label="Account menu"
                            >
                                <span className="flex size-5 items-center justify-center rounded-full bg-muted text-[10px] font-semibold">
                                    {initials}
                                </span>
                                <span className="hidden max-w-32 truncate sm:inline">
                                    {user.name || user.email}
                                </span>
                            </PillButton>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel className="font-normal">
                                <div className="flex flex-col space-y-0.5">
                                    <p className="text-sm font-medium leading-none">{user.name}</p>
                                    <p className="text-xs text-muted-foreground leading-none">
                                        {user.email}
                                    </p>
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                variant="destructive"
                                disabled={isSigningOut}
                                onSelect={handleLogout}
                            >
                                <LogOut />
                                {isSigningOut ? "Signing out..." : "Sign out"}
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
            <RequestDialog open={requestOpen} onOpenChange={setRequestOpen} />
        </div>
    )
}
