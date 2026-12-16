import { NoteSkeleton } from "../notes/note-skeleton"

/**
 * Placeholder for a category that is being created. Same width as a real column, with a pulsing
 * title bar and one skeleton card.
 */
export function CategorySkeleton() {
    return (
        <div
            role="status"
            aria-label="Creating category"
            className="flex h-full w-full shrink-0 flex-col md:w-1/2 lg:w-1/2 xl:w-1/3 2xl:w-1/4"
        >
            <div className="flex shrink-0 items-center px-4 py-1.5">
                <div className="h-5 w-32 animate-pulse rounded bg-foreground/10" />
            </div>
            <div className="min-h-0 flex-1 p-3">
                <NoteSkeleton />
            </div>
        </div>
    )
}
