"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ImageIcon, LogOut, Plus } from "lucide-react"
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
import { useCreateNote } from "@/lib/axios/query/notes"
import { queryClient } from "@/lib/axios/query/query-client"
import { useBoardStore } from "@/lib/store/board-store"
import { ThemeTabs } from "@/components/task/theme-tabs"
import { ChangeAvatarDialog } from "@/components/task/change-avatar-dialog"
import { setSigningOut } from "@/lib/signing-out"
import { UserAvatar } from "@/components/user-avatar"
import { RequestDialog } from "@/components/request/request"

export function TaskHeader({
    heading,
    taskboardId,
    backHref,
    actions,
    presence,
}: {
    /** The page title, or any node (e.g. the logo on the landing page). */
    heading: ReactNode
    /** Set on a taskboard page: shows "Add Category", which adds to this board. */
    taskboardId?: string
    /** Shows a back arrow before the heading that goes here. */
    backHref?: string
    /** Extra buttons for the page, shown where "Add Category" would be. */
    actions?: ReactNode
    /** Shown in place of "Request a feature" (e.g. who is online on a taskboard). `false` shows nothing there. */
    presence?: ReactNode | false
}) {
    const router = useRouter()
    const { data: session } = authClient.useSession()
    const categories = useBoardStore((state) => state.categories)
    const addCategory = useBoardStore((state) => state.addCategory)
    const addNote = useBoardStore((state) => state.addNote)
    const adjustCreatingCategories = useBoardStore((state) => state.adjustCreatingCategories)
    const resetBoard = useBoardStore((state) => state.resetBoard)
    const { mutateAsync: createCategory, isPending: isCreating } = useCreateCategory()
    const { mutateAsync: createNote } = useCreateNote()
    const [isSigningOut, setIsSigningOut] = useState(false)
    const [requestOpen, setRequestOpen] = useState(false)
    const [avatarOpen, setAvatarOpen] = useState(false)

    const handleAddCategory = async () => {
        if (!taskboardId) return
        const maxPosition = categories.reduce(
            (max, category) => Math.max(max, category.position),
            0,
        )
        // A skeleton column shows at the end of the board while the request is in flight, and goes
        // away as soon as the real category is added, or the request fails.
        adjustCreatingCategories(1)
        let skeletonShown = true
        const hideSkeleton = () => {
            if (!skeletonShown) return
            skeletonShown = false
            adjustCreatingCategories(-1)
        }
        try {
            const category = await createCategory({
                title: "New Category",
                position: maxPosition + 1,
                taskboardId,
            })
            // Every new category starts with one empty note, created before anything is shown so the
            // column never appears empty. If only the note fails, the category is still kept.
            let firstNote: Awaited<ReturnType<typeof createNote>> | null = null
            let noteError: unknown = null
            try {
                firstNote = await createNote({ categoryId: category.id, title: "", position: 1 })
            } catch (err) {
                noteError = err
            }
            addCategory(category)
            if (firstNote) addNote(firstNote)
            hideSkeleton()
            if (noteError) statusToast.error(getApiErrorMessage(noteError, "Category created, but its first note couldn't be added"))
            await queryClient.invalidateQueries({ queryKey: categoryKeys.all })
        } catch (err) {
            hideSkeleton()
            statusToast.error(getApiErrorMessage(err, "Failed to create category"))
        }
    }

    const handleLogout = async () => {
        setIsSigningOut(true)
        setSigningOut(true)
        try {
            await authClient.signOut()
        } finally {
            resetBoard()
            queryClient.clear()
            router.replace("/")
        }
    }

    const user = session?.user

    return (
        <div className="flex items-center justify-between px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
                {backHref && (
                    <Link
                        href={backHref}
                        aria-label="Back to all taskboards"
                        className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                    </Link>
                )}
                {typeof heading === "string" ? <h1 className="truncate text-xl font-medium">{heading}</h1> : heading}
            </div>
            <div className="flex items-center gap-2">
                {presence === false ? null : (presence ?? (
                    <PillButton variant="secondary" onClick={() => setRequestOpen(true)}>
                        Request a feature
                    </PillButton>
                ))}
                {taskboardId && (
                    <PillButton onClick={handleAddCategory} disabled={isCreating}>
                        <Plus />
                        Add Category
                    </PillButton>
                )}
                {actions}
                {user && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                aria-label="Account menu"
                                className="flex size-8 pointer-coarse:size-11 shrink-0 items-center justify-center overflow-hidden rounded-full p-0 outline-none ring-offset-background transition-shadow hover:ring-2 hover:ring-muted-foreground/30 hover:ring-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-[state=open]:ring-2 data-[state=open]:ring-muted-foreground/30 data-[state=open]:ring-offset-2"
                            >
                                <UserAvatar user={user} className="size-full text-xs font-semibold" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-64">
                            <DropdownMenuLabel className="flex items-center gap-3 font-normal">
                                <UserAvatar user={user} className="size-9 text-sm font-semibold" />
                                <div className="flex min-w-0 flex-col gap-0.5">
                                    <p className="truncate text-sm font-medium leading-none">{user.name}</p>
                                    <p className="truncate text-xs leading-none text-muted-foreground">
                                        {user.email}
                                    </p>
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onSelect={() => setAvatarOpen(true)}>
                                <ImageIcon />
                                Change avatar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <ThemeTabs />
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
            {user && <ChangeAvatarDialog user={user} open={avatarOpen} onOpenChange={setAvatarOpen} />}
        </div>
    )
}
