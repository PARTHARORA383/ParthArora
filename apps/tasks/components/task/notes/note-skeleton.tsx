import { cn } from "@/lib/utils"

/**
 * Placeholder for a note that is being created: the same box as a note card, with pulsing bars where
 * the circle, title and description will be.
 */
export function NoteSkeleton({ className }: { className?: string }) {
    return (
        <div
            role="status"
            aria-label="Creating note"
            className={cn(
                "flex min-h-36 w-full animate-pulse flex-col gap-3 rounded-lg border bg-card p-3 pb-5",
                className,
            )}
        >
            <div className="flex items-center gap-2">
                <div className="size-6 shrink-0 rounded-full bg-foreground/10" />
                <div className="h-4 w-2/5 rounded bg-foreground/10" />
            </div>
            <div className="space-y-2 pl-8">
                <div className="h-3 w-4/5 rounded bg-foreground/10" />
                <div className="h-3 w-3/5 rounded bg-foreground/10" />
            </div>
        </div>
    )
}
