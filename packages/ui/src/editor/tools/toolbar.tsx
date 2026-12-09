import * as React from "react"
import type { Editor } from "@tiptap/core"
import { Bold, Italic, Underline, Strikethrough, Code, Link as LinkIcon } from "lucide-react"
import { Button } from "../../components/button"
import { cn } from "../../lib/utils"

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

      const containerRect = container.getBoundingClientRect()
      setPosition({
        top: rect.top - containerRect.top + container.scrollTop - 48,
        left: rect.left - containerRect.left + container.scrollLeft + rect.width / 2,
      })
    }

    const onSelectionUpdate = () => updatePosition()
    const onTransaction = () => forceUpdate()

    editor.on("selectionUpdate", onSelectionUpdate)
    editor.on("blur", onSelectionUpdate)
    editor.on("transaction", onTransaction)

    return () => {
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

  return (
    <div
      className="absolute z-50 flex -translate-x-1/2 items-center gap-0.5 rounded-lg border bg-popover p-1 shadow-md"
      style={{ top: position.top, left: position.left }}
    >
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
    </div>
  )
}
