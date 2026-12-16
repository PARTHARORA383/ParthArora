"use client"

import { useMemo } from "react"
import { Subtask, type SubtaskDeadlineControlProps, type SubtaskDoneCheckProps } from "ui/editor"
import { Deadline } from "./deadline"
import { DeleteIcon } from "@/assets/icons"
import { NoteDoneCheck, useDoneStage } from "./note-done-check"

function SubtaskDeadline({ value, onChange, disabled }: SubtaskDeadlineControlProps) {
    const date = useMemo(() => (value ? new Date(value) : null), [value])

    return (
        <Deadline
            compact
            placeholder=""
            disabled={disabled}
            value={date}
            onChange={(next) => onChange(next ? next.toISOString() : null)}
        />
    )
}

// The same animated circle a note card uses.
function SubtaskDoneCheck({ stage, onToggle }: SubtaskDoneCheckProps) {
    return <NoteDoneCheck filled={stage.filled} onDrawn={stage.onDrawn} onToggle={onToggle} />
}

/** The inline subtask block, wired to the app's deadline picker and note done effect. */
export const NoteSubtaskExtension = Subtask.configure({
    DeadlineControl: SubtaskDeadline,
    DoneCheck: SubtaskDoneCheck,
    DeleteIcon,
    useDoneStage,
})
