"use client";

import { motion, AnimatePresence } from "motion/react";
import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Home,
  Briefcase,
  Star,
  Code,
  Sun,
  Moon,
  Monitor,
  Mail,
  ArrowUpRight,
  ListTodo,
} from "lucide-react";
import { createPortal } from "react-dom";
import { ExpandableCardContext } from "@/components/expandable-card-context";
import { ExpandableCardHeader } from "@/components/expandable-card-header";
import { ExpandableCardBody } from "@/components/expandable-card-body";
import { MenuItem } from "@/components/menu-item";

const TRANSITION_DURATION = 400;

type Item = {
  name: string;
  icon?: React.ElementType;
  isCentered?: boolean;
  isActive?: boolean;
  onSelect: () => void;
};

type Section = {
  label: string;
  isGrid?: boolean;
  items: Item[];
};

type ExpandableLayoutProps = {
  closedSize?: { width: number; height: number };
  openSize?: { width: number; height: number };
  className?: string;
};

export function ExpandableLayout({
  closedSize = { width: 420, height: 72 },
  openSize = { width: 420, height: 480 },
  className = "",
}: ExpandableLayoutProps) {
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [selectedItem, setSelectedItem] = useState(0);
  const [isMac, setIsMac] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark" | "system">("dark");
  const transitionTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [viewportWidth, setViewportWidth] = useState<number | null>(null);

  useEffect(() => {
    setViewportWidth(window.innerWidth);

    const handleResize = () => {
      setViewportWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const mobileWidth =
    viewportWidth && viewportWidth < openSize.width
      ? viewportWidth - 32 // keep padding from screen edges
      : openSize.width;

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad|iPod/.test(navigator.platform));
  }, []);

  const goTo = (href: string) => {
    setIsOpen(false);
    router.push(href);
  };

  // Tasks lives in its own app/origin now, so it's a real navigation
  // (same tab, full page load) rather than a client-side route push.
  const goToExternal = (href: string) => {
    setIsOpen(false);
    window.location.href = href;
  };

  const sections: Section[] = useMemo(
    () => [
      {
        label: "Sections",
        items: [
          { name: "Welcome", icon: Home, onSelect: () => goTo("/") },
          {
            name: "Experience",
            icon: Briefcase,
            onSelect: () => goTo("/experience"),
          },
          {
            name: "Open source",
            icon: Star,
            onSelect: () => goTo("/experience#team-shiksha"),
          },
          { name: "Craft", icon: Code, onSelect: () => goTo("/craft") },
          {
            name: "Tasks",
            icon: ListTodo,
            onSelect: () =>
              goToExternal(process.env.NEXT_PUBLIC_TASKS_URL ?? "https://task.partharora.in"),
          },
        ],
      },
      {
        label: "Language",
        items: [{ name: "English", onSelect: () => {} }],
      },
      {
        label: "Theme",
        isGrid: true,
        items: [
          {
            name: "Clear",
            icon: Sun,
            isCentered: true,
            isActive: theme === "light",
            onSelect: () => setTheme("light"),
          },
          {
            name: "Dark",
            icon: Moon,
            isCentered: true,
            isActive: theme === "dark",
            onSelect: () => setTheme("dark"),
          },
          {
            name: "System",
            icon: Monitor,
            isCentered: true,
            isActive: theme === "system",
            onSelect: () => setTheme("system"),
          },
        ],
      },
    ],
    [theme],
  );

  const items = useMemo(() => sections.flatMap((s) => s.items), [sections]);

  // Global Cmd/Ctrl+K toggle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) return;
      e.preventDefault();
      setIsOpen((prev) => !prev);

      setIsTransitioning(true);
      if (transitionTimeout.current) clearTimeout(transitionTimeout.current);
      transitionTimeout.current = setTimeout(
        () => setIsTransitioning(false),
        TRANSITION_DURATION,
      );
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Keyboard navigation + click-outside, only while open
  const selectedItemRef = useRef(selectedItem);
  useEffect(() => {
    selectedItemRef.current = selectedItem;
  }, [selectedItem]);

  useEffect(() => {
    if (!isOpen) return;

    setSelectedItem(window.innerWidth < 480 ? -1 : 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowUp":
        case "k": {
          e.preventDefault();
          setSelectedItem((prev) => {
            const next = prev - 1;
            return next < 0 ? items.length - 1 : next;
          });
          break;
        }
        case "ArrowDown":
        case "j": {
          e.preventDefault();
          setSelectedItem((prev) => {
            const next = prev + 1;
            return next > items.length - 1 ? 0 : next;
          });
          break;
        }
        case "Enter": {
          e.preventDefault();
          items[selectedItemRef.current]?.onSelect();
          break;
        }
        case "Escape": {
          e.preventDefault();
          setIsOpen(false);
          break;
        }
      }
    };

    const handleClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("#menu")) {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("click", handleClick);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("click", handleClick);
    };
  }, [isOpen, items]);

  const overlay =
    typeof window !== "undefined"
      ? createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                key="overlay"
                initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
                animate={{ opacity: 1, backdropFilter: "blur(12px)" }}
                exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
                transition={{ duration: 0.6 }}
                className="fixed inset-0 z-40 bg-black/20 pointer-events-none"
              />
            )}
          </AnimatePresence>,
          document.body,
        )
      : null;

  let flatIndex = 0;

  return (
    <ExpandableCardContext.Provider value={{ isOpen }}>
      <motion.div
        id="menu"
        layout
        onMouseEnter={() => !isTransitioning && setIsOpen(true)}
        onMouseLeave={() => !isTransitioning && setIsOpen(false)}
        initial={{ ...closedSize, borderRadius: 28 }}
        animate={
          isOpen
            ? { width: mobileWidth, height: openSize.height, borderRadius: 28 }
            : { ...closedSize, borderRadius: 28 }
        }
        transition={{
          duration: 0.6,
          ease: [0.22, 1, 0.36, 1],
        }}
        className={`overflow-hidden select-none border-0 flex flex-col ${className}`}
      >
        {overlay}

        <ExpandableCardHeader
          className="h-16 px-4 shrink-0 cursor-pointer"
          onTouchEnd={(e: React.TouchEvent) => {
            e.preventDefault();
            if (!isTransitioning) setIsOpen((prev) => !prev);
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-color-ceramic-purple-300 to-ceramic-purple-500 shrink-0" />

            <div className="flex flex-col leading-tight min-w-0">
              <span className="text-white text-sm font-semibold truncate">
                Parth Arora
              </span>
              {isOpen ? (
                <span className="flex items-center gap-1 text-white/60 text-xs truncate">
                  <Mail size={11} className="shrink-0" />
                  partharora3068@gmail.com
                </span>
              ) : (
                <span className="text-white/60 text-xs truncate">
                  Noida, Uttar Pradesh
                </span>
              )}
            </div>
          </div>

          <kbd className="shrink-0 flex items-center gap-0.5 text-xs font-medium text-white/60 bg-white/10 rounded-md px-2 py-1 font-sans">
            <span className={isMac ? "text-sm leading-none" : ""}>
              {isMac ? "⌘" : "Ctrl"}
            </span>
            K
          </kbd>
        </ExpandableCardHeader>

        <ExpandableCardBody className="flex-1 flex flex-col gap-1.5 px-1.5 pb-1.5 overflow-y-auto">
          {sections.map((section) => (
            <div key={section.label} className="flex flex-col gap-1.5">
              <hr className="-mx-1.5 border-white/10" />
              <span className="pt-1 pl-2 text-xs text-white/50">
                {section.label}
              </span>

              <div
                className={
                  section.isGrid ? "grid grid-cols-3 gap-1.5" : "contents"
                }
              >
                {section.items.map((item) => {
                  const index = flatIndex++;
                  const Icon = item.icon;

                  return (
                    <MenuItem
                      key={item.name}
                      icon={Icon ? <Icon size={16} className="opacity-80" /> : undefined}
                      isCentered={item.isCentered}
                      isActive={item.isActive}
                      isSelected={selectedItem === index}
                      onSelect={item.onSelect}
                      onMouseEnter={() => setSelectedItem(index)}
                    >
                      {item.name}
                      {section.label === "Language" && (
                        <ArrowUpRight
                          size={13}
                          className="ml-auto opacity-70"
                        />
                      )}
                    </MenuItem>
                  );
                })}
              </div>
            </div>
          ))}
        </ExpandableCardBody>
      </motion.div>
    </ExpandableCardContext.Provider>
  );
}
