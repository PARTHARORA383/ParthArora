"use client";

import { useEffect } from "react";
import { TaskHeader } from "@/components/task-board/task-header";
import { CollapsiblePanel, CollapsiblePanels } from "@/components/task-board/collapsible-panel";
import { CategoryPanelHeader } from "@/components/task-board/category-panel-header";
import { CategoryPanelBody } from "@/components/task-board/category-panel-body";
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
        <div className="px-4 space-y-8">
            <TaskHeader heading="Task Board" />

            <div className="h-[600px] rounded-xl border">
                <CollapsiblePanels>
                    {categories.map((category) => (
                        <CollapsiblePanel
                            key={category.id}
                            defaultSize="25%"
                            minSize="15%"
                            collapsible
                        >
                            <div className="flex flex-col gap-4 p-4">
                                <CategoryPanelHeader category={category} />
                                <CategoryPanelBody category={category} />
                            </div>
                        </CollapsiblePanel>
                    ))}
                </CollapsiblePanels>
            </div>
        </div>
    );
}
