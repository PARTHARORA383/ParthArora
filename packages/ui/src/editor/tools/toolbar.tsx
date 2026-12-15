import * as React from "react"
import { createPortal } from "react-dom"
import type { Editor } from "@tiptap/core"
import { Bold, Italic, Underline, Strikethrough, Code, Link as LinkIcon } from "lucide-react"
import { Button } from "../../components/button"
import { cn } from "../../lib/utils"
import { TurnIntoMenu } from "./turn-into"

export type ToolbarProps = {
  editor: Editor
  containerRef: React.RefObject<HTMLElement | null>
}

type ToolbarPosition = { top: number; left: number } | null

export function Toolbar({ editor, containerRef }: ToolbarProps) {
  const [position, setPosition] = React.useState<ToolbarPosition>(null)
  const [, forceUpdate] = React.useReducer((count: number) => count + 1, 0)

  React.useEffect(() => {
    const updatePosition = () => {
      const container = containerRef.current
      const { selection } = editor.state

      if (!container || !editor.isFocused || selection.empty) {
        setPosition(null)
        return
      }

      const domSelection = window.getSelection()
      if (!domSelection || domSelection.rangeCount === 0) {
        setPosition(null)
        return
      }

      const rect = domSelection.getRangeAt(0).getBoundingClientRect()
      if (rect.width === 0 && rect.height === 0) {
        setPosition(null)
        return
      }

      // Viewport coordinates, rendered in a portal: the toolbar must sit above the
      // sheet header, title and every scroll container instead of being clipped by them.
      const above = rect.top - 48
      setPosition({
        top: above < 8 ? rect.bottom + 8 : above,
        left: Math.max(120, Math.min(rect.left + rect.width / 2, window.innerWidth - 120)),
      })
    }

    const onSelectionUpdate = () => updatePosition()
    const onTransaction = () => {
      forceUpdate()
      // A converted block can change height; keep the toolbar glued to the selection.
      updatePosition()
    }

    editor.on("selectionUpdate", onSelectionUpdate)
    editor.on("blur", onSelectionUpdate)
    editor.on("transaction", onTransaction)
    // Fixed positioning: follow the selection when anything scrolls or resizes.
    window.addEventListener("scroll", onSelectionUpdate, true)
    window.addEventListener("resize", onSelectionUpdate)

    return () => {
      window.removeEventListener("scroll", onSelectionUpdate, true)
      window.removeEventListener("resize", onSelectionUpdate)
      editor.off("selectionUpdate", onSelectionUpdate)
      editor.off("blur", onSelectionUpdate)
      editor.off("transaction", onTransaction)
    }
  }, [editor, containerRef])

  if (!position) return null

  const setLink = () => {
    const previousUrl = editor.getAttributes("link").href as string | undefined
    const url = window.prompt("URL", previousUrl ?? "")
    if (url === null) return
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run()
  }

  const items: Array<{
    label: string
    icon: typeof Bold
    isActive: boolean
    onClick: () => void
  }> = [
    {
      label: "Bold",
      icon: Bold,
      isActive: editor.isActive("bold"),
      onClick: () => editor.chain().focus().toggleBold().run(),
    },
    {
      label: "Italic",
      icon: Italic,
      isActive: editor.isActive("italic"),
      onClick: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      label: "Underline",
      icon: Underline,
      isActive: editor.isActive("underline"),
      onClick: () => editor.chain().focus().toggleUnderline().run(),
    },
    {
      label: "Strikethrough",
      icon: Strikethrough,
      isActive: editor.isActive("strike"),
      onClick: () => editor.chain().focus().toggleStrike().run(),
    },
    {
      label: "Code",
      icon: Code,
      isActive: editor.isActive("code"),
      onClick: () => editor.chain().focus().toggleCode().run(),
    },
    {
      label: "Link",
      icon: LinkIcon,
      isActive: editor.isActive("link"),
      onClick: setLink,
    },
  ]

  return createPortal(
    <div
      className="flex items-center gap-0.5 rounded-lg border bg-popover p-1 shadow-md"
      // Positioning is inline (not utility classes) so it can never depend on what the
      // app's stylesheet happened to generate.
      style={{ position: "fixed", zIndex: 1000, transform: "translateX(-50%)", top: position.top, left: position.left }}
    >
      <TurnIntoMenu editor={editor} />
      <div className="mx-0.5 h-5 w-px bg-border" />
      {items.map(({ label, icon: Icon, isActive, onClick }) => (
        <Button
          key={label}
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={label}
          aria-pressed={isActive}
          className={cn(isActive && "bg-accent text-accent-foreground")}
          onMouseDown={(event) => event.preventDefault()}
          onClick={onClick}
        >
          <Icon className="size-4" />
        </Button>
      ))}
    </div>,
    document.body,
  )
}
