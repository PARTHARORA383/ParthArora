"use client"

import { useEffect, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { LoginDialog } from "@/components/login-dialog"
import { authClient } from "@/lib/auth-client"
import { isSigningOut } from "@/lib/signing-out"
import { useBoardStore } from "@/lib/store/board-store"

/**
 * Renders its children only for a signed-in user. Otherwise the sign-in dialog opens over this page
 * (and brings them back here afterwards, e.g. to an invitation link); closing it goes to the home page.
 */
export function AuthGate({ children }: { children: ReactNode }) {
    const router = useRouter()
    const { data: session, isPending } = authClient.useSession()
    const resetBoard = useBoardStore((state) => state.resetBoard)
    const [open, setOpen] = useState(true)

    const signedOut = !isPending && !session?.user
    useEffect(() => {
        if (signedOut) resetBoard()
    }, [signedOut, resetBoard])

    // Just signed out on purpose: we are on our way to the home page, so show nothing (not the dialog).
    if (signedOut && isSigningOut()) return <div className="h-screen bg-background" />

    if (signedOut) {
        return (
            <div className="relative flex h-screen items-center justify-center overflow-hidden bg-background">
                {/* Something colourful behind the glass. */}
                <div aria-hidden className="absolute -top-24 -left-24 size-96 rounded-full bg-blue-500/30 blur-3xl" />
                <div aria-hidden className="absolute -right-24 -bottom-24 size-96 rounded-full bg-violet-500/25 blur-3xl" />
                <LoginDialog
                    open={open}
                    onOpenChange={(next) => {
                        setOpen(next)
                        if (!next) router.replace("/")
                    }}
                />
            </div>
        )
    }

    if (isPending) {
        return <div className="flex h-screen items-center justify-center bg-background text-sm text-muted-foreground">Loading your workspace...</div>
    }

    return <>{children}</>
}
