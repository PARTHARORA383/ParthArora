"use client"

import Link from "next/link"
import { useState } from "react"
import { PillButton } from "ui/components/pill-button"
import { LoginDialog } from "@/components/login-dialog"
import { TaskHeader } from "@/components/task/task-header"
import { TaskboardLogo } from "@/components/taskboard-logo"
import { authClient } from "@/lib/auth-client"

/**
 * The landing page's top bar. Signed in: the app's own header, so the logo, an Open Taskboard button and your avatar menu.
 * Signed out: the logo and a blue Login button.
 */
export function LandingHeader() {
    const { data: session, isPending } = authClient.useSession()
    const [loginOpen, setLoginOpen] = useState(false)

    if (session?.user) {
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
