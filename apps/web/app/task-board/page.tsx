"use client";

import { useEffect } from "react";
import { TaskHeader } from "@/components/task-board/task-header";
import { CollapsiblePanel, CollapsiblePanels } from "@/components/task-board/collapsible-panel";
import { CategoryPanelHeader } from "@/components/task-board/category-panel-header";
import { CategoryPanelBody } from "@/components/task-board/category-panel-body";
import { CategoryDropZone } from "@/components/task-board/category-drop-zone";
import { BOARD_AREA_ATTRIBUTE, NotesDndProvider } from "@/components/task-board/notes-dnd-context";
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
            <div className="flex h-screen flex-col">
                <TaskHeader heading="Task Board" />

                <div className="flex-1 overflow-hidden" {...{ [BOARD_AREA_ATTRIBUTE]: "" }}>
                    <CollapsiblePanels>
                        {categories.map((category) => (
                            <CollapsiblePanel
                                key={category.id}
                                defaultSize="25%"
                                minSize="15%"
                                collapsible
                            >
                                <div className="flex h-full flex-col">
                                    <CategoryPanelHeader category={category} />
                                    <CategoryDropZone
                                        categoryId={category.id}
                                        className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-4"
                                    >
                                        <CategoryPanelBody category={category} />
                                    </CategoryDropZone>
                                </div>
                            </CollapsiblePanel>
                        ))}
                    </CollapsiblePanels>
                </div>
            </div>
        </NotesDndProvider>
    );
}
