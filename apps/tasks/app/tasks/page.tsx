"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { PillButton } from "ui/components/pill-button";
import { AuthGate } from "@/components/auth-gate";
import { TaskboardLogo } from "@/components/taskboard-logo";
import { TaskHeader } from "@/components/task/task-header";
import { statusToast } from "@/components/task/status-toast";
import { TaskboardNameDialog } from "@/components/taskboard/taskboard-name-dialog";
import { TaskboardCard, TaskboardCardSkeleton } from "@/components/taskboard/taskboard-card";
import { getApiErrorMessage } from "@/lib/axios/error";
import { queryClient } from "@/lib/axios/query/query-client";
import { taskboardKeys, useCreateTaskboard, useTaskboards } from "@/lib/axios/query/taskboard";
import type { Taskboard } from "@/lib/axios/types/taskboard";

/** /tasks: every taskboard the user has, and a button to add one. */
function Boards() {
    const { data: taskboards, isPending, isError, refetch } = useTaskboards();
    const { mutateAsync: createTaskboard } = useCreateTaskboard();
    const [adding, setAdding] = useState(false);

    const handleAddBoard = async (name: string) => {
        try {
            const taskboard = await createTaskboard({ name });
            queryClient.setQueryData<Taskboard[]>(taskboardKeys.all, (old) => [...(old ?? []), taskboard]);
            return true;
        } catch (err) {
            statusToast.error(getApiErrorMessage(err, "Failed to create taskboard"));
            return false;
        }
    };

    return (
        <div className="flex h-screen flex-col overflow-hidden">
            <TaskHeader
                heading={<TaskboardLogo href="/tasks" />}
                actions={
                    <PillButton onClick={() => setAdding(true)}>
                        <Plus />
                        Add board
                    </PillButton>
                }
            />
            <main className="flex-1 overflow-y-auto px-4 pb-8">
                <h2 className="text-base font-medium text-foreground">Your taskboards</h2>

                {isError ? (
                    <div className="mt-6 flex flex-col items-start gap-3 text-sm text-muted-foreground">
                        Couldn&apos;t load your taskboards.
                        <PillButton variant="secondary" onClick={() => refetch()}>
                            Try again
                        </PillButton>
                    </div>
                ) : isPending ? (
                    <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                        {[0, 1, 2].map((index) => (
                            <TaskboardCardSkeleton key={index} />
                        ))}
                    </div>
                ) : taskboards.length === 0 ? (
                    <p className="mt-6 text-sm text-muted-foreground">
                        You don&apos;t have a taskboard yet. Use &ldquo;Add board&rdquo; to create your first one.
                    </p>
                ) : (
                    <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                        {taskboards.map((taskboard) => (
                            <TaskboardCard key={taskboard.id} taskboard={taskboard} />
                        ))}
                    </div>
                )}
            </main>

            <TaskboardNameDialog
                open={adding}
                onOpenChange={setAdding}
                title="New board"
                description="Name your new taskboard."
                submitLabel="Create"
                pendingLabel="Creating..."
                onSubmit={handleAddBoard}
            />
        </div>
    );
}

export default function BoardsPage() {
    return (
        <AuthGate>
            <Boards />
        </AuthGate>
    );
}
