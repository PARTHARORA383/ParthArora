import Image from "next/image";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { SiReact, SiTypescript, SiX } from "react-icons/si";

/** Set this to show the LinkedIn icon. */
const LINKEDIN_URL = "";

const SOCIALS = [
  { label: "X", href: "https://x.com/partharora9128", icon: SiX },
  { label: "LinkedIn", href: LINKEDIN_URL, icon: FaLinkedin },
  { label: "Email", href: "mailto:partharora.dev@gmail.com", icon: MdEmail },
  { label: "GitHub", href: "https://github.com/PARTHARORA383", icon: FaGithub },
].filter((s) => s.href);

/** A small rounded tile holding a tool's logo, sat inline with the text. */
function Stack({ children, bg, label }: { children: React.ReactNode; bg: string; label: string }) {
  return (
    <span className="inline-flex items-baseline gap-2 whitespace-nowrap">
      <span
        aria-hidden
        className="inline-flex size-[1.35em] translate-y-[0.22em] items-center justify-center rounded-[0.3em]"
        style={{ backgroundColor: bg }}
      >
        {children}
      </span>
      {label}
    </span>
  );
}

/** A highlighter stroke behind a few words. */
function Mark({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <span className="relative inline-block px-1 whitespace-nowrap">
      <span
        aria-hidden
        className={`absolute inset-x-0 top-[38%] bottom-[2%] -rotate-[0.6deg] ${className}`}
        style={{ clipPath: "polygon(1% 12%, 99% 0, 100% 88%, 0 100%)" }}
      />
      <span className="relative">{children}</span>
    </span>
  );
}

/** Motion's mark: three yellow slanted bars. */
function MotionMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-[0.85em]" fill="#FFF312">
      <path d="M5 6h4l-4 12H1zM11 6h4l-4 12H7zM17 6h4l-4 12h-4z" />
    </svg>
  );
}

/** The first screen: avatar, a short hello, what I build with, what I'm building, socials. */
export function Intro() {
  return (
    <section id="home" className="flex min-h-[calc(100svh-9rem)] flex-col justify-center px-4 py-10 scroll-mt-20">
      <Image src="/avatar.png" alt="Parth Arora" width={96} height={96} priority className="size-24 rounded-3xl bg-[#ece6ff] object-cover" />

      <h1 className="mt-6 max-w-2xl text-2xl leading-snug font-medium tracking-[-0.01em] md:text-[28px]">
        hey, i&apos;m parth arora. i started out as a frontend developer and grew into a{" "}
        <Mark className="bg-yellow-200 dark:bg-yellow-400/35">full-stack ai engineer</Mark>, turning ideas into polished, professional interfaces. i ship{" "}
        <Mark className="bg-fuchsia-200 dark:bg-fuchsia-500/35">mvps in under a week.</Mark>
      </h1>

      <div className="mt-8 space-y-3 text-lg leading-relaxed md:text-xl">
        <p>
          i turn coffee into tsx with{" "}
          <Stack bg="#3178C6" label="typescript">
            <SiTypescript className="size-[0.8em] text-white" />
          </Stack>
          ,{" "}
          <Stack bg="#20232A" label="react">
            <SiReact className="size-[0.85em] text-[#61DAFB]" />
          </Stack>{" "}
          and{" "}
          <Stack bg="#000000" label="motion">
            <MotionMark />
          </Stack>
          .
        </p>
        <p>
          building -{" "}
          <a
            href="https://tasks.partharora.in"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent-line)] underline decoration-1 underline-offset-4 hover:decoration-2"
          >
            tasks.partharora.in
          </a>
        </p>
      </div>

      <div className="mt-10 flex items-center gap-6">
        {SOCIALS.map(({ label, href, icon: Icon }) => (
          <a
            key={label}
            href={href}
            aria-label={label}
            {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="text-foreground transition-opacity hover:opacity-60"
          >
            <Icon className="size-7" />
          </a>
        ))}
      </div>
    </section>
  );
}
