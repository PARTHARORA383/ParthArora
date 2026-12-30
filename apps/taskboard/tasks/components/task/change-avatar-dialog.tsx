"use client"

import { useState } from "react"
import { Check } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "ui/components/dialog"
import { PillButton } from "ui/components/pill-button"
import { statusToast } from "@/components/task/status-toast"
import { UserAvatar, type AvatarUser } from "@/components/user-avatar"
import { authClient } from "@/lib/auth-client"
import { AVATAR_KEYS, AVATAR_LABELS, PresetAvatar, isAvatarKey, type AvatarKey } from "@/lib/avatars"
import { cn } from "@/lib/utils"

type Choice = "default" | AvatarKey

function Tile({
    selected,
    label,
    onSelect,
    children,
}: {
    selected: boolean
    label: string
    onSelect: () => void
    children: React.ReactNode
}) {
    return (
        <button
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={label}
            onClick={onSelect}
            className="group flex w-[4.5rem] flex-col items-center gap-1.5 rounded-lg p-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
            <span
                className={cn(
                    "relative flex size-14 items-center justify-center rounded-full transition-all",
                    selected ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "group-hover:ring-2 group-hover:ring-muted-foreground/40 group-hover:ring-offset-2 group-hover:ring-offset-background",
                )}
            >
                {children}
                {selected && (
                    <span className="absolute -right-0.5 -bottom-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background">
                        <Check className="size-3" />
                    </span>
                )}
            </span>
            <span className={cn("text-xs", selected ? "font-medium text-foreground" : "text-muted-foreground")}>{label}</span>
        </button>
    )
}

function AvatarPicker({ user, onDone }: { user: AvatarUser; onDone: () => void }) {
    const initial: Choice = isAvatarKey(user.avatar) ? user.avatar : "default"
    const [choice, setChoice] = useState<Choice>(initial)
    const [saving, setSaving] = useState(false)

    const save = async () => {
        setSaving(true)
        try {
            // An empty value means "use the Google/GitHub picture".
            const { error } = await authClient.updateUser({ avatar: choice === "default" ? "" : choice })
            if (error) {
                statusToast.error(error.message || "Couldn't change your avatar")
                return
            }
            statusToast.success("Avatar updated")
            onDone()
        } catch {
            statusToast.error("Couldn't change your avatar")
        } finally {
            setSaving(false)
        }
    }

    return (
        <>
            <div role="radiogroup" aria-label="Avatar" className="flex flex-col gap-5">
                <section className="flex flex-col gap-2">
                    <h3 className="text-xs font-medium text-muted-foreground">Your account picture</h3>
                    <div className="flex">
                        <Tile selected={choice === "default"} label="Default" onSelect={() => setChoice("default")}>
                            <UserAvatar user={user} ignoreChoice className="size-14 text-lg" />
                        </Tile>
                    </div>
                </section>

                <section className="flex flex-col gap-2">
                    <h3 className="text-xs font-medium text-muted-foreground">Or pick an avatar</h3>
                    <div className="grid grid-cols-4 justify-items-center gap-y-3">
                        {AVATAR_KEYS.map((key) => (
                            <Tile key={key} selected={choice === key} label={AVATAR_LABELS[key]} onSelect={() => setChoice(key)}>
                                <span className="size-14 overflow-hidden rounded-full">
                                    <PresetAvatar avatar={key} className="size-full" />
                                </span>
                            </Tile>
                        ))}
                    </div>
                </section>
            </div>

            <DialogFooter>
                <PillButton variant="secondary" onClick={onDone} disabled={saving}>
                    Cancel
                </PillButton>
                <PillButton onClick={save} disabled={saving || choice === initial}>
                    {saving ? "Saving..." : "Save"}
                </PillButton>
            </DialogFooter>
        </>
    )
}

/**
 * "Change avatar": the first option is Default (the picture from the user's Google/GitHub account,
 * or their initials if there is none); the rest are built-in avatars. Saving calls the user update API.
 */
export function ChangeAvatarDialog({
    user,
    open,
    onOpenChange,
}: {
    user: AvatarUser
    open: boolean
    onOpenChange: (open: boolean) => void
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Change avatar</DialogTitle>
                    <DialogDescription>
                        Default uses the picture from your Google or GitHub account. Or pick one of these.
                    </DialogDescription>
                </DialogHeader>
                {/* Mounted only while open, so it always starts from the saved choice. */}
                <AvatarPicker user={user} onDone={() => onOpenChange(false)} />
            </DialogContent>
        </Dialog>
    )
}
