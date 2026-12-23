import { Cloud } from "lucide-react";
import {
  SiNextdotjs,
  SiTailwindcss,
  SiTypescript,
  SiReact,
  SiVercel,
  SiMysql,
  SiPrisma,
  SiAmazonwebservices,
  SiPython,
  SiFastapi,
  SiNodedotjs,
  SiElevenlabs,
  SiShadcnui,
  SiCloudflare,
  SiPostgresql,
} from "react-icons/si";

export const TECH_ICONS: Record<
  string,
  { icon: React.ElementType; color: string }
> = {
  "Next.js": { icon: SiNextdotjs, color: "#FFFFFF" },
  "Tailwind CSS": { icon: SiTailwindcss, color: "#38BDF8" },
  TypeScript: { icon: SiTypescript, color: "#3178C6" },
  React: { icon: SiReact, color: "#61DAFB" },
  Vercel: { icon: SiVercel, color: "#FFFFFF" },
  Azure: { icon: Cloud, color: "#0078D4" },
  Mysql: { icon: SiMysql, color: "#4479A1" },
  Prisma: { icon: SiPrisma, color: "#5A67D8" },
  AWS: { icon: SiAmazonwebservices, color: "#FF9900" },
  Python: { icon: SiPython, color: "#3776AB" },
  FastAPI: { icon: SiFastapi, color: "#009688" },
  Node: { icon: SiNodedotjs, color: "#5FA04E" },
  ElevenLabs: { icon: SiElevenlabs, color: "#FFFFFF" },
  shadcn: { icon: SiShadcnui, color: "#FFFFFF" },
  Cloudflare: { icon: SiCloudflare, color: "#F38020" },
  Postgres: { icon: SiPostgresql, color: "#4169E1" },
};

export function TechPill({ tech }: { tech: string }) {
  const entry = TECH_ICONS[tech];
  const Icon = entry?.icon;
  return (
    <span className="inline-flex items-center gap-2 text-sm border rounded-lg pl-1.5 pr-3 py-1 bg-muted">
      {Icon && (
        <span
          className="flex items-center justify-center w-5 h-5 rounded-md"
          style={{ backgroundColor: entry.color === "#FFFFFF" ? "color-mix(in srgb, currentColor 10%, transparent)" : `${entry.color}1A` }}
        >
          <Icon size={13} color={entry.color === "#FFFFFF" ? "currentColor" : entry.color} />
        </span>
      )}
      {tech}
    </span>
  );
}
