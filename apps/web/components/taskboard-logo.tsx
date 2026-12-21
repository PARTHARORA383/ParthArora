"use client"

import { useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

// A rounded board; pathLength 1 lets the dash animation be expressed as fractions of the outline.
const BOARD = "M12 3H15A6 6 0 0 1 21 9V15A6 6 0 0 1 15 21H9A6 6 0 0 1 3 15V9A6 6 0 0 1 9 3Z"

// Three columns of cards: the same idea as the app's board.
const COLUMNS = [
    { x: 7.25, height: 7.5 },
    { x: 10.75, height: 4.5 },
    { x: 14.25, height: 9.5 },
] as const

const DASH = 0.2292 // how much of the outline the moving highlight covers

/** The mark: a soft filled board with a bright segment that draws on, then travels around it on hover. */
function BoardMark({ active, className }: { active: boolean; className?: string }) {
    const reduce = useReducedMotion()
    return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn("shrink-0 text-[#3074FE]", className)}>
            <path d={BOARD} fill="currentColor" opacity={0.28} />
            {COLUMNS.map((column, index) => (
                <motion.rect
                    key={column.x}
                    x={column.x}
                    y={16.5 - column.height}
                    width={2.5}
                    height={column.height}
                    rx={1.25}
                    fill="currentColor"
                    initial={reduce ? false : { scaleY: 0, opacity: 0 }}
                    animate={{ scaleY: 1, opacity: 1 }}
                    transition={{ delay: 0.25 + index * 0.1, type: "spring", stiffness: 260, damping: 18 }}
                    style={{ transformBox: "fill-box", transformOrigin: "bottom" }}
                />
            ))}
            <motion.path
                d={BOARD}
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                initial={reduce ? false : { strokeDasharray: "0 1", strokeDashoffset: 0 }}
                animate={{ strokeDasharray: `${DASH} ${1 - DASH}`, strokeDashoffset: active && !reduce ? -1 : 0 }}
                transition={{
                    strokeDasharray: { duration: 0.8, ease: "easeOut" },
                    strokeDashoffset: active ? { duration: 1.1, ease: "easeInOut" } : { duration: 0 },
                }}
            />
        </svg>
    )
}

/**
 * The Taskboard logo: the board mark plus a two-tone wordmark ("Task" strong, "board" muted).
 * Hover or focus: the highlight travels once around the mark and "board" warms up to full strength.
 */
export function TaskboardLogo({
    className,
    href = "/",
    tone = "auto",
}: {
    className?: string
    href?: string
    /** "auto" follows the site's light/dark theme; "light" is for light backgrounds, "dark" for dark ones. */
    tone?: "auto" | "light" | "dark"
}) {
    const [active, setActive] = useState(false)
    const strong = tone === "light" ? "text-neutral-950" : tone === "dark" ? "text-neutral-50" : "text-neutral-950 dark:text-neutral-50"
    const muted = tone === "dark" ? "text-neutral-500" : "text-neutral-400"
    return (
        <a
            href={href}
            aria-label="Taskboard"
            onMouseEnter={() => setActive(true)}
            onMouseLeave={() => setActive(false)}
            onFocus={() => setActive(true)}
            onBlur={() => setActive(false)}
            className={cn("relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap outline-none", className)}
        >
            <BoardMark active={active} className="size-[18px]" />
            <span className={cn("text-[15px] leading-none font-semibold tracking-[-0.02em] antialiased", strong)}>
                <span className="inline-block">Task</span>
                <span className={cn("inline-block transition-colors duration-200 ease-out", active ? strong : muted)}>
                    board
                </span>
            </span>
        </a>
    )
}
