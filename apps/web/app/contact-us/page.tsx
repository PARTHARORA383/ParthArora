"use client";

import { NavigationBack } from "@/components/navigation-back-button";
import { Header } from "@/components/header";
import { Copy, ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
export default function ContactPage() {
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

  return (
    <div className="px-4 py-10 space-y-14">
      <NavigationBack />
      <Header heading="Contact" count={contacts.length} />

      <div className="max-w-3xl">
        <p className="text-foreground/70 mb-10">
          Good ideas deserve good conversations — feel free to reach out.
        </p>

        <div className="space-y-6">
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
              {/* Copy icon */}
              {/*<Copy className="w-4 h-4 text-foreground/40 group-hover:text-foreground/70 transition" />*/}

              {/* Label */}
              <span className="text-[16px]">{item.label}</span>

              {/* Line */}
              {/*<div className="flex-1 border-b border-foreground/10 group-hover:border-foreground/30 transition" />*/}

              {/* Platform */}
              <span className="text-muted-foreground text-sm">{item.type}</span>

              {/* External icon */}
              <ArrowUpRight className="w-4 h-4 text-foreground/40 group-hover:text-foreground transition" />
            </motion.a>
          ))}
        </div>
      </div>
    </div>
  );
}
