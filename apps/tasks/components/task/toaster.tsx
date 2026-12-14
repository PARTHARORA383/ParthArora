"use client"

import { useTheme } from "next-themes"
import { Toaster } from "sonner"

export function AppToaster() {
    const { theme } = useTheme()

    return (
        <Toaster
            theme={(theme as "light" | "dark" | "system") ?? "system"}
            position="bottom-right"
            richColors
        />
    )
}
