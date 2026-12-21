import Link from "next/link"
import { PillButton } from "ui/components/pill-button"
import { LandingHeader } from "@/components/landing-header"
import { TaskboardLogo } from "@/components/taskboard-logo"

/** Home: the landing page. The boards themselves live at /tasks. */
export default function LandingPage() {
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <LandingHeader />

            <main className="grid flex-1 lg:grid-cols-2">
                {/* Left: the pitch. */}
                <section className="flex flex-col justify-center gap-6 px-8 pb-24 sm:px-14 lg:px-20">
                    <TaskboardLogo size="xl" className="mb-6 self-start" />
                    <p className="max-w-md text-lg leading-7 text-pretty text-muted-foreground">
                        Designed for smaller teams. A fast, easy and simple task manager that stays out of your way.
                    </p>
                    <div>
                        <PillButton asChild className="h-11 px-6 text-base pointer-coarse:h-12">
                            <Link href="/tasks">Get started</Link>
                        </PillButton>
                    </div>
                </section>

                {/* Right: left empty for now. */}
                <section aria-hidden className="hidden lg:block" />
            </main>
        </div>
    )
}
