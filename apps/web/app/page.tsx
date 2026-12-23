"use client";

import {
  AnimatedCard,
  AnimatedCardBody,
  AnimatedCardDate,
  AnimatedCardDescription,
  AnimatedCardHeader,
} from "@/components/animated-card";
import { Intro } from "@/components/intro";
import { HomeExperience } from "@/components/home-experience";
import { HomeProjects } from "@/components/home-projects";
import { Navbar } from "@/components/navbar";
import { Quote } from "@/components/qoute";
import { VideoPlayer } from "@/components/video-player";

import { Github, Mail, Twitter } from "lucide-react";
import { PillButton } from "ui/components/pill-button";
import { motion } from "motion/react";
import { useState } from "react";

const CRAFT_PAGE_SIZE = 4;

const craftVideos = [
  {
    title: "Interactive Carousal",
    src: "/videos/craft1.mp4",
    href: "https://ui.partharora.in/docs/carousal01",
  },
  {
    title: "Hold To Delete",
    src: "/videos/craft2.mp4",
    href: "https://ui.partharora.in/docs/cool-buttons",
  },
  {
    title: "Parallax Images",
    src: "/videos/craft3.mp4",
    href: "https://ui.partharora.in/docs/parallax-images",
  },
  {
    title: "Side Navigation",
    src: "/videos/craft4.mp4",
    href: "https://ui.partharora.in/docs/side-navigation",
  },
  {
    title: "Stopwatch",
    src: "/videos/craft6.mp4",
    href: "https://ui.partharora.in/docs/stopwatch",
  },
  {
    title: "Hover Marquee ",
    src: "/videos/craft7.mp4",
    href: "https://ui.partharora.in/docs/text-hover-marquee",
  },
  {
    title: "Save Toggle",
    src: "/videos/craft8.mp4",
    href: "https://ui.partharora.in/docs/save-toggle",
  },
  {
    title: "Flip Card",
    src: "/videos/craft9.mp4",
    href: "https://ui.partharora.in/docs/flip-card-hover",
  },
];

const contacts = [
  {
    label: "partharora3068@gmail.com",
    type: "mailto",
    href: "mailto:partharora3068@gmail.com",
  },
  {
    label: "@partharora9128",
    type: "x.com",
    href: "https://x.com/partharora9128",
  },
  {
    label: "Partharora383",
    type: "Github",
    href: "https://github.com/PARTHARORA383",
  },
];

export default function HomePage() {
  const [visibleCraftCount, setVisibleCraftCount] = useState(CRAFT_PAGE_SIZE);
  const visibleCraftVideos = craftVideos.slice(0, visibleCraftCount);
  const hasMoreCraftVideos = visibleCraftCount < craftVideos.length;

  return (
    <div>
      <div className="w-full mx-auto pb-10">

        <Intro />

        {/* Projects */}
        {/* <div className="mt-8">
          <h1 className="text-base lg:text-lg font-medium mb-2 px-4">
            Projects
          </h1>

          <AnimatedCard href="https://ui.partharora.in" target height={90}>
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
        </div> */}

        {/* Craft */}
        {/* <div id="craft" className="mt-8 space-y-1 scroll-mt-20">
          <h1 className="text-base lg:text-lg font-medium px-4 mb-2">
            Craft
          </h1>

          <div className="grid grid-cols-2 gap-6 px-4">
            {visibleCraftVideos.map((video, index) => (
              <VideoPlayer
                key={index}
                src={video.src}
                title={video.title}
                href={video.href}
              />
            ))}
          </div>

          {hasMoreCraftVideos && (
            <div className="px-4 pt-2">
              <button
                onClick={() =>
                  setVisibleCraftCount((count) => count + CRAFT_PAGE_SIZE)
                }
                className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                See more
              </button>
            </div>
          )}
        </div> */}

        <HomeExperience />

        <HomeProjects />

        {/* Articles */}
        {/* <div className="mt-8 mb-4 ">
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
        </div> */}

        {/* Contact */}
        <div id="contact" className="px-4 pt-[140px] pb-10 scroll-mt-20">
          <h2 className="flex items-center gap-2.5 text-lg font-medium">
            <Mail className="size-5" strokeWidth={1.75} />
            Contact
          </h2>

          <p className="mt-10 max-w-xl text-[15px] leading-relaxed text-foreground/80 lg:text-base">
            Good ideas deserve good conversations — feel free to reach out.
          </p>

          {/* One blue pill for the main action, quiet pills for the rest. */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <PillButton asChild>
              <a href="mailto:partharora3068@gmail.com">
                <Mail />
                Email me
              </a>
            </PillButton>
            <PillButton asChild variant="secondary">
              <a href="https://x.com/partharora9128" target="_blank" rel="noopener noreferrer">
                <Twitter />
                X
              </a>
            </PillButton>
            <PillButton asChild variant="secondary">
              <a href="https://github.com/PARTHARORA383" target="_blank" rel="noopener noreferrer">
                <Github />
                GitHub
              </a>
            </PillButton>
          </div>

          {/* <div className="space-y-6">
            {contacts.map((item, i) => (
              <motion.a
                initial={{ filter: "blur(2px)" }}
                animate={{ filter: "blur(0px)" }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                key={i}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4"
              >
                <span className="text-[16px]">{item.label}</span>
                <span className="text-muted-foreground text-sm">
                  {item.type}
                </span>
                <ArrowUpRight className="w-4 h-4 text-foreground/40 group-hover:text-foreground transition" />
              </motion.a>
            ))}
          </div> */}
        </div>

        {/* 40px below Contact + the quote's own 40px top + 60px here = the 140px gap between sections. */}
        <div className="mt-[60px]">
          <Quote />
        </div>
      </div>
    </div>
  );
}
