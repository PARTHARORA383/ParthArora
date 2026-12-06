import Image from "next/image";

type CaseStudyStepProps = {
  index: number;
  title: string;
  description: string;
  src: string;
  alt: string;
};

export function CaseStudyStep({
  index,
  title,
  description,
  src,
  alt,
}: CaseStudyStepProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-medium text-foreground/70 shrink-0 mt-0.5">
          {index}
        </span>
        <div className="space-y-1">
          <p className="text-base font-medium text-foreground">{title}</p>
          <p className="text-muted-foreground text-sm lg:text-base">
            {description}
          </p>
        </div>
      </div>

      <div className="relative w-full aspect-video overflow-hidden rounded-2xl border bg-muted">
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover object-top"
          sizes="(min-width: 1024px) 45rem, 100vw"
        />
      </div>
    </div>
  );
}
