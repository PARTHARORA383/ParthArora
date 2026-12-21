import Link from "next/link"
import { TaskboardLogo } from "@/components/taskboard-logo"

const FEATURES = [
    { title: "Live boards", text: "See changes the moment a teammate makes them, and who has a note open, without refreshing." },
    { title: "Share with roles", text: "Invite people by email as admins who edit or contributors who view. Owners stay in control." },
    { title: "Notes that go deep", text: "Rich text, subtasks, deadlines and a done tick, all inside a note." },
] as const

const COLUMNS = [
    { name: "To do", notes: ["Plan the launch", "Draft release notes"] },
    { name: "In progress", notes: ["Design the new header", "Review pull requests", "Fix login redirect"] },
    { name: "Done", notes: ["Set up the team board"] },
] as const

const buttonBase =
    "inline-flex h-9 items-center rounded-full px-4 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"

/** Home: the landing page. The boards themselves live at /tasks. */
export default function LandingPage() {
    return (
        <div className="min-h-screen bg-background text-foreground">
            <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
                <TaskboardLogo />
                <nav className="flex items-center gap-2">
                    <a href="#features" className="hidden px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline">
                        Features
                    </a>
                    <Link href="/login" className={`${buttonBase} border text-foreground hover:bg-muted`}>
                        Sign in
                    </Link>
                    <Link href="/tasks" className={`${buttonBase} bg-blue-600 text-white hover:bg-blue-500`}>
                        Open Taskboard
                    </Link>
                </nav>
            </header>

            <main>
                <section className="mx-auto max-w-3xl px-5 pt-16 pb-12 text-center sm:pt-24">
                    <h1 className="text-4xl font-semibold tracking-[-0.03em] text-balance sm:text-6xl">Plan the work. Ship it together.</h1>
                    <p className="mx-auto mt-5 max-w-xl text-base text-pretty text-muted-foreground sm:text-lg">
                        Taskboard is a calm place for your team&apos;s notes and tasks. Boards update live, so everyone sees the same thing.
                    </p>
                    <div className="mt-8 flex justify-center gap-3">
                        <Link href="/tasks" className={`${buttonBase} h-11 bg-blue-600 px-6 text-base text-white hover:bg-blue-500`}>
                            Get started
                        </Link>
                        <a href="#features" className={`${buttonBase} h-11 border px-6 text-base hover:bg-muted`}>
                            See how it works
                        </a>
                    </div>
                </section>

                <section aria-hidden className="mx-auto max-w-5xl px-5 pb-20">
                    <div className="grid gap-3 rounded-2xl border bg-muted/40 p-3 sm:grid-cols-3 sm:p-4">
                        {COLUMNS.map((column) => (
                            <div key={column.name} className="rounded-xl bg-background/60 p-3">
                                <p className="mb-3 px-1 text-xs font-medium text-muted-foreground">{column.name}</p>
                                <div className="flex flex-col gap-2">
                                    {column.notes.map((note) => (
                                        <div key={note} className="rounded-lg border bg-card px-3 py-3 text-sm">
                                            {note}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section id="features" className="mx-auto max-w-5xl scroll-mt-8 px-5 pb-24">
                    <div className="grid gap-8 sm:grid-cols-3">
                        {FEATURES.map((feature) => (
                            <div key={feature.title}>
                                <h2 className="text-base font-semibold">{feature.title}</h2>
                                <p className="mt-2 text-sm text-muted-foreground">{feature.text}</p>
                            </div>
                        ))}
                    </div>
                </section>
            </main>

            <footer className="border-t px-5 py-6 text-center text-xs text-muted-foreground">Taskboard</footer>
        </div>
    )
}
