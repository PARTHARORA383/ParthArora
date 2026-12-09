"use client";

import { useEffect } from "react";
import { TaskHeader } from "@/components/task/task-header";
import { CollapsiblePanel, CollapsiblePanels } from "@/components/task/collapsible-panel";
import { CategoryPanelHeader } from "@/components/task/category/category-panel-header";
import { CategoryPanelBody } from "@/components/task/category/category-panel-body";
import { CategoryDropZone } from "@/components/task/category/category-drop-zone";
import { BOARD_AREA_ATTRIBUTE, NotesDndProvider } from "@/components/task/notes/notes-dnd-context";
import { useBoardStore } from "@/lib/store/board-store";
import { useCategories } from "@/lib/axios/query/category";

export default function TaskBoardPage() {
    const categories = useBoardStore((state) => state.categories);
    const setCategories = useBoardStore((state) => state.setCategories);
    const { data } = useCategories();

    useEffect(() => {
        if (data) setCategories(data);
    }, [data, setCategories]);

    // Only the first 3 categories live in the resizable/collapsible panel
    // group, sized to fill the board area exactly as before. Any further
    // categories render as plain fixed-width columns after it, so they
    // reach the page's own horizontal scrollbar instead of shrinking the
    // first 3 to fit.
    const panelCategories = categories.slice(0, 3);
    const overflowCategories = categories.slice(3);

    return (
        <NotesDndProvider>
            <div className="flex h-screen flex-col">
                <TaskHeader heading="Task Board" />

                <div
                    className="flex flex-1 overflow-x-auto overflow-y-hidden"
                    {...{ [BOARD_AREA_ATTRIBUTE]: "" }}
                >
                    <div className="h-full w-full shrink-0">
                        <CollapsiblePanels>
                            {panelCategories.map((category) => (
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

                    {overflowCategories.map((category) => (
                        <div
                            key={category.id}
                            className="flex h-full w-80 shrink-0 flex-col border-l"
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
        </NotesDndProvider>
    );
}
