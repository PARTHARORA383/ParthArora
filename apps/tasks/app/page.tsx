"use client";

import { useEffect } from "react";
import { TaskHeader } from "@/components/task/task-header";
import { CategoryPanelHeader } from "@/components/task/category/category-panel-header";
import { CategoryPanelBody } from "@/components/task/category/category-panel-body";
import { CategoryDropZone } from "@/components/task/category/category-drop-zone";
import { BOARD_AREA_ATTRIBUTE, NotesDndProvider } from "@/components/task/notes/notes-dnd-context";
import { NoteEditorSheet } from "@/components/task/notes/note-editor-sheet";
import { useBoardStore } from "@/lib/store/board-store";
import { useCategories } from "@/lib/axios/query/category";

export default function TaskBoardPage() {
    const categories = useBoardStore((state) => state.categories);
    const setCategories = useBoardStore((state) => state.setCategories);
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
                                className="flex h-full w-full shrink-0 flex-col md:w-1/2 lg:w-1/3 xl:w-1/4"
                            >
                                <CategoryPanelHeader category={category} />
                                <CategoryDropZone
                                    categoryId={category.id}
                                    className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-4"
                                >
                                    <CategoryPanelBody category={category} />
                                </CategoryDropZone>
                            </div>
                        ))}
                    </div>
                </div>

                <NoteEditorSheet />
            </div>
        </NotesDndProvider>
    );
}
