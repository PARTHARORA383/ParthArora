"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { TaskHeader } from "@/components/task/task-header";
import { CategoryPanelHeader } from "@/components/task/category/category-panel-header";
import { CategorySkeleton } from "@/components/task/category/category-skeleton";
import { CategoryPanelBody } from "@/components/task/category/category-panel-body";
import { CategoryDropZone } from "@/components/task/category/category-drop-zone";
import { BOARD_AREA_ATTRIBUTE, NotesDndProvider } from "@/components/task/notes/notes-dnd-context";
import { NoteEditorSheet } from "@/components/task/notes/note-editor-sheet";
import { authClient } from "@/lib/auth-client";
import { useBoardStore } from "@/lib/store/board-store";
import { useCategories } from "@/lib/axios/query/category";

function AuthenticatedBoard() {
    const categories = useBoardStore((state) => state.categories);
    const setCategories = useBoardStore((state) => state.setCategories);
    const creatingCategories = useBoardStore((state) => state.creatingCategories);
    const { data } = useCategories();

    useEffect(() => {
        if (data) setCategories(data);
    }, [data, setCategories]);

    return (
        <NotesDndProvider>
            {/* Left box (heading + board) and the note editor sit side by side here,
                not stacked — the editor spans the full page height, not an overlay. */}
            <div className="flex h-screen">
                <div className="flex h-full flex-1 flex-col overflow-hidden">
                    <TaskHeader heading="Task Board" />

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
            </div>
        </NotesDndProvider>
    );
}

export default function TaskBoardPage() {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();
    const resetBoard = useBoardStore((state) => state.resetBoard);

    useEffect(() => {
        if (!isPending && !session?.user) {
            resetBoard();
            router.replace("/login");
        }
    }, [isPending, session, resetBoard, router]);

    if (isPending || !session?.user) {
        return (
            <div className="flex h-screen items-center justify-center bg-background text-sm text-muted-foreground">
                {isPending ? "Loading your workspace..." : "Redirecting to login..."}
            </div>
        );
    }

    return <AuthenticatedBoard />;
}
