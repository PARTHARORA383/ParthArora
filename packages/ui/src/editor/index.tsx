"use client"

import * as React from "react"
import { EditorContent, useEditor } from "@tiptap/react"
import { buildExtensions, resolveFeatures } from "./extensions"
import { Toolbar, EditorDragHandle, BlockMenu, getEnabledSlashCommandItems } from "./tools"
import { cn } from "../lib/utils"
import type { EditorProps } from "./types"
import "./editor.css"

export function Editor({ config, content, onChange, className, onEditorReady }: EditorProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const [blockMenu, setBlockMenu] = React.useState<{ pos: number; rect: DOMRect } | null>(null)
  const closeBlockMenu = React.useCallback(() => setBlockMenu(null), [])
  const blockItems = React.useMemo(() => getEnabledSlashCommandItems(resolveFeatures(config)), [config])

  const editor = useEditor({
    immediatelyRender: false,
    editable: config?.editable ?? true,
    extensions: buildExtensions({ ...config, onEmptyLinePlusClick: (info) => setBlockMenu(info) }),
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

  const editable = config?.editable ?? true
  React.useEffect(() => {
    // useEditor only reads `editable` at creation; keep it in sync afterwards
    // (e.g. read-only while a save is in flight).
    if (editor && editor.isEditable !== editable) editor.setEditable(editable)
  }, [editor, editable])

  const onEditorReadyRef = React.useRef(onEditorReady)
  onEditorReadyRef.current = onEditorReady
  React.useEffect(() => {
    if (editor) onEditorReadyRef.current?.(editor)
  }, [editor])

  if (!editor) return null

  return (
    <div ref={containerRef} className={cn("ui-editor relative", className)}>
      {config?.features?.dragHandle !== false && <EditorDragHandle editor={editor} />}
      <Toolbar editor={editor} containerRef={containerRef} />
      <EditorContent editor={editor} />
      {blockMenu && (
        <BlockMenu editor={editor} items={blockItems} pos={blockMenu.pos} rect={blockMenu.rect} onClose={closeBlockMenu} />
      )}
    </div>
  )
}

export { buildExtensions } from "./extensions"
export * from "./subtask"
export * from "./tools"
export * from "./types"
