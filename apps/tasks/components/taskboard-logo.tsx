"use client"

import { useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

const BLUE = "#3074FE"

const CORNERS = ["-left-[3.5px] -top-[3.5px]", "-right-[3.5px] -top-[3.5px]", "-bottom-[3.5px] -left-[3.5px]", "-right-[3.5px] -bottom-[3.5px]"] as const

/**
 * A design-tool style selection: a thin blue frame with a handle on each corner, and a chip under it
 * with the element's size. It fades in smoothly and sits around whatever it is placed in.
 */
function SelectionBox({ size, large }: { size: { width: number; height: number } | null; large: boolean }) {
    const reduce = useReducedMotion()
    return (
        <motion.span
            aria-hidden
            initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className={cn("pointer-events-none absolute", large ? "-inset-x-4 -inset-y-3" : "-inset-x-2 -inset-y-1.5")}
            style={{ border: `1px solid ${BLUE}` }}
        >
            {CORNERS.map((position) => (
                <span key={position} className={cn("absolute size-[7px] bg-white", position)} style={{ border: `1px solid ${BLUE}` }} />
            ))}
            {size && (
                <span
                    className={cn(
                        "absolute top-full left-1/2 -translate-x-1/2 rounded-[5px] px-2 py-[3px] font-mono text-[11px] leading-none font-medium whitespace-nowrap text-white",
                        large ? "mt-4" : "mt-2",
                    )}
                    style={{ backgroundColor: BLUE }}
                >
                    {size.width} × {size.height}
                </span>
            )}
        </motion.span>
    )
}

/**
 * The Taskboard logo: a two-tone wordmark ("Task" strong, "board" muted). Hover or focus selects the whole
 * word with a selection box that shows its measured size, and "board" warms up to full strength.
 */
export function TaskboardLogo({
    className,
    href = "/",
    tone = "auto",
    size: scale = "md",
}: {
    className?: string
    /** Where it links. `null` renders it as plain, non-clickable text (e.g. inside a title). */
    href?: string | null
    /** "auto" follows the site's light/dark theme; "light" is for light backgrounds, "dark" for dark ones. */
    tone?: "auto" | "light" | "dark"
    /** "md" for headers, "xl" for a hero. */
    size?: "md" | "xl"
}) {
    const [active, setActive] = useState(false)
    const [size, setSize] = useState<{ width: number; height: number } | null>(null)
    const wordRef = useRef<HTMLSpanElement>(null)

    const strong = tone === "light" ? "text-neutral-950" : tone === "dark" ? "text-neutral-50" : "text-neutral-950 dark:text-neutral-50"
    const muted = tone === "dark" ? "text-neutral-500" : "text-neutral-400"

    const show = () => {
        // Measured when shown, so it is right for the real font and any zoom.
        const box = wordRef.current?.getBoundingClientRect()
        if (box) setSize({ width: Math.round(box.width), height: Math.round(box.height) })
        setActive(true)
    }

    const Root = href === null ? "span" : "a"
    return (
        <Root
            {...(href === null ? {} : { href })}
            aria-label="Taskboard"
            onMouseEnter={show}
            onMouseLeave={() => setActive(false)}
            onFocus={show}
            onBlur={() => setActive(false)}
            className={cn("relative inline-flex shrink-0 items-center whitespace-nowrap outline-none", className)}
        >
            <span ref={wordRef} className={cn("relative inline-block leading-none font-semibold antialiased", scale === "xl" ? "text-6xl tracking-[-0.04em] sm:text-7xl" : "text-[22px] tracking-[-0.02em]", strong)}>
                Task
                <span className={cn("inline-block transition-colors duration-200 ease-out", active ? strong : muted)}>board</span>
                <AnimatePresence>{active && <SelectionBox size={size} large={scale === "xl"} />}</AnimatePresence>
            </span>
        </Root>
    )
}
