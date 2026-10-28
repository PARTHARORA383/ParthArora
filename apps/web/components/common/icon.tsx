"use client"

import * as React from "react"
import type { LucideIcon } from "lucide-react"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"

type IconProps = Omit<React.ComponentProps<typeof Button>, "children"> & {
    icon: LucideIcon
    name: string
    side?: "top" | "bottom" | "left" | "right"
}

export function Icon({
    icon: IconComponent,
    name,
    side = "bottom",
    variant = "ghost",
    size = "icon",
    ...props
}: IconProps) {
    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button
                        type="button"
                        variant={variant}
                        size={size}
                        aria-label={name}
                        {...props}
                    >
                        <IconComponent />
                    </Button>
                </TooltipTrigger>
                <TooltipContent side={side}>{name}</TooltipContent>
            </Tooltip>
        </TooltipProvider>
    )
}
