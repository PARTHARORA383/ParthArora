"use client"

import * as React from "react"
import { CalendarIcon } from "lucide-react"
import { Button } from "ui/components/button"
import { PillButton } from "ui/components/pill-button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "ui/components/dialog"
import { cn } from "@/lib/utils"
import { DeadlineCalendar } from "./deadline-calendar"
import {
    DeadlineTimePicker,
    clampTimeToMin,
    getMinTimeForDate,
    type DeadlineTimeValue,
} from "./deadline-time-picker"

export type DeadlineProps = {
    value?: Date | null
    defaultValue?: Date | null
    onChange?: (deadline: Date | null) => void
    disabled?: boolean
    compact?: boolean
    placeholder?: string
    className?: string
}

const DEFAULT_DEADLINE_TIME: DeadlineTimeValue = { hours: 9, minutes: 40 }

function getDateOnly(date: Date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function combineDateAndTime(date: Date, time: DeadlineTimeValue) {
    return new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        time.hours,
        time.minutes,
        0,
        0,
    )
}

function formatDeadlineLabel(date: Date) {
    return date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
    })
}

function formatSelectedTime(time: DeadlineTimeValue) {
    const meridiem = time.hours >= 12 ? "PM" : "AM"
    const hour12 = time.hours % 12 || 12
    const minute = String(time.minutes).padStart(2, "0")
    return `${hour12}:${minute} ${meridiem}`
}

function resolveInitialDraft(committedValue: Date | null, now: Date) {
    const today = getDateOnly(now)
    const draftDate =
        committedValue && getDateOnly(committedValue) >= today
            ? getDateOnly(committedValue)
            : today
    const minTime = getMinTimeForDate(draftDate, now)
    const rawTime = committedValue
        ? { hours: committedValue.getHours(), minutes: committedValue.getMinutes() }
        : DEFAULT_DEADLINE_TIME

    return {
        draftDate,
        draftTime: clampTimeToMin(rawTime, minTime),
    }
}

/**
 * Deadline selector opening a shadcn Dialog with the calendar on the left and
 * the wheel time picker on the right, combining both into one `Date` on save.
 */
export function Deadline({
    value,
    defaultValue = null,
    onChange,
    disabled = false,
    compact = false,
    placeholder = "Set deadline",
    className,
}: DeadlineProps) {
    const [uncontrolledValue, setUncontrolledValue] = React.useState<Date | null>(defaultValue)
    const isControlled = value !== undefined
    const committedValue = isControlled ? value : uncontrolledValue

    const [open, setOpen] = React.useState(false)
    const [referenceNow, setReferenceNow] = React.useState(() => new Date())
    const [draftDate, setDraftDate] = React.useState<Date | null>(
        () => resolveInitialDraft(committedValue, referenceNow).draftDate,
    )
    const [draftTime, setDraftTime] = React.useState<DeadlineTimeValue>(
        () => resolveInitialDraft(committedValue, referenceNow).draftTime,
    )

    const minTime = getMinTimeForDate(draftDate, referenceNow)
    const hasNoTimeLeftToday = Boolean(minTime && minTime.hours >= 24)

    const handleOpenChange = (nextOpen: boolean) => {
        if (nextOpen) {
            const now = new Date()
            const initial = resolveInitialDraft(committedValue, now)
            setReferenceNow(now)
            setDraftDate(initial.draftDate)
            setDraftTime(initial.draftTime)
        }
        setOpen(nextOpen)
    }

    const handleDateChange = (nextDate: Date | undefined) => {
        const normalized = nextDate ?? null
        const now = new Date()
        const nextMinTime = getMinTimeForDate(normalized, now)
        setReferenceNow(now)
        setDraftDate(normalized)
        setDraftTime((prev) => clampTimeToMin(prev, nextMinTime))
    }

    const commit = (next: Date | null) => {
        if (!isControlled) {
            setUncontrolledValue(next)
        }
        onChange?.(next)
        setOpen(false)
    }

    const handleSetDeadline = () => {
        if (!draftDate) return
        const now = new Date()
        const latestMinTime = getMinTimeForDate(draftDate, now)
        if (latestMinTime && latestMinTime.hours >= 24) {
            setReferenceNow(now)
            return
        }
        const safeTime = clampTimeToMin(draftTime, latestMinTime)
        commit(combineDateAndTime(draftDate, safeTime))
    }

    const handleClear = () => {
        commit(null)
    }

    const selectedDateSummary = draftDate
        ? draftDate.toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
          })
        : "Pick a date"

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                {compact ? (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={disabled}
                        onClick={(event) => event.stopPropagation()}
                        className={cn(
                            "h-7 gap-1.5 px-2 text-xs font-normal",
                            !committedValue && "text-muted-foreground",
                            className,
                        )}
                    >
                        <CalendarIcon className="size-3" />
                        <span>{committedValue ? formatDeadlineLabel(committedValue) : placeholder}</span>
                    </Button>
                ) : (
                    <PillButton
                        type="button"
                        variant="secondary"
                        disabled={disabled}
                        onClick={(event) => event.stopPropagation()}
                        className={className}
                    >
                        <CalendarIcon className="size-3.5" />
                        <span>{committedValue ? formatDeadlineLabel(committedValue) : placeholder}</span>
                    </PillButton>
                )}
            </DialogTrigger>

            <DialogContent className="sm:max-w-[700px]">
                <DialogHeader>
                    <DialogTitle>Set deadline</DialogTitle>
                    <DialogDescription>
                        Choose a date and time for this note&apos;s deadline.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-1 gap-6 py-2 sm:grid-cols-[minmax(0,1fr)_256px] sm:items-start">
                    <div className="flex items-start justify-start">
                        <DeadlineCalendar
                            value={draftDate}
                            onChange={handleDateChange}
                            className="max-w-none"
                        />
                    </div>

                    <div className="flex flex-col gap-3">
                        <div className="flex h-8 w-full items-center justify-between gap-4 text-sm">
                            <span className="font-medium text-foreground">{selectedDateSummary}</span>
                            <span className="shrink-0 text-muted-foreground">
                                {hasNoTimeLeftToday ? "No slots left" : formatSelectedTime(draftTime)}
                            </span>
                        </div>
                        {hasNoTimeLeftToday ? (
                            <div className="flex h-[282px] w-full items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-center text-sm text-muted-foreground dark:border-zinc-800 dark:bg-zinc-950">
                                No times remaining today. Pick a future date.
                            </div>
                        ) : (
                            <DeadlineTimePicker
                                value={draftTime}
                                minTime={minTime}
                                onChange={setDraftTime}
                                className="max-w-none"
                            />
                        )}
                    </div>
                </div>

                <DialogFooter className="sm:justify-between">
                    <div>
                        {committedValue && (
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={handleClear}
                                className="text-muted-foreground hover:text-destructive"
                            >
                                Clear
                            </Button>
                        )}
                    </div>
                    <div className="flex flex-col-reverse gap-2 sm:flex-row">
                        <PillButton type="button" variant="secondary" onClick={() => setOpen(false)}>
                            Cancel
                        </PillButton>
                        <PillButton
                            type="button"
                            onClick={handleSetDeadline}
                            disabled={!draftDate || hasNoTimeLeftToday}
                        >
                            Set deadline
                        </PillButton>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default Deadline
