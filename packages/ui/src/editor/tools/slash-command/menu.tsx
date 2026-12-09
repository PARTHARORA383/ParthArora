import * as React from "react"
import { cn } from "../../../lib/utils"
import type { SlashCommandItem } from "./items"

export type SlashCommandMenuProps = {
  items: SlashCommandItem[]
  command: (item: SlashCommandItem) => void
  onClose?: () => void
}

export type SlashCommandMenuHandle = {
  onKeyDown: (event: KeyboardEvent) => boolean
}

export const SlashCommandMenu = React.forwardRef<SlashCommandMenuHandle, SlashCommandMenuProps>(
  ({ items, command, onClose }, ref) => {
    const [selectedIndex, setSelectedIndex] = React.useState(0)

    React.useEffect(() => {
      setSelectedIndex(0)
    }, [items])

    const selectItem = React.useCallback(
      (index: number) => {
        const item = items[index]
        if (item) command(item)
      },
      [items, command],
    )

    React.useImperativeHandle(ref, () => ({
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key === "ArrowUp") {
          setSelectedIndex((index) => (index + items.length - 1) % items.length)
          return true
        }
        if (event.key === "ArrowDown") {
          setSelectedIndex((index) => (index + 1) % items.length)
          return true
        }
        if (event.key === "Enter") {
          selectItem(selectedIndex)
          return true
        }
        return false
      },
    }))

    return (
      <div className="w-72 overflow-hidden rounded-xl border border-border/60 bg-popover/95 text-foreground/80 shadow-lg backdrop-blur-sm">
        {items.length > 0 && (
          <div className="slash-command-scroll max-h-72 overflow-y-auto p-1">
            {items.map((item, index) => {
              const Icon = item.icon
              const showHeader = index === 0 || items[index - 1]?.category !== item.category
              return (
                <React.Fragment key={item.title}>
                  {showHeader && (
                    <div
                      className={cn(
                        "px-2 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground/60",
                        index === 0 ? "pt-1" : "pt-2.5",
                      )}
                    >
                      {item.category}
                    </div>
                  )}
                  <button
                    type="button"
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors",
                      index === selectedIndex ? "bg-accent/70 text-foreground" : "hover:bg-accent/40",
                    )}
                    onMouseEnter={() => setSelectedIndex(index)}
                    onClick={() => selectItem(index)}
                  >
                    <Icon className="size-4 shrink-0 text-muted-foreground/80" strokeWidth={1.75} />
                    <span className="min-w-0 flex-1 truncate text-[13px] font-normal text-foreground/85">
                      {item.title}
                    </span>
                    {item.badge && (
                      <span className="shrink-0 font-mono text-[11px] font-normal tracking-wide text-muted-foreground/70">
                        {item.badge}
                      </span>
                    )}
                  </button>
                </React.Fragment>
              )
            })}
          </div>
        )}
        <button
          type="button"
          onClick={() => onClose?.()}
          className="flex w-full items-center justify-between border-t border-border/60 px-3 py-1.5 text-[12px] font-normal text-muted-foreground/70 transition-colors hover:bg-accent/30 hover:text-muted-foreground"
        >
          <span>Close menu</span>
          <span className="rounded border border-border/60 px-1 py-0.5 text-[10px] text-muted-foreground/60">esc</span>
        </button>
      </div>
    )
  },
)

SlashCommandMenu.displayName = "SlashCommandMenu"
