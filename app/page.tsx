import {
  AnimatedCard,
  AnimatedCardBody,
  AnimatedCardDate,
  AnimatedCardDescription,
  AnimatedCardHeader,
} from "@/components/animated-card";
import { Navbar } from "@/components/navbar";
import { Quote } from "@/components/qoute";

import { IconTooltip } from "@/components/icon-tooltip";

import { Globe, Github, Twitter } from "lucide-react";
export default function HomePage() {
  const icon = (
    <svg
      aria-label="Arrow Top Right Icon"
      fill="none"
      height="24"
      role="graphics-symbol"
      viewBox="0 0 24 24"
      width="24"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="mr-0.5 size-4.5 text-gray-1000 transition-colors duration-200 ease-out group-hover:text-gray-1200 scale-x-[-1]"
    >
      <path
        d="M9.70711 4.70711C10.0976 4.31658 10.0976 3.68342 9.70711 3.29289C9.31658 2.90237 8.68342 2.90237 8.29289 3.29289L3.29289 8.29289C2.90237 8.68342 2.90237 9.31658 3.29289 9.70711L8.29289 14.7071C8.68342 15.0976 9.31658 15.0976 9.70711 14.7071C10.0976 14.3166 10.0976 13.6834 9.70711 13.2929L6.41421 10H10.4C12.0967 10 13.309 10.0008 14.2594 10.0784C15.198 10.1551 15.7927 10.3018 16.27 10.545C17.2108 11.0243 17.9757 11.7892 18.455 12.73C18.6982 13.2073 18.8449 13.802 18.9216 14.7406C18.9992 15.691 19 16.9033 19 18.6V20C19 20.5523 19.4477 21 20 21C20.5523 21 21 20.5523 21 20V18.5556C21 16.913 21 15.6191 20.9149 14.5778C20.8281 13.5154 20.6478 12.6283 20.237 11.8221C19.5659 10.5049 18.4951 9.43407 17.1779 8.76295C16.3717 8.35217 15.4846 8.17186 14.4222 8.08507C13.3809 7.99999 12.087 7.99999 10.4444 8L6.41421 8L9.70711 4.70711Z"
        fill="currentColor"
      ></path>
    </svg>
  );

  return (
    <div>
      <div className="w-full mx-auto py-10 ">
        <Navbar />
        {/* Intro */}
        <div className="space-y-2 pt-16 px-4">
          <h1 className="text-lg lg:text-xl">
            {" "}
            Parth Arora -{" "}
            <span className="text-foreground/80">Frontend Developer</span>{" "}
          </h1>
          <p className="text-base lg:text-lg text-foreground/80">
            I think in{" "}
            <span className="text-foreground/80 font-medium">
              design systems
            </span>
            , write in{" "}
            <span className="text-foreground/80 font-medium">typeScript</span>,
            and obsess over the interactions that make software feel alive.
          </p>

          {/*<div className="flex items-center">
            <IconTooltip
              icon={<Twitter size={16} className="opacity-60 cursor-pointer" />}
              text="Twitter"
              href="#"
              position="bottom"
            />

            <IconTooltip
              icon={<Github size={16} className="opacity-60 cursor-pointer" />}
              text="Github"
              href="#"
              position="bottom"
            />
          </div>*/}
        </div>

        {/* Projects */}
        <div className="mt-8">
          <h1 className="text-base lg:text-lg font-medium mb-2 px-4">
            Projects
          </h1>

          <AnimatedCard href="https://usefork.dev" target height={90}>
            <AnimatedCardBody>
              <AnimatedCardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between w-full gap-1">
                  <span className="text-foreground/70  text-[15px] lg:text-[17px]">
                    <span className="text-foreground">UseFork – </span>
                    Design-led components
                  </span>

                  <span className="hidden md:block text-[15px] text-muted-foreground whitespace-nowrap">
                    12 Jan 2026
                  </span>
                </div>
              </AnimatedCardHeader>

              <AnimatedCardDescription className="hidden md:block">
                A collection of beautifully crafted and interactive components
                for modern web applications.
              </AnimatedCardDescription>
            </AnimatedCardBody>

            <AnimatedCardDate />
          </AnimatedCard>
        </div>

        {/* Work */}
        <div className="mt-8 space-y-1">
          <h1 className="text-base lg:text-lg font-medium px-4 mb-2 ">Work</h1>

          <AnimatedCard href="/work" height={240}>
            <AnimatedCardBody>
              <AnimatedCardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between w-full gap-1">
                  <span className="text-foreground/70 text-[15px] lg:text-[17px]">
                    <span className="text-foreground">
                      ThoughtSol Infotech –{" "}
                    </span>
                    Frontend Developer
                  </span>

                  <span className=" hidden md:block text-muted-foreground text-[15px] whitespace-nowrap">
                    Currently
                  </span>
                </div>
              </AnimatedCardHeader>
              <AnimatedCardDescription className="hidden md:block">
                <ul className="list-disc pl-5 space-y-2 mt-3">
                  <li>
                    Architected and developed the frontend for an AI-powered
                    avatar chatbot platform, enabling real-time interaction
                    between users and AI avatars.
                  </li>

                  <li>
                    Implemented WebRTC-based live streaming to support
                    low-latency avatar video communication and seamless
                    real-time responses.
                  </li>

                  <li>
                    Designed and built a modern chat interface for interacting
                    with AI avatars, focusing on smooth message rendering,
                    usability, and responsiveness.
                  </li>
                </ul>
              </AnimatedCardDescription>
            </AnimatedCardBody>
          </AnimatedCard>

          <AnimatedCard href="/work" height={200}>
            <AnimatedCardBody>
              <AnimatedCardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between w-full gap-1">
                  <span className="text-foreground/70 text-[15px] lg:text-[17px]">
                    <span className="text-foreground ">Team Shiksha – </span>
                    Contributer (RSVP)
                  </span>

                  <span className=" hidden md:block text-muted-foreground text-[15px] whitespace-nowrap">
                    Currently
                  </span>
                </div>
              </AnimatedCardHeader>

              <AnimatedCardDescription className="hidden md:block">
                <ul className="list-disc pl-4 space-y-2 mt-3">
                  <li>
                    Revamped the{" "}
                    <span className="font-medium">Create Event</span> and{" "}
                    <span className="font-medium">Edit Event</span> pages.
                  </li>
                  <li>
                    Took the feature from{" "}
                    <span className="font-medium">design to development</span>,
                    improving the UI structure and user experience.
                  </li>
                  <li>
                    Currently working on SEO optimization for the RSVP website
                  </li>
                </ul>
              </AnimatedCardDescription>
            </AnimatedCardBody>
          </AnimatedCard>
        </div>

        {/* Articles */}
        <div className="mt-8 mb-4 ">
          <h1 className="text-base lg:text-lg font-medium px-4 mb-2">
            Articles
          </h1>

          <AnimatedCard href="/promises" height={80}>
            <AnimatedCardBody>
              <AnimatedCardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between w-full gap-1">
                  <span className="text-foreground text-[15px] lg:text-[17px]">
                    Promise Chaining in Javascript
                  </span>

                  <span className=" hidden md:block text-muted-foreground text-[15px] whitespace-nowrap">
                    4 March 2026
                  </span>
                </div>
              </AnimatedCardHeader>

              <AnimatedCardDescription>
                Understanding how promises work and how chaining simplifies
                async flows.
              </AnimatedCardDescription>
            </AnimatedCardBody>
          </AnimatedCard>
        </div>
        <Quote />
      </div>
    </div>
  );
}
