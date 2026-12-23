import Image from "next/image";
import { LinkPreview } from "@/components/link-preview";
import { SocialLinks } from "@/components/social-links";
import { Mark } from "@/components/mark";

/** A highlighter stroke behind a few words. */
/** The first screen: avatar, a short hello, what I'm building, socials. */
export function Intro() {
  return (
    <section id="home" className="flex min-h-[calc(100svh-16rem)] flex-col justify-center px-4 pt-10 pb-16 scroll-mt-20">
      <Image src="/avatar.png" alt="Parth Arora" width={96} height={96} priority className="size-24 rounded-3xl bg-[#ece6ff] object-cover" />

      {/* Hierarchy: the name and the marked phrases at full strength, the words around them softer. */}
      <h1 className="mt-6 max-w-3xl text-xl leading-snug font-medium tracking-[-0.01em] text-foreground/55 md:text-2xl">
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
          ,{" "}
          <LinkPreview
            href="https://ui.partharora.in"
            image="/projects/usefork-og.jpg"
            caption="ui.partharora.in"
            className="text-[var(--accent-line)] underline decoration-1 underline-offset-4 hover:decoration-2"
          >
            ui.partharora.in
          </LinkPreview>
        </p>
      </div>

      <div className="mt-10">
        <SocialLinks />
      </div>
    </section>
  );
}
