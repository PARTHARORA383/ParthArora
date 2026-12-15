"use client"

import { useState } from "react"
import type { CSSProperties, ReactNode } from "react"
import { motion, useReducedMotion, type Transition } from "motion/react"
import { cn } from "@/lib/utils"

const EASE_OUT = [0.22, 1, 0.36, 1] as const
const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const

const POP_SCALE = [1, 1.08, 1]
const FLICK = [0, 3, -1, 0]
const FLICK_TIMES = [0, 0.35, 0.7, 1]

const FILL: Transition = { duration: 0.24, ease: EASE_OUT }
const POP: Transition = { duration: 0.34, ease: EASE_OUT, times: [0, 0.4, 1] }
const TICK: Transition = { duration: 0.22, ease: EASE_OUT, delay: 0.06 }
const STRIKE: Transition = { duration: 0.38, ease: EASE_IN_OUT }
const NUDGE: Transition = { duration: 0.3, ease: EASE_OUT, times: FLICK_TIMES }
const INSTANT: Transition = { duration: 0 }

// The same blue as the pill buttons (Tailwind blue-600), in light and dark mode.
const DONE_BLUE = "oklch(0.546 0.245 262.881)"

// Dashes divide the circumference so the ring closes without a seam.
const RING_R = 9
const RING_DASH = `1 ${(2 * Math.PI * RING_R) / 11 - 1}`

// The strike rides on the text itself, so a label that wraps gets a line per row.
const STRIKE_STYLE: CSSProperties = {
    backgroundImage: "linear-gradient(currentColor, currentColor)",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "0 52%",
    boxDecorationBreak: "clone",
    WebkitBoxDecorationBreak: "clone",
}

// Ticking runs tick -> strike -> nudge; unticking runs the same road backwards.
// Both the check and the label animate off ONE shared stage below (not one
// each) because the sequence is a single pipeline that hands off between
// them: the check's tick has to finish drawing before the label starts its
// strike, and the check only reverts once the label has unstruck.
const STAGE = {
    idle: "idle",
    tick: "tick",
    strike: "strike",
    nudge: "nudge",
    settled: "settled",
    unstrike: "unstrike",
    untick: "untick",
} as const
type Stage = (typeof STAGE)[keyof typeof STAGE]

const FILLED: Stage[] = ["tick", "strike", "nudge", "settled", "unstrike"]
const STRUCK: Stage[] = ["strike", "nudge", "settled"]

function useTiming() {
    const reduced = useReducedMotion() ?? false
    return (transition: Transition) => (reduced ? INSTANT : transition)
}

/** Drives the tick-draw / strike-through / settle animation from a plain `done` boolean. */
export function useDoneStage(done: boolean) {
    const [stage, setStage] = useState<Stage>(done ? STAGE.settled : STAGE.idle)
    const [was, setWas] = useState(done)

    // Turn around in the same render the value flips, so the row never paints stale.
    if (was !== done) {
        setWas(done)
        setStage(done ? STAGE.tick : STAGE.unstrike)
    }

    const onDrawn = () => {
        if (stage === STAGE.tick) setStage(STAGE.strike)
        if (stage === STAGE.untick) setStage(STAGE.idle)
    }

    const onStruck = () => {
        if (stage === STAGE.strike) setStage(STAGE.nudge)
        if (stage === STAGE.unstrike) setStage(STAGE.untick)
    }

    const onFlicked = () => {
        if (stage === STAGE.nudge) setStage(STAGE.settled)
    }

    return {
        filled: FILLED.includes(stage),
        struck: STRUCK.includes(stage),
        nudging: stage === STAGE.nudge,
        onDrawn,
        onStruck,
        onFlicked,
    }
}

export function NoteDoneCheck({
    filled,
    onDrawn,
    onToggle,
    className,
    small = false,
}: {
    filled: boolean
    onDrawn: () => void
    onToggle: () => void
    className?: string
    /** A 20px circle instead of 24px, for rows inside a card. */
    small?: boolean
}) {
    const timing = useTiming()

    return (
        <button
            type="button"
            role="checkbox"
            aria-checked={filled}
            aria-label="Mark done"
            onClick={(event) => {
                // The card itself opens the editor sheet on click — this must
                // never bubble up to that.
                event.stopPropagation()
                onToggle()
            }}
            className={cn("shrink-0 cursor-pointer", className)}
        >
            <motion.svg
                viewBox="0 0 24 24"
                aria-hidden
                className={cn(small ? "size-5" : "size-6", "text-muted-foreground")}
                initial={false}
                animate={{ scale: filled ? POP_SCALE : 1 }}
                transition={filled ? timing(POP) : INSTANT}
            >
                <motion.circle
                    cx="12"
                    cy="12"
                    r={RING_R}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray={RING_DASH}
                    initial={false}
                    animate={{ opacity: filled ? 0 : 1 }}
                    transition={timing(FILL)}
                />
                <motion.circle
                    cx="12"
                    cy="12"
                    r="12"
                    fill={DONE_BLUE}
                    style={{ transformBox: "view-box", transformOrigin: "12px 12px" }}
                    initial={false}
                    animate={{ scale: filled ? 1 : 0 }}
                    transition={timing(FILL)}
                />
                <motion.path
                    d="M7.4 12.4 10.6 15.5 16.6 8.9"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={false}
                    animate={{ pathLength: filled ? 1 : 0, opacity: filled ? 1 : 0 }}
                    transition={timing(TICK)}
                    onAnimationComplete={onDrawn}
                />
            </motion.svg>
        </button>
    )
}

export function NoteDoneLabel({
    struck,
    nudging,
    onStruck,
    onFlicked,
    className,
    children,
}: {
    struck: boolean
    nudging: boolean
    onStruck: () => void
    onFlicked: () => void
    className?: string
    children: ReactNode
}) {
    const timing = useTiming()

    return (
        <motion.span
            animate={{ x: nudging ? FLICK : 0 }}
            transition={nudging ? timing(NUDGE) : INSTANT}
            onAnimationComplete={onFlicked}
            className="inline"
        >
            <motion.span
                style={STRIKE_STYLE}
                className={cn("transition-colors duration-300", struck && "text-muted-foreground", className)}
                initial={false}
                animate={{ backgroundSize: `${struck ? 100 : 0}% 1.5px` }}
                transition={timing(STRIKE)}
                onAnimationComplete={onStruck}
            >
                {children}
            </motion.span>
        </motion.span>
    )
}
