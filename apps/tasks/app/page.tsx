"use client";

import { Plus } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PillButton } from "ui/components/pill-button";
import { Folder } from "@/components/folder";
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

/** The signed-out welcome: a fan of folders, what Taskboard is, and one button. */
function Hero({ onStart }: { onStart: () => void }) {
    return (
        <main className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 pb-24 text-center">
            <div aria-hidden className="relative mb-12 flex h-32 items-end justify-center animate-in fade-in slide-in-from-bottom-3 duration-700">
                {[-1, 0, 1].map((slot) => (
                    <div
                        key={slot}
                        className="-mx-6 h-40 w-44 shrink-0"
                        style={{ transform: `translateY(${slot === 0 ? 0 : 10}px) rotate(${slot * 7}deg) scale(0.7)`, zIndex: slot === 0 ? 1 : 0 }}
                    >
                        <Folder color={slot === -1 ? "yellow" : slot === 0 ? "green" : "blue"} size="sm" />
                    </div>
                ))}
            </div>
            <h1 className="max-w-3xl text-3xl font-medium tracking-[-0.02em] text-balance text-foreground sm:text-4xl">
                Plan your work, stay in sync, and get things done.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-pretty text-muted-foreground">
                Keep your team&apos;s work organized in one place. Create boards, manage tasks and subtasks, set deadlines, and collaborate with teammates in real time.
            </p>
            <PillButton className="mt-8 h-11 px-6 text-base" onClick={onStart}>
                Get started
            </PillButton>
        </main>
    );
}

/** Home: the first page. Signed in, it lists every taskboard; signed out, it asks you to sign in. */
export default function HomePage() {
    const { data: session, isPending: sessionPending } = authClient.useSession();
    const signedIn = !!session?.user;
    // Signed out: a centered welcome instead of the boards list.
    const showHero = !signedIn && !sessionPending;
    const { data: taskboards, isPending, isError, refetch } = useTaskboards({ enabled: signedIn });
    const { mutateAsync: createTaskboard } = useCreateTaskboard();
    const [adding, setAdding] = useState(false);
    const [loginOpen, setLoginOpen] = useState(false);

    // The intro lines up with where the first folder is drawn. The folder sits centred in its card, so
    // that gap changes with the window width: measure it rather than guess.
    const introRef = useRef<HTMLElement>(null);
    const [introInset, setIntroInset] = useState(0);
    useLayoutEffect(() => {
        const intro = introRef.current;
        const main = intro?.parentElement;
        if (!intro || !main) return;
        const measure = () => {
            const folder = main.querySelector<HTMLElement>('[data-slot="folder"] > div');
            if (!folder) return setIntroInset(0);
            setIntroInset(Math.max(0, Math.round(folder.getBoundingClientRect().left - main.getBoundingClientRect().left - 16)));
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(main);
        return () => observer.disconnect();
    }, [taskboards, signedIn, showHero]);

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

            {showHero ? (
                <Hero onStart={() => setLoginOpen(true)} />
            ) : (
            <main className="flex-1 overflow-y-auto px-4 pb-8">
                <section ref={introRef} style={{ paddingLeft: introInset }} className="pt-8 pb-2 sm:pt-12">
                    <h1 className="text-2xl font-medium tracking-[-0.02em] text-balance text-foreground sm:text-3xl lg:whitespace-nowrap">
                        Plan your work, stay in sync, and get things done.
                    </h1>
                    <p className="mt-3 text-[15px] leading-6 text-pretty text-muted-foreground xl:whitespace-nowrap">
                        Keep your team&apos;s work organized in one place. Create boards, manage tasks and subtasks, set deadlines, and collaborate with
                        teammates in real time.
                    </p>
                </section>

                {sessionPending ? (
                    <div className={GRID}>
                        {[0, 1, 2].map((index) => (
                            <TaskboardCardSkeleton key={index} />
                        ))}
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
            )}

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
