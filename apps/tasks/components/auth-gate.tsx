"use client"

import { useEffect, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { useBoardStore } from "@/lib/store/board-store"

/** Renders its children only for a signed-in user; otherwise sends them to the login page. */
export function AuthGate({ children }: { children: ReactNode }) {
    const router = useRouter()
    const { data: session, isPending } = authClient.useSession()
    const resetBoard = useBoardStore((state) => state.resetBoard)

    useEffect(() => {
        if (!isPending && !session?.user) {
            resetBoard()
            // Remember where they were going (e.g. an invitation link) so sign-in can bring them back.
            const here = `${window.location.pathname}${window.location.search}`
            router.replace(here === "/tasks" ? "/login" : `/login?next=${encodeURIComponent(here)}`)
        }
    }, [isPending, session, resetBoard, router])

    if (isPending || !session?.user) {
        return (
            <div className="flex h-screen items-center justify-center bg-background text-sm text-muted-foreground">
                {isPending ? "Loading your workspace..." : "Redirecting to login..."}
            </div>
        )
    }

    return <>{children}</>
}
