"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { MoonIcon, SunIcon } from "@/assets/icons"
import { PillButton } from "ui/components/pill-button"

export function ThemeToggle() {
  // resolvedTheme, not theme: defaultTheme is "system", so theme is literally
  // "system" until a user picks one, which would never match "dark" below even
  // when the system preference already renders dark.
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Avoids a hydration mismatch: the server doesn't know the stored theme yet.
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <PillButton variant="secondary" size="icon" disabled aria-hidden />
  }

  const isDark = resolvedTheme === "dark"

  return (
    <PillButton
      variant="secondary"
      size="icon"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
    >
      {isDark ? <SunIcon className="size-4" /> : <MoonIcon className="size-4" />}
    </PillButton>
  )
}
