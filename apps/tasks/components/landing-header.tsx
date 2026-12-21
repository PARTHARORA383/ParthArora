"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { PillButton } from "ui/components/pill-button"
import { LoginDialog } from "@/components/login-dialog"
import { TaskHeader } from "@/components/task/task-header"
import { TaskboardLogo } from "@/components/taskboard-logo"
import { authClient } from "@/lib/auth-client"
import { setSigningOut } from "@/lib/signing-out"

/**
 * The landing page's top bar, which also sends signed-in visitors on to /tasks. Signed in (briefly, while redirecting): the app's own header, so the logo, an Open Taskboard button and your avatar menu.
 * Signed out: the logo and a blue Login button.
 */
export function LandingHeader() {
    const { data: session, isPending } = authClient.useSession()
    const router = useRouter()
    const [loginOpen, setLoginOpen] = useState(false)

    // We have arrived: a sign-out is complete.
    useEffect(() => setSigningOut(false), [])

    // Signed in: the home page is the boards list. Signed out visitors stay on the landing page.
    const signedIn = !!session?.user
    useEffect(() => {
        if (signedIn) router.replace("/tasks")
    }, [signedIn, router])

    if (signedIn) {
        return (
            <TaskHeader
                heading={<TaskboardLogo />}
                presence={false}
                actions={
                    <PillButton asChild>
                        <Link href="/tasks">Open Taskboard</Link>
                    </PillButton>
                }
            />
        )
    }

    return (
        <div className="flex items-center justify-between px-4 py-3">
            <TaskboardLogo />
            {/* Nothing on the right until we know whether they are signed in, so it doesn't flash. */}
            {!isPending && (
                <PillButton onClick={() => setLoginOpen(true)}>Login</PillButton>
            )}
            <LoginDialog open={loginOpen} onOpenChange={setLoginOpen} />
        </div>
    )
}
