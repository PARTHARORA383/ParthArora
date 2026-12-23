import { Check } from "lucide-react"
import { Folder } from "@/components/folder"
import { BOARD_COLORS } from "@/lib/board-colors"
import type { ChangelogVisual as Visual } from "@/lib/changelog"
import { cn } from "@/lib/utils"

const BLUE = "#3074FE"
const CORNERS = ["-left-[3.5px] -top-[3.5px]", "-right-[3.5px] -top-[3.5px]", "-bottom-[3.5px] -left-[3.5px]", "-right-[3.5px] -bottom-[3.5px]"]

/** The quiet frame every visual sits in: a muted strip with a thin border. */
function Frame({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div aria-hidden className={cn("mt-5 flex min-h-40 items-center justify-center overflow-hidden rounded-xl border bg-muted px-4 py-6 dark:bg-background", className)}>
            {children}
        </div>
    )
}

/** A small note card, like the ones on the board. */
function MiniCard({ className, children }: { className?: string; children: React.ReactNode }) {
    return <div className={cn("relative w-56 rounded-lg border bg-card p-3 text-left shadow-none", className)}>{children}</div>
}

function Tick({ done }: { done?: boolean }) {
    return done ? (
        <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
            <Check className="size-2.5" strokeWidth={3} />
        </span>
    ) : (
        <span className="size-4 shrink-0 rounded-full border border-dashed border-muted-foreground/60" />
    )
}

function Row({ done, children }: { done?: boolean; children: React.ReactNode }) {
    return (
        <div className="flex items-center gap-2 text-[13px]">
            <Tick done={done} />
            <span className={cn(done ? "text-muted-foreground line-through" : "text-foreground/80")}>{children}</span>
        </div>
    )
}

function Avatar({ n, className }: { n: number; className?: string }) {
    return (
        // eslint-disable-next-line @next/next/no-img-element -- tiny static avatars from /public
        <img src={`/avatars/avatar-${n}.png`} alt="" className={cn("size-8 rounded-full bg-muted ring-2 ring-background", className)} />
    )
}

function Presence() {
    return (
        <Frame className="flex-col gap-6">
            <div className="flex -space-x-1.5">
                {[1, 4, 6].map((n) => (
                    <span key={n} className="relative">
                        <Avatar n={n} />
                        <span className="absolute -right-0.5 -bottom-0.5 flex size-3">
                            <span className="absolute inline-flex size-full animate-ping rounded-full bg-green-400 opacity-75 motion-reduce:animate-none" />
                            <span className="relative inline-flex size-3 rounded-full bg-green-500 ring-2 ring-background" />
                        </span>
                    </span>
                ))}
            </div>
            <MiniCard className="ring-2 ring-sky-400/70">
                <span className="absolute -top-3 right-3 flex items-center gap-1.5 rounded-full bg-sky-400 py-0.5 pr-2 pl-0.5 text-[11px] font-medium text-sky-950">
                    <Avatar n={4} className="size-5 ring-0" />
                    Maya is editing
                </span>
                <p className="font-medium">Launch checklist</p>
                <div className="mt-3 space-y-2">
                    <Row done>Write release notes</Row>
                    <Row>Record the demo</Row>
                </div>
            </MiniCard>
        </Frame>
    )
}

function Colors() {
    return (
        <Frame>
            <div className="grid grid-cols-3 gap-x-2 gap-y-1 sm:grid-cols-6">
                {BOARD_COLORS.map((color) => (
                    <div key={color.key} className="flex flex-col items-center">
                        <div className="pointer-events-none relative h-[74px] w-[88px]">
                            <div className="absolute top-0 left-0 h-[176px] w-[209px] origin-top-left scale-[0.42]">
                                <Folder color={color.key} size="sm" />
                            </div>
                        </div>
                        <span className="mt-1 text-[11px] font-medium text-muted-foreground">{color.label}</span>
                    </div>
                ))}
            </div>
        </Frame>
    )
}

function Landing() {
    return (
        <Frame>
            <span className="relative px-4 py-3 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
                <span className="text-neutral-950 dark:text-neutral-50">Task</span>
                <span className="text-neutral-950 dark:text-neutral-50">board</span>
                <span className="pointer-events-none absolute inset-0" style={{ border: `1px solid ${BLUE}` }}>
                    {CORNERS.map((position) => (
                        <span key={position} className={cn("absolute size-[7px] bg-white", position)} style={{ border: `1px solid ${BLUE}` }} />
                    ))}
                    <span
                        className="absolute top-full left-1/2 mt-3 -translate-x-1/2 rounded-[5px] px-2 py-[3px] font-mono text-[11px] leading-none font-medium whitespace-nowrap text-white"
                        style={{ backgroundColor: BLUE }}
                    >
                        1200 × 630
                    </span>
                </span>
            </span>
        </Frame>
    )
}

function Sharing() {
    const people = [
        { n: 2, name: "You", role: "Owner" },
        { n: 5, name: "Sam", role: "Admin" },
        { n: 7, name: "Lee", role: "Contributor" },
    ]
    return (
        <Frame>
            <div className="w-72 rounded-lg border bg-background p-3 shadow-sm">
                <p className="px-1 text-sm font-medium">Share board</p>
                <div className="mt-3 space-y-2">
                    {people.map((person) => (
                        <div key={person.n} className="flex items-center gap-2 px-1">
                            <Avatar n={person.n} className="size-6 ring-0" />
                            <span className="flex-1 text-[13px] text-foreground/80">{person.name}</span>
                            <span className="rounded-full border border-foreground/15 bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                                {person.role}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </Frame>
    )
}

function Editor() {
    return (
        <Frame>
            <MiniCard className="w-64">
                <div className="flex items-center gap-2">
                    <Tick />
                    <p className="font-medium">Plan the sprint</p>
                </div>
                <p className="mt-2 text-[13px] text-muted-foreground">
                    Ship the editor by <span className="font-semibold text-foreground/80">Friday</span>.
                </p>
                <div className="mt-3 space-y-2 border-l pl-3">
                    <Row done>Draft the spec</Row>
                    <Row>Review designs</Row>
                    <Row>Turn the list into subtasks</Row>
                </div>
            </MiniCard>
        </Frame>
    )
}

function Deadline() {
    return (
        <Frame className="gap-3">
            <MiniCard className="w-48 border-red-400 dark:border-red-500/70">
                <p className="font-medium">Pay invoices</p>
                <p className="mt-2 font-mono text-[11px] text-muted-foreground">Dec 16 · 09:00</p>
                <span className="mt-3 inline-block rounded-md bg-foreground px-2 py-0.5 text-[11px] font-medium text-background">Deadline reached</span>
            </MiniCard>
            <MiniCard className="hidden w-48 sm:block">
                <p className="font-medium">Update roadmap</p>
                <p className="mt-2 font-mono text-[11px] text-muted-foreground">Dec 20 · 17:30</p>
            </MiniCard>
        </Frame>
    )
}

function Board() {
    return (
        <Frame className="items-start gap-3">
            {[
                { title: "To do", notes: ["Write the brief", "Book a room"] },
                { title: "Doing", notes: ["Design review"] },
                { title: "Done", notes: ["Kick-off"] },
            ].map((column, index) => (
                <div key={column.title} className={cn("w-36 shrink-0", index === 2 && "hidden sm:block")}>
                    <p className="px-1 text-[13px] font-medium">{column.title}</p>
                    <div className="mt-2 grid gap-2">
                        {column.notes.map((note) => (
                            <div key={note} className={cn("rounded-lg border bg-card p-2.5 text-[12px]", index === 1 && "border-blue-300")}>
                                <span className={cn(index === 2 && "text-muted-foreground line-through")}>{note}</span>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </Frame>
    )
}

const VISUALS: Record<Visual, () => React.ReactElement> = {
    presence: Presence,
    colors: Colors,
    landing: Landing,
    sharing: Sharing,
    editor: Editor,
    deadline: Deadline,
    board: Board,
}

export function ChangelogVisual({ visual }: { visual: Visual }) {
    const Component = VISUALS[visual]
    return <Component />
}
