"use client"

import * as React from "react"
import {
    WheelPicker,
    WheelPickerWrapper,
    type WheelPickerOption,
} from "ui/components/wheel-picker"
import { cn } from "@/lib/utils"

export type DeadlineTimeValue = {
    /** 24-hour hour (0-23) */
    hours: number
    /** Minute (0-59) */
    minutes: number
}

export type DeadlineTimePickerProps = {
    value?: DeadlineTimeValue
    defaultValue?: DeadlineTimeValue
    /** Minimum allowed time (inclusive), e.g. next minute when today is selected. */
    minTime?: DeadlineTimeValue | null
    onChange?: (value: DeadlineTimeValue) => void
    optionItemHeight?: number
    className?: string
}

type Meridiem = "AM" | "PM"

const HOURS_12 = Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, "0"))
const MINUTES_60 = Array.from({ length: 60 }, (_, index) => String(index).padStart(2, "0"))

function toMinutes(time: DeadlineTimeValue) {
    return time.hours * 60 + time.minutes
}

export function getMinTimeForDate(
    date: Date | null,
    now: Date = new Date(),
): DeadlineTimeValue | null {
    if (!date) return null
    const isToday =
        date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth() &&
        date.getDate() === now.getDate()

    if (!isToday) return null

    const nextMinuteTotal = now.getHours() * 60 + now.getMinutes() + 1
    return {
        hours: Math.floor(nextMinuteTotal / 60),
        minutes: nextMinuteTotal % 60,
    }
}

export function clampTimeToMin(
    time: DeadlineTimeValue,
    minTime: DeadlineTimeValue | null | undefined,
): DeadlineTimeValue {
    if (!minTime) return time
    const minTotal = toMinutes(minTime)
    if (minTotal >= 24 * 60) {
        return { hours: 23, minutes: 59 }
    }
    return toMinutes(time) < minTotal ? { ...minTime } : time
}

function toWheelParts(time: DeadlineTimeValue): {
    hour12: string
    minute: string
    meridiem: Meridiem
} {
    const normalizedHours = ((time.hours % 24) + 24) % 24
    const normalizedMinutes = ((time.minutes % 60) + 60) % 60
    const meridiem: Meridiem = normalizedHours >= 12 ? "PM" : "AM"
    const rawHour12 = normalizedHours % 12 || 12

    return {
        hour12: String(rawHour12).padStart(2, "0"),
        minute: String(normalizedMinutes).padStart(2, "0"),
        meridiem,
    }
}

function toHour24(hour12: string, meridiem: Meridiem) {
    const parsedHour = Number(hour12) % 12
    return meridiem === "PM" ? parsedHour + 12 : parsedHour
}

function fromWheelParts(hour12: string, minute: string, meridiem: Meridiem): DeadlineTimeValue {
    return {
        hours: toHour24(hour12, meridiem),
        minutes: Number(minute),
    }
}

const DEFAULT_TIME: DeadlineTimeValue = { hours: 9, minutes: 40 }

/**
 * 3-wheel (Hour / Minute / AM-PM) time picker built on `@ncdai/react-wheel-picker`,
 * supporting `minTime` to disable past times when today is selected.
 */
export function DeadlineTimePicker({
    value,
    defaultValue = DEFAULT_TIME,
    minTime = null,
    onChange,
    optionItemHeight = 44,
    className,
}: DeadlineTimePickerProps) {
    const [uncontrolledValue, setUncontrolledValue] = React.useState<DeadlineTimeValue>(() =>
        clampTimeToMin(defaultValue, minTime),
    )

    const isControlled = value !== undefined
    const activeValue = clampTimeToMin(isControlled ? value : uncontrolledValue, minTime)
    const { hour12, minute, meridiem } = toWheelParts(activeValue)
    const minTotal = minTime ? toMinutes(minTime) : null

    const hourOptions = React.useMemo<WheelPickerOption<string>[]>(
        () =>
            HOURS_12.filter((label) => {
                if (minTotal === null) return true
                const hour24 = toHour24(label, meridiem)
                return hour24 * 60 + 59 >= minTotal
            }).map((label) => ({ value: label, label })),
        [meridiem, minTotal],
    )

    const minuteOptions = React.useMemo<WheelPickerOption<string>[]>(() => {
        const activeHour24 = toHour24(hour12, meridiem)
        return MINUTES_60.filter((label) => {
            if (minTotal === null) return true
            return activeHour24 * 60 + Number(label) >= minTotal
        }).map((label) => ({ value: label, label }))
    }, [hour12, meridiem, minTotal])

    const meridiemOptions = React.useMemo<WheelPickerOption<Meridiem>[]>(() => {
        const options: WheelPickerOption<Meridiem>[] = []
        if (minTotal === null || minTotal < 12 * 60) {
            options.push({ value: "AM", label: "AM" })
        }
        if (minTotal === null || minTotal < 24 * 60) {
            options.push({ value: "PM", label: "PM" })
        }
        return options
    }, [minTotal])

    const commitChange = (nextHour12: string, nextMinute: string, nextMeridiem: Meridiem) => {
        const next = clampTimeToMin(fromWheelParts(nextHour12, nextMinute, nextMeridiem), minTime)
        if (!isControlled) {
            setUncontrolledValue(next)
        }
        onChange?.(next)
    }

    return (
        <WheelPickerWrapper className={cn("w-full max-w-[280px]", className)}>
            <WheelPicker
                options={hourOptions}
                value={hour12}
                onValueChange={(nextHour12) => commitChange(nextHour12, minute, meridiem)}
                optionItemHeight={optionItemHeight}
                infinite={hourOptions.length >= 10}
            />
            <WheelPicker
                options={minuteOptions}
                value={minute}
                onValueChange={(nextMinute) => commitChange(hour12, nextMinute, meridiem)}
                optionItemHeight={optionItemHeight}
                infinite={minuteOptions.length >= 10}
            />
            <WheelPicker
                options={meridiemOptions}
                value={meridiem}
                onValueChange={(nextMeridiem) => commitChange(hour12, minute, nextMeridiem)}
                optionItemHeight={optionItemHeight}
            />
        </WheelPickerWrapper>
    )
}

export default DeadlineTimePicker
