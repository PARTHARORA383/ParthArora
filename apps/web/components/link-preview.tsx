"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * A link that shows its share image (OG), or any preview content, in a tooltip above it on hover or keyboard focus: the
 * 1200 × 630 image in a rounded frame, with the destination under it. The image stays mounted (hidden)
 * so it is already loaded the first time the tooltip opens.
 */
export function LinkPreview({
  href,
  image,
  preview,
  caption,
  label,
  align = "center",
  className,
  children,
}: {
  href: string;
  /** The preview image, 1200 × 630. */
  image?: string;
  /** Or any content to show instead of an image (e.g. a live card). */
  preview?: React.ReactNode;
  /** Shown under the image, e.g. the domain. */
  caption: string;
  /** Accessible name when the link is only an icon. */
  label?: string;
  /** "start" lines the tooltip up with the link's left edge, for wide previews. */
  align?: "center" | "start";
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const external = href.startsWith("http");

  return (
    <span className="relative inline-flex" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <a
        href={href}
        aria-label={label}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className={className}
      >
        {children}
      </a>

      <motion.span
        aria-hidden
        initial={false}
        animate={open ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: reduce ? 0 : 6, scale: reduce ? 1 : 0.96 }}
        transition={{ type: "spring", duration: 0.3, bounce: 0.15 }}
        className={cn(
          "pointer-events-none absolute bottom-full z-50 mb-3",
          align === "center" ? "left-1/2 origin-bottom" : "left-0 origin-bottom-left",
          preview ? "w-max" : "w-72",
          open ? "visible" : "invisible",
        )}
        style={{ x: align === "center" ? "-50%" : 0 }}
      >
        <span className="block overflow-hidden rounded-xl border border-foreground/10 bg-card p-1.5 shadow-[0_12px_32px_rgb(0_0_0/0.14)]">
          {preview ?? (image && <Image src={image} alt="" width={1200} height={630} sizes="288px" className="aspect-[1200/630] w-full rounded-lg object-cover" />)}
          <span className="block truncate px-1.5 pt-1.5 pb-0.5 font-mono text-[11px] text-muted-foreground">{caption}</span>
        </span>
      </motion.span>
    </span>
  );
}
