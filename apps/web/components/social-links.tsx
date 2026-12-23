"use client";

import Image from "next/image";
import { useEffect } from "react";
import { AvatarGroup, AvatarGroupTooltip } from "@animate-ui/react/primitives/avatar-group";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { SiX } from "react-icons/si";
import { GitHubGraph } from "@/components/github-graph";

/** Set this to show the LinkedIn icon. */
const LINKEDIN_URL = "";

const SOCIALS = [
  { label: "X", href: "https://x.com/partharora9128", icon: SiX, image: "/link-preview/x", caption: "x.com/partharora9128" },
  { label: "LinkedIn", href: LINKEDIN_URL, icon: FaLinkedin, image: "", caption: "linkedin.com" },
  { label: "Email", href: "mailto:partharora.dev@gmail.com", icon: MdEmail, image: "/link-preview/email", caption: "partharora.dev@gmail.com" },
  { label: "GitHub", href: "https://github.com/PARTHARORA383", icon: FaGithub, image: "", caption: "github.com/PARTHARORA383" },
].filter((s) => s.href);

const CARD_CLASS =
  "z-50 w-72 overflow-hidden rounded-xl border border-foreground/10 bg-card p-1.5 shadow-[0_12px_32px_rgb(0_0_0/0.14)]";

/**
 * The social icons as Taskboard's avatar group (animate-ui): hovering one lifts it and shows its preview
 * card above it, and moving along the row slides that one card from icon to icon instead of opening a
 * new one each time.
 */
export function SocialLinks() {
  // Warm the preview images so the first card shows at once.
  useEffect(() => {
    for (const s of SOCIALS) {
      if (s.image) new window.Image().src = s.image;
    }
  }, []);

  return (
    <AvatarGroup className="gap-6" translate="-15%" side="top" sideOffset={14} aria-label="Find me on">
      {SOCIALS.map(({ label, href, icon: Icon, image, caption }) => (
        <a
          key={label}
          href={href}
          aria-label={label}
          {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="flex text-foreground"
        >
          <Icon className="size-7" />
          <AvatarGroupTooltip className={CARD_CLASS}>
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
