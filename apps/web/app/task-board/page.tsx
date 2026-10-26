"use client";

import { TaskHeader } from "@/components/task-board/task-header";
import { CollapsiblePanel, CollapsiblePanels } from "@/components/task-board/collapsible-panel";
import { useBoardStore } from "@/lib/store/board-store";

export default function TaskBoardPage() {
    const categories = useBoardStore((state) => state.categories);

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
                            <div className="p-4">
                                <h2 className="font-medium">{category.title}</h2>
                            </div>
                        </CollapsiblePanel>
                    ))}
                </CollapsiblePanels>
            </div>
        </div>
    );
}
