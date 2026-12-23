"use client";

import Image from "next/image";
import { useEffect } from "react";
import { AvatarGroup, AvatarGroupTooltip } from "@animate-ui/react/primitives/avatar-group";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { SiX } from "react-icons/si";
import { GitHubGraph, preloadContributions } from "@/components/github-graph";

const LINKEDIN_URL = "https://www.linkedin.com/in/parth-arora-bbb747235/";

const SOCIALS = [
  { label: "X", href: "https://x.com/partharora9128", icon: SiX, image: "/link-preview/x", caption: "x.com/partharora9128" },
  { label: "LinkedIn", href: LINKEDIN_URL, icon: FaLinkedin, image: "/link-preview/linkedin", caption: LINKEDIN_URL.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "") },
  { label: "Email", href: "mailto:partharora3068@gmail.com", icon: MdEmail, image: "/link-preview/email", caption: "partharora3068@gmail.com" },
  { label: "GitHub", href: "https://github.com/PARTHARORA383", icon: FaGithub, image: "", caption: "github.com/PARTHARORA383" },
].filter((s) => s.href);

/*
 * The card fades in and out at full size. The library's default grows it from 70% with a spring, which
 * on a card this big reads as a size jump (and it is positioned while still small, so it shifts too).
 * It opens from CARD_START (full size), and on close the shrink back to 70% waits until the fade is done,
 * so it is never seen. Sliding between icons keeps the library's spring.
 */
const FADE = { duration: 0.16, ease: [0.22, 1, 0.36, 1] } as const;
const CARD_START = { opacity: 0, scale: 1 } as const;
const CARD_TRANSITION = {
  type: "spring",
  stiffness: 400,
  damping: 29,
  opacity: FADE,
  scale: { delay: 0.2, duration: 0 },
} as const;

const CARD_CLASS =
  "z-50 w-72 overflow-hidden rounded-xl border border-foreground/10 bg-card p-1.5 shadow-[0_12px_32px_rgb(0_0_0/0.14)]";

/**
 * The social icons as Taskboard's avatar group (animate-ui): hovering one shows its preview
 * card above it, and moving along the row slides that one card from icon to icon instead of opening a
 * new one each time.
 */
export function SocialLinks() {
  // Warm the preview images so the first card shows at once.
  useEffect(() => {
    for (const s of SOCIALS) {
      if (s.image) new window.Image().src = s.image;
    }
    void preloadContributions("partharora383");
  }, []);

  return (
    <AvatarGroup className="-ml-2" translate={0} closeDelay={120} tooltipTransition={CARD_TRANSITION} side="top" sideOffset={8} aria-label="Find me on">
      {SOCIALS.map(({ label, href, icon: Icon, image, caption }) => (
        <a
          key={label}
          href={href}
          aria-label={label}
          {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="flex p-2 text-foreground"
        >
          <Icon className="size-6" />
          <AvatarGroupTooltip className={CARD_CLASS} initial={CARD_START}>
            {label === "GitHub" ? (
              <GitHubGraph username="partharora383" />
            ) : image ? (
              <Image src={image} alt="" width={1200} height={630} unoptimized className="aspect-[1200/630] w-full rounded-lg object-cover" />
            ) : null}
            <span className="block truncate px-1.5 pt-1.5 pb-0.5 font-mono text-[11px] text-muted-foreground">{caption}</span>
          </AvatarGroupTooltip>
        </a>
      ))}
    </AvatarGroup>
  );
}
