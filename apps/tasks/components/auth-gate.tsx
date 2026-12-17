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
            router.replace("/login")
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
