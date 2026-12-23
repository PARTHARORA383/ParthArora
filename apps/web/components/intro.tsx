import Image from "next/image";
import { LinkPreview } from "@/components/link-preview";
import { GitHubActivity } from "@/components/ui/github-activity";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { SiX } from "react-icons/si";

/** Set this to show the LinkedIn icon. */
const LINKEDIN_URL = "";

const SOCIALS = [
  { label: "X", href: "https://x.com/partharora9128", icon: SiX, image: "/link-preview/x", caption: "x.com/partharora9128" },
  { label: "LinkedIn", href: LINKEDIN_URL, icon: FaLinkedin, image: "", caption: "linkedin.com" },
  { label: "Email", href: "mailto:partharora.dev@gmail.com", icon: MdEmail, image: "/link-preview/email", caption: "partharora.dev@gmail.com" },
  { label: "GitHub", href: "https://github.com/PARTHARORA383", icon: FaGithub, image: "/link-preview/github", caption: "github.com/PARTHARORA383", activity: true },
].filter((s) => s.href);

/** A highlighter stroke behind a few words. */
function Mark({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <span className="relative inline-block px-1 whitespace-nowrap">
      <span
        aria-hidden
        className={`absolute inset-x-0 top-[38%] bottom-[2%] -rotate-[0.6deg] ${className}`}
        style={{ clipPath: "polygon(1% 12%, 99% 0, 100% 88%, 0 100%)" }}
      />
      <span className="relative text-foreground">{children}</span>
    </span>
  );
}

/** The first screen: avatar, a short hello, what I'm building, socials. */
export function Intro() {
  return (
    <section id="home" className="flex min-h-[calc(100svh-9rem)] flex-col justify-center px-4 py-10 scroll-mt-20">
      <Image src="/avatar.png" alt="Parth Arora" width={96} height={96} priority className="size-24 rounded-3xl bg-[#ece6ff] object-cover" />

      {/* Hierarchy: the name and the marked phrases at full strength, the words around them softer. */}
      <h1 className="mt-6 max-w-2xl text-2xl leading-snug font-medium tracking-[-0.01em] text-foreground/55 md:text-[28px]">
        <span className="text-foreground">hey, I&apos;m parth arora.</span> I started out as a frontend developer and grew into a{" "}
        <Mark className="bg-yellow-200 dark:bg-yellow-400/35">full-stack ai engineer</Mark>. I turn ideas into polished interfaces, delivering{" "}
        <Mark className="bg-fuchsia-200 dark:bg-fuchsia-500/35">MVPs under a week.</Mark>
      </h1>

      <div className="mt-6 text-lg leading-relaxed md:text-xl">
        <p className="text-foreground/55">
          building -{" "}
          <LinkPreview
            href="https://tasks.partharora.in"
            image="/previews/tasks.png"
            caption="tasks.partharora.in"
            className="text-[var(--accent-line)] underline decoration-1 underline-offset-4 hover:decoration-2"
          >
            tasks.partharora.in
          </LinkPreview>
        </p>
      </div>

      <div className="mt-10 flex items-center gap-6">
        {SOCIALS.map(({ label, href, icon: Icon, image, caption, ...rest }) =>
          image ? (
            <LinkPreview
              key={label}
              href={href}
              image={image}
              // GitHub shows the live contribution graph instead of a card
              preview={"activity" in rest ? <GitHubActivity username="partharora383" months={12} cellSize={9} className="rounded-lg" /> : undefined}
              align={"activity" in rest ? "start" : "center"}
              caption={caption}
              label={label}
              className="text-foreground transition-opacity hover:opacity-60"
            >
              <Icon className="size-7" />
            </LinkPreview>
          ) : (
            <a key={label} href={href} aria-label={label} target="_blank" rel="noopener noreferrer" className="text-foreground transition-opacity hover:opacity-60">
              <Icon className="size-7" />
            </a>
          ),
        )}
      </div>
    </section>
  );
}
