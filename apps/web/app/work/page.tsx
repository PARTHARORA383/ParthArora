"use client";

import {
  WorkCard,
  WorkCardBody,
  WorkCardHeader,
  WorkCardTitle,
  WorkCardDescription,
} from "@/components/work-card";
import { NavigationBack } from "@/components/navigation-back-button";
import { IconTooltip } from "@/components/icon-tooltip";
import { Header } from "@/components/header";
import { motion } from "motion/react";

import { Globe, Github, Twitter } from "lucide-react";
export default function WorkPage() {
  return (
    <div>
      <div className="px-4 py-10 space-y-14">
        <NavigationBack />
        <Header count={2} heading={"Work"} />
        <WorkCard className="" id="ThoughtSol">
          <WorkCardBody className="space-y-4">
            {/* Header */}
            <WorkCardHeader className="grid grid-cols-[1fr_auto] gap-y-0 items-center">
              {/* LEFT TOP */}
              <div className="flex items-center gap-2">
                <WorkCardTitle className="text-lg font-medium">
                  ThoughtSol Infotech Ltd.
                </WorkCardTitle>

                <div className="flex items-center">
                  <IconTooltip
                    icon={
                      <Globe size={16} className="opacity-60 cursor-pointer" />
                    }
                    text="Visit"
                    href={"/work"}
                    position="bottom"
                  />

                  <IconTooltip
                    icon={
                      <Twitter
                        size={16}
                        className="opacity-60 cursor-pointer"
                      />
                    }
                    text="Twitter"
                    href={"/work"}
                    position="bottom"
                  />
                </div>
              </div>

              {/* RIGHT TOP */}
              <p className="text-[15px] text-muted-foreground font-medium text-right">
                January 2026 - Present
              </p>

              {/* LEFT BOTTOM */}
              <p className="text-[15px] text-muted-foreground">
                Frontend Developer
              </p>

              {/* RIGHT BOTTOM */}
              <p className="text-[15px] text-muted-foreground text-right">
                Noida (Onsite)
              </p>
            </WorkCardHeader>

            {/* Technologies */}
            <motion.div
              initial={{ filter: "blur(2px)" }}
              animate={{ filter: "blur(0px)" }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="space-y-2"
            >
              <p className="text-[15px] font-medium">Technologies & Tools</p>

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
                    className="text-sm border rounded-md px-3 py-1 bg-muted"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Description */}
            <WorkCardDescription>
              <ul className="list-disc pl-5 space-y-3 text-base">
                <li>
                  Architected and developed the frontend for an AI-powered
                  avatar chatbot platform, enabling real-time interaction
                  between users and AI avatars.
                </li>

                <li>
                  Implemented WebRTC-based live streaming to support low-latency
                  avatar video communication and seamless real-time responses.
                </li>

                <li>
                  Designed and built a modern chat interface for interacting
                  with AI avatars, focusing on smooth message rendering,
                  usability, and responsiveness.
                </li>
              </ul>
            </WorkCardDescription>
          </WorkCardBody>
        </WorkCard>

        {
          //Team shiksha
        }
        <WorkCard id="team-shiksha">
          <WorkCardBody className="space-y-4">
            {/* Header */}
            <WorkCardHeader
              className="
              grid gap-y-0
              grid-cols-1
              sm:grid-cols-[1fr_auto]
              sm:items-center
            "
            >
              {/* LEFT TOP */}
              <div className="flex items-center gap-2 flex-wrap">
                <WorkCardTitle className="text-lg font-medium">
                  Team Shiksha
                </WorkCardTitle>

                <div className="flex items-center">
                  <IconTooltip
                    icon={
                      <Globe size={16} className="opacity-60 cursor-pointer" />
                    }
                    text="Visit"
                    href="https://team.shiksha/"
                    position="bottom"
                  />

                  <IconTooltip
                    icon={
                      <Twitter
                        size={16}
                        className="opacity-60 cursor-pointer"
                      />
                    }
                    text="Twitter"
                    href="#"
                    position="bottom"
                  />

                  <IconTooltip
                    icon={
                      <Github size={16} className="opacity-60 cursor-pointer" />
                    }
                    text="Github"
                    href="#"
                    position="bottom"
                  />
                </div>
              </div>

              {/* RIGHT TOP */}
              <p className="text-[15px] text-muted-foreground font-medium sm:text-right">
                December 2025 - Present
              </p>

              {/* LEFT BOTTOM */}
              <p className="text-[15px] text-muted-foreground">
                Contributor (RSVP)
              </p>

              {/* RIGHT BOTTOM */}
              <p className="text-[15px] text-muted-foreground sm:text-right">
                Remote
              </p>
            </WorkCardHeader>
            {/* Technologies */}
            <motion.div
              initial={{ filter: "blur(2px)" }}
              animate={{ filter: "blur(0px)" }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="space-y-2"
            >
              <p className="text-[15px] font-medium">Technologies & Tools</p>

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
                    className="text-sm border rounded-md px-3 py-1 bg-muted"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Description */}
            <WorkCardDescription>
              <ul className="list-disc pl-5 space-y-3 text-base">
                <li>
                  Revamped the{" "}
                  <a
                    href="https://rsvp.kim/create-event"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="
                      relative inline-block font-medium
                      after:content-['']
                      after:absolute
                      after:left-0
                      after:bottom-0
                      after:h-[2px]
                      after:w-full
                      after:bg-[var(--color-purple-400)]
                      after:scale-x-0
                      after:origin-left
                      after:transition-transform
                      after:duration-300
                      hover:after:scale-x-100
                      hover:text-[var(--color-purple-400)]
                    "
                  >
                    Create Event
                  </a>{" "}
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
