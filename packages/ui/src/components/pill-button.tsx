import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "../lib/utils"

// Like the shadcn Button: a cva base + variants, with `className` merged last through
// `cn` (tailwind-merge), so any class you pass overrides the matching default, e.g.
// `h-10`, `px-6`, `bg-red-600`, or `[--primary:oklch(...)]` to recolour a default pill.
const pillButtonVariants = cva(
  // Shared pill shape. Plus what any button needs: disabled handling and icon sizing.
  "inline-flex h-8 shrink-0 items-center gap-1 rounded-full border px-3 text-[13px] transition-colors focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none pointer-coarse:h-11 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Blue (Tailwind blue-600) in light and dark mode: re-points the --primary tokens for this
        // element only. Soft top highlight, a border one shade lighter (blue-500), inset top edge.
        default:
          "[--primary:oklch(0.546_0.245_262.881)] [--primary-foreground:#ffffff] border-[oklch(0.623_0.214_259.815)] bg-primary bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent)] text-primary-foreground shadow-[inset_0_1px_0_0_rgb(255_255_255/0.25)] hover:bg-[color-mix(in_oklch,var(--primary),white_8%)]",
        // Quiet pill: secondary fill, faint border, muted text that firms up on hover.
        secondary:
          "border-foreground/15 bg-secondary shadow-[inset_0_1px_0_0_rgb(255_255_255/0.7)] dark:shadow-[inset_0_1px_0_0_rgb(255_255_255/0.08)] hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] text-muted-foreground hover:text-foreground",
        // The default pill in red (Tailwind red-600, border red-500).
        destructive:
          "[--primary:oklch(0.577_0.245_27.325)] [--primary-foreground:#ffffff] border-[oklch(0.637_0.237_25.331)] bg-primary bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent)] text-primary-foreground shadow-[inset_0_1px_0_0_rgb(255_255_255/0.25)] hover:bg-[color-mix(in_oklch,var(--primary),white_8%)]",
      },
      size: {
        default: "",
        icon: "size-8 justify-center px-0 pointer-coarse:size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function PillButton({
  className,
  variant = "default",
  size = "default",
  type = "button",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof pillButtonVariants> & {
    /** Render the child element (e.g. a link) with the pill style instead of a <button>. */
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="pill-button"
      data-variant={variant}
      data-size={size}
      {...(asChild ? {} : { type })}
      className={cn(pillButtonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { PillButton, pillButtonVariants }
