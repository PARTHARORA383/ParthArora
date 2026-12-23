"use client";

import {
  AnimatedCard,
  AnimatedCardBody,
  AnimatedCardDate,
  AnimatedCardDescription,
  AnimatedCardHeader,
} from "@/components/animated-card";
import { Navbar } from "@/components/navbar";
import { Quote } from "@/components/qoute";
import { VideoPlayer } from "@/components/video-player";

import { ArrowUpRight, Github, Mail, Twitter } from "lucide-react";
import { PillButton } from "ui/components/pill-button";
import { motion } from "motion/react";
import { useState } from "react";

const CRAFT_PAGE_SIZE = 4;

const craftVideos = [
  {
    title: "Interactive Carousal",
    src: "/videos/craft1.mp4",
    href: "https://usefork.dev/docs/carousal01",
  },
  {
    title: "Hold To Delete",
    src: "/videos/craft2.mp4",
    href: "https://usefork.dev/docs/cool-buttons",
  },
  {
    title: "Parallax Images",
    src: "/videos/craft3.mp4",
    href: "https://usefork.dev/docs/parallax-images",
  },
  {
    title: "Side Navigation",
    src: "/videos/craft4.mp4",
    href: "https://usefork.dev/docs/side-navigation",
  },
  {
    title: "Stopwatch",
    src: "/videos/craft6.mp4",
    href: "https://usefork.dev/docs/stopwatch",
  },
  {
    title: "Hover Marquee ",
    src: "/videos/craft7.mp4",
    href: "https://usefork.dev/docs/text-hover-marquee",
  },
  {
    title: "Save Toggle",
    src: "/videos/craft8.mp4",
    href: "https://usefork.dev/docs/save-toggle",
  },
  {
    title: "Flip Card",
    src: "/videos/craft9.mp4",
    href: "https://usefork.dev/docs/flip-card-hover",
  },
];

const contacts = [
  {
    label: "partharora3068@gmail.com",
    type: "mailto",
    href: "mailto:partharora.dev@gmail.com",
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

        {/* Intro */}
        <div id="home" className="space-y-4 px-4 pt-6 pb-14 scroll-mt-20 md:pt-12">
          <h1 className="text-4xl leading-[1.08] font-medium tracking-[-0.03em] md:text-6xl">
            <span className="block">Parth Arora</span>
            <span className="block pl-[14%] text-[var(--accent-line)]">Frontend Developer</span>
          </h1>
          <p className="max-w-xl pt-4 text-base leading-relaxed text-foreground/80 lg:text-lg">
            I think in{" "}
            <span className="text-foreground/80 font-medium">
              design systems
            </span>
            , write in{" "}
            <span className="text-foreground/80 font-medium">typeScript</span>,
            and obsess over the interactions that make software feel alive.
          </p>
        </div>

        {/* Projects */}
        {/* <div className="mt-8">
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

        {/* Work */}
        <div id="work" className="space-y-3 border-t border-foreground/15 px-4 py-10 scroll-mt-20">
          <span className="block text-sm text-foreground/60 tabular-nums">01</span>
          <h2 className="text-2xl font-medium tracking-[-0.02em] md:text-3xl">Experience</h2>

          <p className="max-w-xl text-[15px] leading-relaxed text-foreground/80 lg:text-base">
            Founding Engineer building AI-powered products — from HR
            assistants to real-time voice platforms.
          </p>

          <PillButton asChild variant="secondary" className="mt-3">
            <a href="/experience">
              View full experience
              <ArrowUpRight />
            </a>
          </PillButton>
        </div>

        {/* Open Source Contributions */}
        <div id="open-source" className="space-y-3 border-t border-foreground/15 px-4 py-10 scroll-mt-20">
          <span className="block text-sm text-foreground/60 tabular-nums">02</span>
          <h2 className="text-2xl font-medium tracking-[-0.02em] md:text-3xl">Open Source Contributions</h2>

          <p className="max-w-xl text-[15px] leading-relaxed text-foreground/80 lg:text-base">
            Contributing to Team Shiksha's RSVP platform — from feature
            builds to SEO.
          </p>

          <PillButton asChild variant="secondary" className="mt-3">
            <a href="/experience">
              View full experience
              <ArrowUpRight />
            </a>
          </PillButton>
        </div>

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
        <div id="contact" className="space-y-3 border-t border-foreground/15 px-4 pt-10 pb-4 scroll-mt-20">
          <span className="block text-sm text-foreground/60 tabular-nums">03</span>
          <h2 className="text-2xl font-medium tracking-[-0.02em] md:text-3xl">Contact</h2>

          <p className="max-w-xl text-[15px] leading-relaxed text-foreground/80 lg:text-base">
            Good ideas deserve good conversations — feel free to reach out.
          </p>

          {/* One blue pill for the main action, quiet pills for the rest. */}
          <div className="flex flex-wrap items-center gap-2 pt-3 pb-6">
            <PillButton asChild className="[--primary:#ffffff] [--primary-foreground:var(--page-blue)] border-white bg-none shadow-none">
              <a href="mailto:partharora.dev@gmail.com">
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

        <Quote />
      </div>
    </div>
  );
}
