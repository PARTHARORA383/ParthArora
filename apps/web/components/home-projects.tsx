import Image from "next/image";
import { LayoutGrid } from "lucide-react";

type Project = {
  title: string;
  href: string;
  /** Hero image, shown 4:3 (cropped to the centre). Without one the frame shows a grid and "Coming soon". */
  image?: string;
  /** Nudge the image inside its frame (e.g. a translate), with the colour that fills the gap it leaves. */
  imageClassName?: string;
  imageBackground?: string;
  /** The lead in full strength, the rest softer. */
  lead: string;
  rest: string;
};

const PROJECTS: Project[] = [
  {
    title: "Taskboard",
    href: "https://tasks.partharora.in",
    image: "/projects/taskboard-og.png",
    imageClassName: "translate-y-[8%]",
    imageBackground: "#fafaf9",
    lead: "Boards, tasks and live presence for small teams.",
    rest: " Built it for myself, now my whole team runs on it.",
  },
  {
    title: "Usefork",
    href: "https://use-fork-git-main-partharora383s-projects.vercel.app/",
    image: "/projects/usefork.jpg",
    lead: "Design-led components for bold interfaces,",
    rest: " from carousels to hold-to-delete buttons.",
  },
];

/** A plus mark centred on one corner of the frame. */
function Corner({ className }: { className: string }) {
  return (
    <span aria-hidden className={`pointer-events-none absolute size-4 ${className}`}>
      <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-foreground" />
      <span className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-foreground" />
    </span>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <a href={project.href} target="_blank" rel="noopener noreferrer" className="group block">
      <div className="relative aspect-[4/3] border border-foreground/15">
        <Corner className="-top-2 -left-2" />
        <Corner className="-top-2 -right-2" />
        <Corner className="-bottom-2 -left-2" />
        <Corner className="-right-2 -bottom-2" />

        {project.image ? (
          <div className="absolute inset-0 overflow-hidden" style={{ backgroundColor: project.imageBackground }}>
            <Image
              src={project.image}
              alt={`${project.title} hero`}
              fill
              sizes="(min-width: 768px) 360px, 100vw"
              className={`object-cover transition-opacity group-hover:opacity-90 ${project.imageClassName ?? ""}`}
            />
          </div>
        ) : (
          <div
            className="flex size-full items-center justify-center text-lg text-muted-foreground"
            style={{
              backgroundImage:
                "linear-gradient(to right, color-mix(in srgb, var(--foreground) 8%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--foreground) 8%, transparent) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          >
            Coming soon
          </div>
        )}
      </div>

      <h3 className="mt-5 text-base font-semibold">{project.title}</h3>
      <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">
        <span className="text-foreground">{project.lead}</span>
        {project.rest}
      </p>
    </a>
  );
}

/** Things I've built: small framed 4:3 cards, plus marks on the corners. */
export function HomeProjects() {
  return (
    <section id="projects" className="px-4 pt-8 pb-10 scroll-mt-20">
      <h2 className="flex items-center gap-2.5 text-lg font-medium">
        <LayoutGrid className="size-5" strokeWidth={1.75} />
        Projects
      </h2>

      <div className="mt-16 grid gap-12 sm:grid-cols-2 sm:gap-10">
        {PROJECTS.map((project) => (
          <ProjectCard key={project.title} project={project} />
        ))}
      </div>
    </section>
  );
}
