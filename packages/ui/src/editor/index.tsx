"use client"

import * as React from "react"
import { EditorContent, useEditor } from "@tiptap/react"
import { buildExtensions } from "./extensions"
import { Toolbar, EditorDragHandle } from "./tools"
import { cn } from "../lib/utils"
import type { EditorProps } from "./types"
import "./editor.css"

export function Editor({ config, content, onChange, className }: EditorProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)

  const editor = useEditor({
    immediatelyRender: false,
    editable: config?.editable ?? true,
    extensions: buildExtensions(config),
    content: content ?? "",
    editorProps: {
      attributes: {
        class: "min-h-40 focus:outline-none",
      },
    },
    onUpdate: ({ editor: updatedEditor }) => {
      onChange?.(updatedEditor.getHTML())
    },
  })

  if (!editor) return null

  return (
    <div ref={containerRef} className={cn("ui-editor relative", className)}>
      {config?.features?.dragHandle !== false && <EditorDragHandle editor={editor} />}
      <Toolbar editor={editor} containerRef={containerRef} />
      <EditorContent editor={editor} />
    </div>
  )
}

export { buildExtensions } from "./extensions"
export * from "./tools"
export * from "./types"
