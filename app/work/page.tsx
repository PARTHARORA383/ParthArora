import {
  WorkCard,
  WorkCardBody,
  WorkCardHeader,
  WorkCardTitle,
  WorkCardDescription,
} from "@/components/work-card";

import { Navbar } from "@/components/navbar";

import { Globe, Github, Twitter } from "lucide-react";
export default function WorkPage() {
  return (
    <div>
      <Navbar />

      <div className="pt-16  px-4 mx-auto space-y-12">
        <WorkCard className=" ">
          <WorkCardBody className="space-y-4">
            {/* Header */}
            <WorkCardHeader className="items-start">
              {/* LEFT SIDE */}
              <div className="flex gap-4">
                {/* Logo */}

                <div className="space-y-1">
                  {/* Company + socials */}
                  <div className="flex items-center gap-2">
                    <WorkCardTitle className="text-base font-medium">
                      ThoughtSol Infotech Ltd.
                    </WorkCardTitle>

                    <Globe size={16} className="opacity-60 cursor-pointer" />
                    <Twitter size={16} className="opacity-60 cursor-pointer" />
                    <Github size={16} className="opacity-60 cursor-pointer" />

                    {/* Status */}
                    {/*<span className="ml-2 text-xs bg-indigo-300 text-green-700 px-2 py-0.5 rounded-full">
                      Working
                    </span>*/}
                  </div>

                  {/* Role */}
                  <p className="text-sm text-muted-foreground">
                    Frontend Engineer
                  </p>
                </div>
              </div>

              {/* RIGHT SIDE */}
              <div className="text-sm text-muted-foreground text-right">
                <p>January 2026 - Present</p>
                <p>Noida (Onsite)</p>
              </div>
            </WorkCardHeader>

            {/* Technologies */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Technologies & Tools</p>

              <div className="flex flex-wrap gap-2">
                {[
                  "Next.js",
                  "Tailwind CSS",
                  "TypeScript",
                  "React",
                  "Vercel",
                  "Azure",
                ].map((tech) => (
                  <span
                    key={tech}
                    className="text-xs border rounded-md px-3 py-1 bg-muted"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Description */}
            <WorkCardDescription>
              <ul className="list-disc pl-5 space-y-2 text-sm">
                <li>
                  Architected and developed the complete frontend infrastructure
                  for the platform, a comprehensive solution for creating and
                  managing promotional campaigns.
                </li>

                <li>
                  Led a codebase refactoring initiative improving
                  maintainability, scalability, and development velocity.
                </li>

                <li>
                  Integrated backend APIs with optimized data fetching and error
                  handling mechanisms.
                </li>

                <li>
                  Improved UX through consistent design systems, accessibility
                  standards, and performance optimizations.
                </li>
              </ul>
            </WorkCardDescription>
          </WorkCardBody>
        </WorkCard>

        <WorkCard className="">
          <WorkCardBody className="space-y-4">
            {/* Header */}
            <WorkCardHeader className="items-start">
              <div className="flex gap-4">
                <div className="space-y-1">
                  {/* Company + socials */}
                  <div className="flex items-center gap-2">
                    <WorkCardTitle className="text-base font-medium">
                      Team Shiksha
                    </WorkCardTitle>

                    <a href="https://team.shiksha/" target="_blank">
                      <Globe size={16} className="opacity-60 cursor-pointer" />
                    </a>

                    <Twitter size={16} className="opacity-60 cursor-pointer" />
                    <Github size={16} className="opacity-60 cursor-pointer" />
                  </div>

                  {/* Role */}
                  <p className="text-sm text-muted-foreground">
                    Contributor (RSVP)
                  </p>
                </div>
              </div>

              {/* RIGHT SIDE */}
              <div className="text-sm text-muted-foreground text-right">
                <p>2025 - Present</p>
              </div>
            </WorkCardHeader>

            {/* Technologies */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Technologies & Tools</p>

              <div className="flex flex-wrap gap-2">
                {[
                  "Next.js",
                  "TypeScript",
                  "Tailwind CSS",
                  "Mysql",
                  "Prisma",
                  "AWS",
                ].map((tech) => (
                  <span
                    key={tech}
                    className="text-xs border rounded-md px-3 py-1 bg-muted"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Description */}
            <WorkCardDescription>
              <ul className="list-disc pl-5 space-y-2 text-sm">
                <li>
                  Revamped the <span className="font-medium">Create Event</span>{" "}
                  and <span className="font-medium">Edit Event</span> pages.
                </li>

                <li>
                  Took the feature from{" "}
                  <span className="font-medium">design to development</span>,
                  improving UI structure and overall user experience.
                </li>

                <li>
                  Currently working on{" "}
                  <span className="font-medium">SEO optimization</span> for the
                  RSVP platform.
                </li>
              </ul>
            </WorkCardDescription>
          </WorkCardBody>
        </WorkCard>
      </div>
    </div>
  );
}
