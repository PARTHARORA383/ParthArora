// The colours a taskboard's folder can have. The key is what is stored (taskboard.color); the actual
// shades live in the frontend (apps/taskboard/tasks/components/folder.tsx), so the two lists must match.
export const BOARD_COLORS = ["blue", "yellow", "green", "red", "purple", "orange"] as const

export type BoardColor = (typeof BOARD_COLORS)[number]

export const DEFAULT_BOARD_COLOR: BoardColor = "blue"
