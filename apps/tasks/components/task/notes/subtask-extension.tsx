"use client"

import { useMemo } from "react"
import { Subtask, type SubtaskDeadlineControlProps } from "ui/editor"
import { Deadline } from "./deadline"

function SubtaskDeadline({ value, onChange, disabled }: SubtaskDeadlineControlProps) {
    const date = useMemo(() => (value ? new Date(value) : null), [value])

    return (
        <Deadline
            compact
            placeholder="Deadline"
            disabled={disabled}
            value={date}
            onChange={(next) => onChange(next ? next.toISOString() : null)}
        />
    )
}

/** The inline subtask block, wired to the app's deadline picker. */
export const NoteSubtaskExtension = Subtask.configure({ DeadlineControl: SubtaskDeadline })
