import * as React from "react"
import { createPortal } from "react-dom"
import type { Editor } from "@tiptap/core"
import { SlashCommandMenu, type SlashCommandMenuHandle } from "./slash-command/menu"
import type { SlashCommandItem } from "./slash-command/items"

export type BlockMenuProps = {
  editor: Editor
  items: SlashCommandItem[]
  /** Document position inside the empty paragraph the menu was opened on. */
  pos: number
  /** The "+" button's rect, to anchor the menu under it. */
  rect: DOMRect
  onClose: () => void
}

/**
 * The block menu opened from the empty-line "+". It is the slash menu's list,
 * but opened directly: nothing is typed into the document and there is no filter.
 */
export function BlockMenu({ editor, items, pos, rect, onClose }: BlockMenuProps) {
  const menuRef = React.useRef<SlashCommandMenuHandle>(null)
  const boxRef = React.useRef<HTMLDivElement>(null)

  const run = React.useCallback(
    (item: SlashCommandItem) => {
      onClose()
      item.command({ editor, range: { from: pos, to: pos } })
    },
    [editor, pos, onClose],
  )

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        event.stopPropagation()
        onClose()
        editor.commands.focus()
        return
      }
      if (menuRef.current?.onKeyDown(event)) {
        event.preventDefault()
        event.stopPropagation()
        return
      }
      // Anything else is the user carrying on typing: just get out of the way.
      if (!event.metaKey && !event.ctrlKey && !event.altKey && event.key.length === 1) onClose()
    }
    const onMouseDown = (event: MouseEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) onClose()
    }
    document.addEventListener("keydown", onKeyDown, true)
    document.addEventListener("mousedown", onMouseDown, true)
    return () => {
      document.removeEventListener("keydown", onKeyDown, true)
      document.removeEventListener("mousedown", onMouseDown, true)
    }
  }, [editor, onClose])

  const width = 288
  const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))
  const below = rect.bottom + 6
  const top = below + 300 > window.innerHeight ? Math.max(8, rect.top - 6 - 300) : below

  return createPortal(
    <div ref={boxRef} style={{ position: "fixed", left, top, zIndex: 60 }}>
      <SlashCommandMenu ref={menuRef} items={items} command={run} onClose={onClose} />
    </div>,
    document.body,
  )
}
