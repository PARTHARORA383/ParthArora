"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "ui/components/dialog"
import { PillButton } from "ui/components/pill-button"
import { Folder } from "@/components/folder"
import { TaskboardLogo } from "@/components/taskboard-logo"
import { authClient } from "@/lib/auth-client"

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="currentColor"
        d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
      />
    </svg>
    )
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2A10 10 0 0 0 8.84 21.5c.5.08.66-.23.66-.5v-1.69C6.73 19.91 6.14 18 6.14 18A2.69 2.69 0 0 0 5 16.5c-.91-.62.07-.6.07-.6a2.1 2.1 0 0 1 1.53 1a2.15 2.15 0 0 0 2.91.83a2.16 2.16 0 0 1 .63-1.34C8 16.17 5.62 15.31 5.62 11.5a3.87 3.87 0 0 1 1-2.71a3.58 3.58 0 0 1 .1-2.64s.84-.27 2.75 1a9.63 9.63 0 0 1 5 0c1.91-1.29 2.75-1 2.75-1a3.58 3.58 0 0 1 .1 2.64a3.87 3.87 0 0 1 1 2.71c0 3.82-2.34 4.66-4.57 4.91a2.39 2.39 0 0 1 .69 1.85V21c0 .27.16.59.67.5A10 10 0 0 0 12 2Z"
      />
    </svg>
    )
}


/**
 * Sign in with Google or GitHub, as a dialog over a frosted-glass backdrop. After signing in the
 * browser comes back to the page it started from (or `callbackPath`).
 */
export function LoginDialog({
    open,
    onOpenChange,
    callbackPath,
}: {
    open: boolean
    onOpenChange: (open: boolean) => void
    /** A path on this site to return to after signing in. Defaults to the current page. */
    callbackPath?: string
}) {
    const [loadingProvider, setLoadingProvider] = useState<"google" | "github" | null>(null)
    const [error, setError] = useState<string | null>(null)

    const handleSocialLogin = async (provider: "google" | "github") => {
        setError(null)
        setLoadingProvider(provider)
        try {
            const path = callbackPath ?? `${window.location.pathname}${window.location.search}`
            const result = await authClient.signIn.social({ provider, callbackURL: `${window.location.origin}${path}` })
            if (result?.error) {
                setError(result.error.message ?? `Failed to sign in with ${provider}.`)
                setLoadingProvider(null)
            }
        } catch {
            setError(`Unable to reach authentication server for ${provider} sign-in.`)
            setLoadingProvider(null)
        }
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (!next) {
                    setError(null)
                    setLoadingProvider(null)
                }
                onOpenChange(next)
            }}
        >
            <DialogContent
                overlayClassName="bg-transparent"
                className="max-w-md gap-0 overflow-hidden bg-muted/50 p-0 shadow-2xl backdrop-blur sm:max-w-md"
            >
                <DialogHeader className="items-center gap-3 px-8 pt-9 pb-7 text-center sm:text-center">
                    <DialogTitle className="flex items-center justify-center gap-2 text-[22px] leading-none font-semibold tracking-[-0.02em]">
                        Sign in to <TaskboardLogo href={null} />
                    </DialogTitle>
                    <DialogDescription className="max-w-xs text-sm leading-6">
                        Create boards, manage tasks and subtasks, and collaborate with your team in real time.
                    </DialogDescription>
                </DialogHeader>

                <div className="border-t border-border/60 p-4">
                    <div className="flex flex-col gap-3 rounded-xl border border-border/60 bg-background/70 p-4">
                        <PillButton
                            className="h-11 w-full justify-center gap-2 text-sm"
                            disabled={loadingProvider !== null}
                            onClick={() => handleSocialLogin("google")}
                        >
                            <GoogleIcon />
                            {loadingProvider === "google" ? "Redirecting to Google..." : "Continue with Google"}
                        </PillButton>
                        <PillButton
                            variant="secondary"
                            className="h-11 w-full justify-center gap-2 text-sm"
                            disabled={loadingProvider !== null}
                            onClick={() => handleSocialLogin("github")}
                        >
                            <GitHubIcon />
                            {loadingProvider === "github" ? "Redirecting to GitHub..." : "Continue with GitHub"}
                        </PillButton>
                        {error && (
                            <p role="alert" className="text-center text-xs text-destructive">
                                {error}
                            </p>
                        )}
                    </div>
                </div>

                {/* A peek at what you get: your boards as folders, cut off by the bottom edge. */}
                <div aria-hidden className="relative h-36 overflow-hidden border-t border-border/60 bg-background/40">
                    <div className="absolute inset-x-0 top-6 flex justify-center">
                        {[-1, 0, 1].map((slot) => (
                            <div
                                key={slot}
                                className="-mx-5 h-44 w-48 shrink-0"
                                style={{ transform: `translateY(${slot === 0 ? 0 : 14}px) rotate(${slot * 5}deg)`, zIndex: slot === 0 ? 1 : 0 }}
                            >
                                <Folder color={slot === -1 ? "yellow" : slot === 0 ? "green" : "blue"} size="sm" />
                            </div>
                        ))}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
