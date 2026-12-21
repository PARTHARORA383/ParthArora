"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AuthGate } from "@/components/auth-gate";
import { getApiErrorMessage } from "@/lib/axios/error";
import { queryClient } from "@/lib/axios/query/query-client";
import { useAcceptInvite } from "@/lib/axios/query/member";
import { taskboardKeys } from "@/lib/axios/query/taskboard";

/** Opened from the emailed link: /invite?token=... Joins the board, then goes to it. */
function AcceptInvite() {
    const router = useRouter();
    const { mutateAsync: acceptInvite } = useAcceptInvite();
    const [error, setError] = useState<string | null>(null);
    // The token works once: guard against React running this effect twice in development.
    const started = useRef(false);

    useEffect(() => {
        if (started.current) return;
        started.current = true;

        const token = new URLSearchParams(window.location.search).get("token");

        // Always settles asynchronously (a missing token rejects), so state is never set directly in the effect.
        const joined = token ? acceptInvite(token) : Promise.reject(new Error("missing token"));
        joined
            .then(async ({ taskboardId }) => {
                await queryClient.invalidateQueries({ queryKey: taskboardKeys.all });
                router.replace(`/tasks/${taskboardId}`);
            })
            .catch((err) =>
                setError(token ? getApiErrorMessage(err, "Couldn't accept this invitation.") : "This invitation link is missing its token."),
            );
    }, [acceptInvite, router]);

    return (
        <div className="flex h-screen flex-col items-center justify-center gap-3 bg-background px-4 text-center text-sm text-muted-foreground">
            {error ? (
                <>
                    <p className="max-w-sm text-foreground">{error}</p>
                    <Link href="/tasks" className="text-foreground underline underline-offset-4">
                        Go to your taskboards
                    </Link>
                </>
            ) : (
                "Joining the board..."
            )}
        </div>
    );
}

export default function InvitePage() {
    return (
        <AuthGate>
            <AcceptInvite />
        </AuthGate>
    );
}
