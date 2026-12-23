"use client";

import {
  WorkCard,
  WorkCardBody,
  WorkCardTitle,
  WorkCardDescription,
} from "@/components/work-card";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "ui/components/accordion";
import { IconTooltip } from "@/components/icon-tooltip";
import { TechPill } from "@/components/tech-pill";
import { NavigationBack } from "@/components/navigation-back-button";
import { Header } from "@/components/header";
import Link from "next/link";
import { PillButton } from "ui/components/pill-button";

import { Globe, Github, Twitter, GitBranch, GitMerge, ArrowUpRight } from "lucide-react";

const RSVP_PULL_REQUESTS = [
  {
    number: 770,
    title: "fix: public-event-toggle to private-event-toggle",
    url: "https://github.com/TeamShiksha/rsvp/pull/770",
    description:
      "Fixed the event visibility toggle so switching an event between public and private states applies and persists correctly.",
  },
  {
    number: 795,
    title: "Feat/create event page revamp",
    url: "https://github.com/TeamShiksha/rsvp/pull/795",
    description:
      "Revamped the Create Event page — restructured the layout and form flow for a cleaner, more intuitive event creation experience.",
  },
  {
    number: 815,
    title: "Fix default card background color to #0a0a0a",
    url: "https://github.com/TeamShiksha/rsvp/pull/815",
    description:
      "Corrected the default card background color to #0a0a0a to keep theming consistent across the app.",
  },
  {
    number: 835,
    title: "Fix: toDate not updating on single click in DatePicker",
    url: "https://github.com/TeamShiksha/rsvp/pull/835",
    description:
      "Fixed the DatePicker so a single click on the end date reliably updates the toDate value instead of requiring a second click.",
  },
];

const DODO_PULL_REQUESTS = [
  {
    number: 258,
    title: "Feat/payment details 2",
    url: "https://github.com/dodopayments/billingsdk/pull/258",
    description:
      "Built a Payment Details form component with Luhn-algorithm card validation and card-type detection, wired up with React Hook Form, plus a demo component for testing.",
  },
];

export default function ExperiencePage() {
  return (
    <div className="px-4 py-10">
      <Header count={2} heading={"Experience"} className="text-lg" />

      <div className="space-y-14">

      <WorkCard id="ThoughtSol">
        <WorkCardBody className="space-y-4">
          <div className="space-y-1">
            <p className="text-[15px] text-muted-foreground">
              January 2026 - Present, Noida (Onsite)
            </p>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <WorkCardTitle className="text-lg font-medium">
                Founding Engineer{" "}
                <span>
                  at ThoughtSol Infotech Ltd.
                </span>
              </WorkCardTitle>

              <div className="flex items-center">
                <IconTooltip
                  icon={
                    <Globe size={16} className="opacity-60 cursor-pointer" />
                  }
                  text="Visit"
                  href={"#work"}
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
                  href={"#work"}
                  position="bottom"
                />
              </div>
            </div>

       
          </div>

          <WorkCardDescription>
            <div className="space-y-6">
              <div className="space-y-2">
                <a
                  href="/experience/hr-assist"
                  className="group inline-flex items-center gap-1.5 text-base font-medium text-foreground hover:text-foreground/80 transition-colors"
                >
                  HR-Assist Portal
                  <ArrowUpRight
                    size={14}
                    className="opacity-50 group-hover:opacity-80 transition-opacity"
                  />
                </a>
                <ul className="list-[circle] pl-5 space-y-3 text-base leading-relaxed text-muted-foreground marker:text-muted-foreground">
                  <li>
                    Built a{" "}
                    <span className="text-foreground">
                      RAG-based HR assistant
                    </span>{" "}
                    on FastAPI, embedding policy docs into{" "}
                    <span className="text-foreground">Azure AI Search</span> for
                    grounded, streaming answers via{" "}
                    <span className="text-foreground">Azure OpenAI</span>.
                  </li>
                  <li>
                    Built an AI agent that{" "}
                    <span className="text-foreground">
                      turns employee complaints into structured, prioritized
                      tickets
                    </span>
                    .
                  </li>
                  <li>
                    Owned the system end-to-end:{" "}
                    <span className="text-foreground">FastAPI</span> backend,{" "}
                    <span className="text-foreground">Azure DevOps</span> infra, and a{" "}
                    <span className="text-foreground">Next.js</span> frontend with streaming
                    chat and role-based ticket dashboards.
                  </li>
                </ul>

                <div className="flex flex-wrap gap-2 pt-1 pl-4">
                  {["Python", "FastAPI", "Azure", "Next.js"].map((tech) => (
                    <TechPill key={tech} tech={tech} />
                  ))}
                </div>

                <div className="pt-3 pl-4">
                  <PillButton asChild>
                    <Link href="/experience/hr-assist">
                      View case study
                      <ArrowUpRight />
                    </Link>
                  </PillButton>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-base font-medium text-foreground">
                  BSV-AI — Clinical Research Voice Interview Platform
                </p>
                <ul className="list-[circle] pl-5 space-y-3 text-base leading-relaxed text-muted-foreground marker:text-muted-foreground">
                  <li>
                    Built the real-time voice pipeline for an AI-driven
                    interview agent — wiring ElevenLabs STT/TTS into a Python
                    WebSocket server for low-latency, bidirectional
                    turn-taking with barge-in handling.
                  </li>
                  <li>
                    Implemented voice-activity detection to drive
                    conversational state (listening/thinking/speaking)
                    end-to-end across the stack.
                  </li>
                  <li>
                    Built the study console's document ingestion flow and
                    session analytics dashboard, backed by Azure Blob
                    Storage.
                  </li>
                </ul>

                <div className="flex flex-wrap gap-2 pt-1 pl-4">
                  {["Python", "Node", "ElevenLabs", "Azure", "Next.js"].map(
                    (tech) => (
                      <TechPill key={tech} tech={tech} />
                    ),
                  )}
                </div>
              </div>
            </div>
          </WorkCardDescription>
        </WorkCardBody>
      </WorkCard>

      <div className="space-y-14">
        
        <WorkCard id="team-shiksha">
          <WorkCardBody className="space-y-4">
            <div className="space-y-1">
              <p className="text-[15px] text-muted-foreground">
                December 2025 - March 2026, Remote
              </p>

              <div className="flex items-center justify-between gap-2 flex-wrap">
                <WorkCardTitle className="text-lg font-medium">
                  Contributor{" "}
                  <span>
                    at Team Shiksha (RSVP)
                  </span>
                </WorkCardTitle>

                <div className="flex items-center">
                  <IconTooltip
                    icon={
                      <Globe
                        size={16}
                        className="opacity-60 cursor-pointer"
                      />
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
                      <Github
                        size={16}
                        className="opacity-60 cursor-pointer"
                      />
                    }
                    text="Github"
                    href="#"
                    position="bottom"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-base font-medium text-foreground">
                Pull Requests
              </p>

              <Accordion type="single" collapsible className="w-full space-y-3">
                {RSVP_PULL_REQUESTS.map((pr) => (
                  <AccordionItem
                    key={pr.number}
                    value={`pr-${pr.number}`}
                    className="border-b-0"
                  >
                    <div className="relative pl-5">
                      <GitMerge
                        size={14}
                        className="absolute left-0 top-1/2 -translate-y-1/2 text-[#a371f7]"
                      />

                      <div className="flex items-center gap-1">
                        <div className="flex-1 min-w-0">
                          <AccordionTrigger className="py-0">
                            <span className="flex items-center gap-2 flex-wrap text-base text-muted-foreground font-normal">
                              <span>{pr.title}</span>
                              <span className="font-normal">
                                #{pr.number}
                              </span>
                            </span>
                          </AccordionTrigger>
                        </div>

                        <a
                          href={pr.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open PR #${pr.number} on GitHub`}
                          className="shrink-0 p-2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <ArrowUpRight size={14} />
                        </a>
                      </div>

                      <AccordionContent className="pt-2 pb-2 text-base leading-relaxed text-muted-foreground">
                        {pr.description}
                      </AccordionContent>
                    </div>
                  </AccordionItem>
                ))}
              </Accordion>

              <div className="flex flex-nowrap gap-2 pt-1 pl-4 overflow-x-auto">
                {["Next.js", "TypeScript", "Mysql", "Prisma", "AWS"].map(
                  (tech) => (
                    <TechPill key={tech} tech={tech} />
                  ),
                )}
              </div>
            </div>
          </WorkCardBody>
        </WorkCard>

        <WorkCard id="dodo-payments">
          <WorkCardBody className="space-y-4">
            <div className="space-y-1">
              <p className="text-[15px] text-muted-foreground">
                October 2025 - November 2025, Remote
              </p>

              <div className="flex items-center justify-between gap-2 flex-wrap">
                <WorkCardTitle className="text-lg font-medium">
                  Contributor{" "}
                  <span>
                    at Dodo Payments (billingSDK)
                  </span>
                </WorkCardTitle>

                <div className="flex items-center">
                  <IconTooltip
                    icon={
                      <Globe
                        size={16}
                        className="opacity-60 cursor-pointer"
                      />
                    }
                    text="Visit"
                    href="https://github.com/dodopayments/billingsdk"
                    position="bottom"
                  />

                  <IconTooltip
                    icon={
                      <Github
                        size={16}
                        className="opacity-60 cursor-pointer"
                      />
                    }
                    text="Github"
                    href="https://github.com/dodopayments/billingsdk"
                    position="bottom"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-base font-medium text-foreground">
                Pull Requests
              </p>

              <Accordion type="single" collapsible className="w-full space-y-3">
                {DODO_PULL_REQUESTS.map((pr) => (
                  <AccordionItem
                    key={pr.number}
                    value={`pr-${pr.number}`}
                    className="border-b-0"
                  >
                    <div className="relative pl-5">
                      <GitMerge
                        size={14}
                        className="absolute left-0 top-1/2 -translate-y-1/2 text-[#a371f7]"
                      />

                      <div className="flex items-center gap-1">
                        <div className="flex-1 min-w-0">
                          <AccordionTrigger className="py-0">
                            <span className="flex items-center gap-2 flex-wrap text-base text-muted-foreground font-normal">
                              <span>{pr.title}</span>
                              <span className="font-normal">
                                #{pr.number}
                              </span>
                            </span>
                          </AccordionTrigger>
                        </div>

                        <a
                          href={pr.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open PR #${pr.number} on GitHub`}
                          className="shrink-0 p-2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <ArrowUpRight size={14} />
                        </a>
                      </div>

                      <AccordionContent className="pt-2 pb-2 text-base leading-relaxed text-muted-foreground">
                        {pr.description}
                      </AccordionContent>
                    </div>
                  </AccordionItem>
                ))}
              </Accordion>

              <div className="flex flex-nowrap gap-2 pt-1 pl-4 overflow-x-auto">
                {["React", "TypeScript", "Next.js", "shadcn", "Tailwind CSS"].map((tech) => (
                  <TechPill key={tech} tech={tech} />
                ))}
              </div>
            </div>
          </WorkCardBody>
        </WorkCard>
      </div>
      </div>
    </div>
  );
}
