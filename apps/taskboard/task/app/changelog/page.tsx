import type { Metadata } from "next"
import Link from "next/link"
import { PillButton } from "ui/components/pill-button"
import { ChangelogVisual } from "@/components/changelog/changelog-visual"
import { TaskboardLogo } from "@/components/taskboard-logo"
import { CHANGELOG, type ChangelogEntry } from "@/lib/changelog"
import { cn } from "@/lib/utils"

const description = "Everything new, improved and fixed in Taskboard, newest first."

export const metadata: Metadata = {
    title: "Changelog",
    description,
    alternates: { canonical: "/changelog" },
    openGraph: { title: "Changelog | Taskboard", description, url: "/changelog" },
    twitter: { title: "Changelog | Taskboard", description },
}

const GROUPS = [
    { key: "new", label: "New" },
    { key: "improved", label: "Improved" },
    { key: "fixed", label: "Fixed" },
] as const

function formatDate(iso: string) {
    return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
}

function anchorFor(entry: ChangelogEntry) {
    const slug = entry.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
    return `${entry.date}-${slug}`
}

function Entry({ entry }: { entry: ChangelogEntry }) {
    const id = anchorFor(entry)
    return (
        <article id={id} className="relative grid scroll-mt-20 gap-3 py-10 md:grid-cols-[10rem_1fr] md:gap-10">
            <div className="md:pt-1">
                <a href={`#${id}`} className="font-mono text-[13px] text-muted-foreground transition-colors hover:text-foreground md:sticky md:top-20 md:block">
                    <time dateTime={entry.date}>{formatDate(entry.date)}</time>
                </a>
            </div>
            <div className="min-w-0">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-balance text-foreground sm:text-2xl">{entry.title}</h2>
                <p className="mt-2 text-[15px] leading-6 text-pretty text-muted-foreground">{entry.summary}</p>

                {entry.visual && <ChangelogVisual visual={entry.visual} />}

                <div className="mt-6 space-y-5">
                    {GROUPS.map(({ key, label }) => {
                        const items = entry[key]
                        if (!items?.length) return null
                        return (
                            <section key={key}>
                                <h3 className="flex items-center gap-2 text-[13px] font-medium text-foreground">
                                    <span className={cn("size-1.5 rounded-full", key === "new" ? "bg-blue-600" : "bg-muted-foreground/50")} />
                                    {label}
                                </h3>
                                <ul className="mt-2 space-y-1.5 pl-3.5">
                                    {items.map((item) => (
                                        <li
                                            key={item}
                                            className="relative pl-4 text-sm leading-6 text-foreground/75 before:absolute before:top-[11px] before:left-0 before:h-px before:w-2 before:bg-border"
                                        >
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )
                    })}
                </div>
            </div>
        </article>
    )
}

export default function ChangelogPage() {
    return (
        <div className="min-h-screen">
            <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-background/95 px-4 py-3 dark:bg-muted/95">
                <TaskboardLogo />
                <PillButton asChild>
                    <Link href="/">Open Taskboard</Link>
                </PillButton>
            </header>

            <main className="mx-auto max-w-4xl px-4 pb-24">
                <section className="pt-12 pb-6 sm:pt-16">
                    <p className="font-mono text-[13px] text-muted-foreground">Changelog</p>
                    <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-balance text-foreground sm:text-5xl">What&apos;s new in Taskboard</h1>
                    <p className="mt-4 max-w-xl text-base leading-7 text-pretty text-muted-foreground">
                        Every release, from the first API to live collaboration. Newest first.
                    </p>
                </section>

                <div className="divide-y">
                    {CHANGELOG.map((entry) => (
                        <Entry key={anchorFor(entry)} entry={entry} />
                    ))}
                </div>
            </main>
        </div>
    )
}
