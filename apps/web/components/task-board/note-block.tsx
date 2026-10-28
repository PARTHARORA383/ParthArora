"use client"

import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { EditableText } from "@/components/common/editable-text"
import { TaskItem } from "@/components/task-board/task-list"
import type { NoteWithTasks } from "@/lib/axios/types/notes"

// Base version: a square sticky note. Layout/interactions get polished later.
export type NoteBlockProps = {
    note: NoteWithTasks
    onTitleChange: (title: string) => void
    onAddTask: () => void
    onToggleTask: (taskId: string, done: boolean) => void
    className?: string
}

export function NoteBlock({
    note,
    onTitleChange,
    onAddTask,
    onToggleTask,
    className,
}: NoteBlockProps) {
    return (
        <div
            className={cn(
                "flex aspect-square w-full flex-col gap-2 overflow-hidden rounded-2xl bg-[#FFF3B0] p-3 dark:bg-[#4a4420]",
                className,
            )}
        >
            <EditableText
                value={note.title}
                onChange={onTitleChange}
                variant="plain"
                size="sm"
                debounceMs={800}
                aria-label="Note title"
                className="truncate px-0 py-0 text-sm font-medium text-neutral-900 focus-visible:ring-0 focus-visible:ring-offset-0 dark:text-neutral-100"
            />

            <ul className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-auto">
                {note.tasks.map((task) => (
                    <li key={task.id}>
                        <TaskItem
                            label={task.title}
                            checked={task.done}
                            size="sm"
                            onCheckedChange={(done) => onToggleTask(task.id, done)}
                            className="w-full bg-transparent shadow-none hover:shadow-none active:brightness-100 dark:bg-transparent dark:hover:shadow-none dark:active:brightness-100"
                        />
                    </li>
                ))}
            </ul>

            <button
                type="button"
                onClick={onAddTask}
                aria-label="Add task"
                className="flex size-7 items-center justify-center self-start rounded-md text-neutral-500 transition-colors hover:bg-black/10 hover:text-neutral-800 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-neutral-100"
            >
                <Plus className="size-4" />
            </button>
        </div>
    )
}

export default NoteBlock
