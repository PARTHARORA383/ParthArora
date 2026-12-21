"use client";

import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { PillButton } from "ui/components/pill-button";
import { LoginDialog } from "@/components/login-dialog";
import { TaskHeader } from "@/components/task/task-header";
import { statusToast } from "@/components/task/status-toast";
import { TaskboardLogo } from "@/components/taskboard-logo";
import { TaskboardNameDialog } from "@/components/taskboard/taskboard-name-dialog";
import { TaskboardCard, TaskboardCardSkeleton } from "@/components/taskboard/taskboard-card";
import { authClient } from "@/lib/auth-client";
import { getApiErrorMessage } from "@/lib/axios/error";
import { queryClient } from "@/lib/axios/query/query-client";
import { taskboardKeys, useCreateTaskboard, useTaskboards } from "@/lib/axios/query/taskboard";
import type { Taskboard } from "@/lib/axios/types/taskboard";
import { setSigningOut } from "@/lib/signing-out";

const GRID = "mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";

/** Home: the first page. Signed in, it lists every taskboard; signed out, it asks you to sign in. */
export default function HomePage() {
    const { data: session, isPending: sessionPending } = authClient.useSession();
    const signedIn = !!session?.user;
    const { data: taskboards, isPending, isError, refetch } = useTaskboards({ enabled: signedIn });
    const { mutateAsync: createTaskboard } = useCreateTaskboard();
    const [adding, setAdding] = useState(false);
    const [loginOpen, setLoginOpen] = useState(false);

    // We have arrived: a sign-out that started on another page is complete.
    useEffect(() => setSigningOut(false), []);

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
            {signedIn ? (
                <TaskHeader
                    heading={<TaskboardLogo />}
                    actions={
                        <PillButton onClick={() => setAdding(true)}>
                            <Plus />
                            Add board
                        </PillButton>
                    }
                />
            ) : (
                <div className="flex items-center justify-between px-4 py-3">
                    <TaskboardLogo />
                    {/* Nothing on the right until we know whether they are signed in, so it doesn't flash. */}
                    {!sessionPending && <PillButton onClick={() => setLoginOpen(true)}>Login</PillButton>}
                </div>
            )}

            <main className="flex-1 overflow-y-auto px-4 pb-8">
                <section className="max-w-3xl pt-10 pb-2 sm:pt-16">
                    <h1 className="text-4xl font-medium tracking-[-0.03em] text-balance text-foreground sm:text-6xl sm:leading-[1.05]">
                        Plan the day.<br className="hidden sm:block" /> Get it done, together.
                    </h1>
                    <p className="mt-5 max-w-2xl text-xl leading-8 text-pretty text-muted-foreground sm:text-2xl sm:leading-9">
                        Taskboard is a fast, simple task manager made for smaller teams. Keep your daily work on shared boards, and see every change the moment it happens.
                    </p>
                    <p className="mt-4 text-base text-muted-foreground/80">Live boards &middot; Share with your team &middot; Notes with subtasks and deadlines</p>
                </section>

                {sessionPending ? (
                    <div className={GRID}>
                        {[0, 1, 2].map((index) => (
                            <TaskboardCardSkeleton key={index} />
                        ))}
                    </div>
                ) : !signedIn ? (
                    <div className="mt-10 flex flex-col items-start gap-4">
                        <p className="text-lg text-muted-foreground">Sign in to create your first board and start planning your day.</p>
                        <PillButton className="h-11 px-6 text-base" onClick={() => setLoginOpen(true)}>
                            Sign in to get started
                        </PillButton>
                    </div>
                ) : isError ? (
                    <div className="mt-8 flex flex-col items-start gap-3 text-sm text-muted-foreground">
                        Couldn&apos;t load your taskboards.
                        <PillButton variant="secondary" onClick={() => refetch()}>
                            Try again
                        </PillButton>
                    </div>
                ) : isPending ? (
                    <div className={GRID}>
                        {[0, 1, 2].map((index) => (
                            <TaskboardCardSkeleton key={index} />
                        ))}
                    </div>
                ) : taskboards.length === 0 ? (
                    <p className="mt-8 text-sm text-muted-foreground">
                        You don&apos;t have a taskboard yet. Use &ldquo;Add board&rdquo; to create your first one.
                    </p>
                ) : (
                    <div className={GRID}>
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
            <LoginDialog open={loginOpen} onOpenChange={setLoginOpen} />
        </div>
    );
}
