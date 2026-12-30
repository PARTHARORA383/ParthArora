import type { FolderComponentProps } from "@/components/folder"

/** The folder colours a board can have, in menu order. Keys match the API's list (apps/taskboard/api/src/lib/board-colors.ts). */
export const BOARD_COLORS = [
    { key: "blue", label: "Blue", swatch: "#50B1FD" },
    { key: "yellow", label: "Yellow", swatch: "#FFC83D" },
    { key: "green", label: "Green", swatch: "#4CD08A" },
    { key: "red", label: "Red", swatch: "#FF6259" },
    { key: "purple", label: "Purple", swatch: "#A78BFA" },
    { key: "orange", label: "Orange", swatch: "#FF9F43" },
] as const satisfies readonly { key: NonNullable<FolderComponentProps["color"]>; label: string; swatch: string }[]

export type BoardColor = (typeof BOARD_COLORS)[number]["key"]

export const DEFAULT_BOARD_COLOR: BoardColor = "blue"

/** Anything unknown (an older server, say) shows as the default blue. */
export function boardColorOf(value: string | undefined): BoardColor {
    return BOARD_COLORS.some((c) => c.key === value) ? (value as BoardColor) : DEFAULT_BOARD_COLOR
}
