"use client";

import Link from "next/link";
import axios from "axios";
import { Users } from "lucide-react";
import { useEffect, useState } from "react";
import { PillButton } from "ui/components/pill-button";
import { TaskHeader } from "@/components/task/task-header";
import { PresenceAvatars } from "@/components/task/presence-avatars";
import { CategoryPanelHeader } from "@/components/task/category/category-panel-header";
import { CategorySkeleton } from "@/components/task/category/category-skeleton";
import { CategoryPanelBody } from "@/components/task/category/category-panel-body";
import { CategoryDropZone } from "@/components/task/category/category-drop-zone";
import { BOARD_AREA_ATTRIBUTE, NotesDndProvider } from "@/components/task/notes/notes-dnd-context";
import { NoteEditorSheet } from "@/components/task/notes/note-editor-sheet";
import { AuthGate } from "@/components/auth-gate";
import { useTaskboardAccess, useTaskboardId } from "@/components/task/taskboard-context";
import { MembersDialog } from "@/components/taskboard/members-dialog";
import { useBoardStore } from "@/lib/store/board-store";
import { useTaskboard } from "@/lib/axios/query/taskboard";
import { useCategories } from "@/lib/axios/query/category";
import { useBoardLive } from "@/hooks/use-board-live";

function AuthenticatedBoard() {
    const taskboardId = useTaskboardId();
    const resetBoard = useBoardStore((state) => state.resetBoard);
    const categories = useBoardStore((state) => state.categories);
    const setCategories = useBoardStore((state) => state.setCategories);
    const creatingCategories = useBoardStore((state) => state.creatingCategories);
    const { data: taskboard, error: taskboardError } = useTaskboard(taskboardId);
    const { data } = useCategories(taskboardId);
    const { role, can } = useTaskboardAccess();
    const [membersOpen, setMembersOpen] = useState(false);
    const liveStatus = useBoardLive(taskboardId);

    useEffect(() => {
        if (data) setCategories(data);
    }, [data, setCategories]);

    // Leaving a taskboard (or switching to another) must not leave its categories and notes on screen.
    useEffect(() => () => resetBoard(), [taskboardId, resetBoard]);

    if (axios.isAxiosError(taskboardError) && taskboardError.response?.status === 404) {
        return (
            <div className="flex h-screen flex-col items-center justify-center gap-3 bg-background text-sm text-muted-foreground">
                This taskboard doesn&apos;t exist, or isn&apos;t yours.
                <Link href="/tasks" className="text-foreground underline underline-offset-4">
                    Back to all taskboards
                </Link>
            </div>
        );
    }

    return (
        <NotesDndProvider>
            {/* Left box (heading + board) and the note editor sit side by side here,
                not stacked — the editor spans the full page height, not an overlay. */}
            <div className="flex h-screen">
                <div className="flex h-full flex-1 flex-col overflow-hidden">
                    <TaskHeader
                        heading={taskboard?.name ?? "Task Board"}
                        presence={
                            liveStatus === "offline" ? (
                                <span className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground">Reconnecting...</span>
                            ) : (
                                <PresenceAvatars />
                            )
                        }
                        taskboardId={can("category.manage") ? taskboardId : undefined}
                        backHref="/tasks"
                        actions={
                            <>
                                {can("members.manage") ? (
                                    <PillButton variant="secondary" onClick={() => setMembersOpen(true)}>
                                        <Users />
                                        Share
                                    </PillButton>
                                ) : role === "contributor" ? (
                                    <span className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground">View only</span>
                                ) : null}
                            </>
                        }
                    />

                    <div
                        className="flex flex-1 overflow-x-auto overflow-y-hidden"
                        {...{ [BOARD_AREA_ATTRIBUTE]: "" }}
                    >
                        {categories.map((category) => (
                            <div
                                key={category.id}
                                className="flex h-full w-full shrink-0 flex-col md:w-1/2 lg:w-1/2 xl:w-1/3 2xl:w-1/4"
                            >
                                <CategoryPanelHeader category={category} />
                                <CategoryDropZone
                                    categoryId={category.id}
                                    className="min-h-0 flex-1 overflow-y-auto no-scrollbar overflow-x-hidden p-3"
                                >
                                    <CategoryPanelBody category={category} />
                                </CategoryDropZone>
                            </div>
                        ))}
                        {Array.from({ length: creatingCategories }, (_, index) => (
                            <CategorySkeleton key={`creating-${index}`} />
                        ))}
                    </div>
                </div>

                <NoteEditorSheet />

                {taskboard && can("members.manage") && (
                    <MembersDialog taskboardId={taskboardId} taskboardName={taskboard.name} open={membersOpen} onOpenChange={setMembersOpen} />
                )}
            </div>
        </NotesDndProvider>
    );
}

export default function TaskboardPage() {
    return (
        <AuthGate>
            <AuthenticatedBoard />
        </AuthGate>
    );
}
