import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness } from "lucide-react";
import { PillButton } from "ui/components/pill-button";
import { Mark } from "@/components/mark";
import { TechPill } from "@/components/tech-pill";

const YELLOW = "bg-yellow-200 dark:bg-yellow-400/35";
const FUCHSIA = "bg-fuchsia-200 dark:bg-fuchsia-500/35";

const STACK = ["Python", "FastAPI", "Azure", "Cloudflare", "Next.js", "TypeScript", "Postgres", "ElevenLabs"];

/** A project name that opens its case study: dotted underline, solid on hover. */
function ProjectLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="text-foreground underline decoration-foreground/35 decoration-dashed underline-offset-[5px] transition-colors hover:decoration-solid hover:decoration-foreground"
    >
      {children}
    </Link>
  );
}

/** The home page's experience: the current role at a glance, with a way into the full page. */
export function HomeExperience() {
  return (
    <section id="work" className="px-4 pt-8 pb-10 scroll-mt-20">
      <h2 className="flex items-center gap-2.5 text-lg font-medium">
        <BriefcaseBusiness className="size-5" strokeWidth={1.75} />
        Experience
      </h2>

      <div className="mt-10 space-y-1">
        <p className="text-[15px] text-muted-foreground">January 2025 - Present, Noida (onsite)</p>
        <h3 className="text-lg font-medium">Founding Engineer at ThoughtSol Infotech</h3>
      </div>

      <ul className="mt-5 list-[circle] space-y-3 pl-5 text-base leading-relaxed text-muted-foreground marker:text-muted-foreground">
        <li>
          Built <ProjectLink href="/experience/hr-assist">HR-Assist</ProjectLink>, a{" "}
          <Mark className={YELLOW}>RAG-based HR assistant</Mark> on Azure OpenAI that also turns employee complaints into
          prioritised tickets.
        </li>
        <li>
          Built the <Mark className={FUCHSIA}>real-time voice pipeline</Mark> for{" "}
          <ProjectLink href="/experience#ThoughtSol">BSV-AI</ProjectLink>, an AI interviewer for clinical research.
        </li>
        <li>
          Built <ProjectLink href="/experience#ThoughtSol">Super AI Visual Studio</ProjectLink> from the first commit to
          production.
        </li>
        <li>
          Shipped <Mark className={YELLOW}>6 MVPs</Mark> on Azure and Cloudflare, with Next.js, FastAPI and Postgres.
        </li>
      </ul>

      <div className="mt-6 flex flex-wrap gap-2">
        {STACK.map((tech) => (
          <TechPill key={tech} tech={tech} />
        ))}
      </div>

      <PillButton asChild variant="secondary" className="mt-8">
        <Link href="/experience">
          View experience
          <ArrowUpRight />
        </Link>
      </PillButton>
    </section>
  );
}
