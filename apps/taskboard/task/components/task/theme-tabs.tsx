"use client"

import { useSyncExternalStore } from "react"
import { useTheme } from "next-themes"
import { Monitor, Moon, Sun } from "lucide-react"
import { DropdownMenuItem } from "ui/components/dropdown-menu"
import { cn } from "@/lib/utils"

const OPTIONS = [
    { value: "light", label: "Light", Icon: Sun },
    { value: "dark", label: "Dark", Icon: Moon },
    { value: "system", label: "System", Icon: Monitor },
] as const

/**
 * Light / Dark / System as a tab row, for use inside a dropdown menu. Picking one keeps the menu
 * open, so the change can be seen straight away.
 */
export function ThemeTabs() {
    const { theme, setTheme } = useTheme()
    // The server does not know the stored theme: nothing is selected until the browser has mounted (no hydration mismatch).
    const mounted = useSyncExternalStore(
        () => () => {},
        () => true,
        () => false,
    )

    return (
        <div className="px-2 py-1.5">
        <p className="mb-1.5 px-0.5 text-xs font-medium text-muted-foreground">Theme</p>
        <div role="radiogroup" aria-label="Theme" className="flex gap-0.5 rounded-lg bg-muted p-1">
            {OPTIONS.map(({ value, label, Icon }) => {
                const active = mounted && theme === value
                return (
                    <DropdownMenuItem
                        key={value}
                        role="radio"
                        aria-checked={active}
                        // Keep the menu open so the new theme is visible immediately.
                        onSelect={(event) => {
                            event.preventDefault()
                            setTheme(value)
                        }}
                        className={cn(
                            "flex-1 justify-center gap-1.5 rounded-md px-2 py-1 text-xs",
                            active
                                ? "bg-background text-foreground shadow-sm"
                                : "text-muted-foreground focus:bg-background/60",
                        )}
                    >
                        <Icon className="size-3.5" />
                        {label}
                    </DropdownMenuItem>
                )
            })}
        </div>
        </div>
    )
}
