/** A highlighter stroke behind a phrase (pass the colour, e.g. bg-yellow-200 dark:bg-yellow-400/35). */
export function Mark({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <span className="relative inline-block px-1 whitespace-nowrap">
      <span
        aria-hidden
        className={`absolute inset-x-0 top-[38%] bottom-[2%] -rotate-[0.6deg] ${className}`}
        style={{ clipPath: "polygon(1% 12%, 99% 0, 100% 88%, 0 100%)" }}
      />
      <span className="relative text-foreground">{children}</span>
    </span>
  );
}
