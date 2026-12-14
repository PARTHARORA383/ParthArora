"use client"

import * as React from "react"
import { Calendar } from "ui/components/calendar"
import { Button } from "ui/components/button"
import { cn } from "@/lib/utils"

type CalendarComponents = NonNullable<React.ComponentProps<typeof Calendar>["components"]>
type DayButtonProps = React.ComponentProps<NonNullable<CalendarComponents["DayButton"]>>
type CaptionLabelProps = React.ComponentProps<NonNullable<CalendarComponents["CaptionLabel"]>>
type MonthGridProps = React.ComponentProps<NonNullable<CalendarComponents["MonthGrid"]>>

export type DeadlineCalendarProps = {
    /** Pass `null` for an empty controlled value; omit (`undefined`) for uncontrolled mode. */
    value?: Date | null
    defaultValue?: Date
    onChange?: (date: Date | undefined) => void
    disablePast?: boolean
    className?: string
}

function getStartOfToday() {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    return date
}

function DeadlineCaptionLabel({ children, className, ...props }: CaptionLabelProps) {
    const text = typeof children === "string" ? children : String(children ?? "")
    const parts = text.trim().split(/\s+/)
    const month = parts[0] ?? text
    const year = parts.slice(1).join(" ")

    return (
        <span className={cn("text-base tracking-tight select-none", className)} {...props}>
            <span className="font-semibold text-foreground">{month}</span>
            {year && <span className="ml-1.5 font-normal text-muted-foreground">{year}</span>}
        </span>
    )
}

function DeadlineMonthGrid({ className, ...props }: MonthGridProps) {
    return (
        <div className="rounded-lg border border-zinc-200 bg-white p-3 shadow-xs dark:border-zinc-800 dark:bg-zinc-950">
            <table className={className} {...props} />
        </div>
    )
}

function DeadlineDayButton({ className, day, modifiers, children, ...props }: DayButtonProps) {
    const ref = React.useRef<HTMLButtonElement>(null)

    React.useEffect(() => {
        if (modifiers.focused) ref.current?.focus()
    }, [modifiers.focused])

    const isSelected = Boolean(modifiers.selected)
    const isDisabled = Boolean(modifiers.disabled)
    const isToday = Boolean(modifiers.today)

    return (
        <Button
            ref={ref}
            type="button"
            variant="ghost"
            size="icon"
            data-day={day.date.toLocaleDateString()}
            data-selected-single={isSelected || undefined}
            className={cn(
                "relative flex aspect-square size-auto w-full min-w-0 items-center justify-center rounded-lg p-0 text-sm leading-none transition-colors",
                "group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:ring-[3px] group-data-[focused=true]/day:ring-ring/50",
                isSelected
                    ? "bg-primary font-semibold text-primary-foreground hover:bg-primary hover:text-primary-foreground dark:hover:bg-primary dark:hover:text-primary-foreground"
                    : isDisabled
                        ? "cursor-default bg-transparent font-normal text-muted-foreground/50 hover:bg-transparent hover:text-muted-foreground/50"
                        : "bg-foreground/[0.07] font-medium text-foreground hover:bg-foreground/[0.14] hover:text-foreground dark:bg-foreground/[0.09] dark:hover:bg-foreground/[0.16]",
                className,
            )}
            {...props}
        >
            <span>{children}</span>
            {isToday && (
                <span
                    aria-hidden="true"
                    className={cn(
                        "absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full",
                        isSelected ? "bg-primary-foreground" : "bg-primary",
                    )}
                />
            )}
        </Button>
    )
}

/**
 * Cal.com-inspired date picker calendar for selecting a note deadline.
 * Designed as a standalone inline calendar that can later be paired with a
 * time picker inside a Dialog.
 */
export function DeadlineCalendar({
    value,
    defaultValue,
    onChange,
    disablePast = true,
    className,
}: DeadlineCalendarProps) {
    const [today] = React.useState(getStartOfToday)
    const [uncontrolledDate, setUncontrolledDate] = React.useState<Date | undefined>(
        () => defaultValue ?? today,
    )

    const isControlled = value !== undefined
    const selectedDate = isControlled ? (value ?? undefined) : uncontrolledDate

    const handleSelect = (nextDate: Date | undefined) => {
        if (!isControlled) {
            setUncontrolledDate(nextDate)
        }
        onChange?.(nextDate)
    }

    const startOfCurrentMonth = new Date(today.getFullYear(), today.getMonth(), 1)

    return (
        <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleSelect}
            defaultMonth={selectedDate ?? today}
            showOutsideDays={false}
            startMonth={disablePast ? startOfCurrentMonth : undefined}
            disabled={disablePast ? { before: today } : undefined}
            formatters={{
                formatWeekdayName: (date) =>
                    date.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase(),
            }}
            className={cn(
                "w-full max-w-[356px] bg-transparent p-0 [--cell-size:--spacing(11)]",
                className,
            )}
            classNames={{
                root: "w-full",
                months: "relative flex w-full flex-col",
                month: "flex w-full flex-col gap-3",
                nav: "absolute top-0 right-0 z-10 flex items-center gap-1",
                button_previous:
                    "inline-flex size-8 items-center justify-center rounded-md p-0 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground aria-disabled:pointer-events-none aria-disabled:opacity-30",
                button_next:
                    "inline-flex size-8 items-center justify-center rounded-md p-0 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground aria-disabled:pointer-events-none aria-disabled:opacity-30",
                month_caption: "flex h-8 w-full items-center justify-start px-0 pr-20",
                caption_label: "select-none",
                month_grid: "w-full border-collapse",
                weekdays: "flex w-full gap-1.5",
                weekday:
                    "flex-1 pb-1 text-center text-[11px] font-medium tracking-wider text-muted-foreground select-none",
                week: "mt-1.5 flex w-full gap-1.5",
                day: "group/day relative flex-1 aspect-square p-0 text-center select-none",
                today: "bg-transparent text-inherit",
                disabled: "opacity-100",
            }}
            components={{
                CaptionLabel: DeadlineCaptionLabel,
                MonthGrid: DeadlineMonthGrid,
                DayButton: DeadlineDayButton,
            }}
        />
    )
}

export default DeadlineCalendar
