import * as React from "react"
import type { Editor } from "@tiptap/react"
import type { Node as ProseMirrorNode } from "@tiptap/pm/model"
import { DragHandle } from "@tiptap/extension-drag-handle-react"
import { GripVertical, Plus } from "lucide-react"

export type EditorDragHandleProps = {
  editor: Editor
}

export function EditorDragHandle({ editor }: EditorDragHandleProps) {
  const current = React.useRef<{ node: ProseMirrorNode; pos: number } | null>(null)

  const addLineBelow = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()

    const target = current.current
    if (!target) return

    const insertPos = target.pos + target.node.nodeSize

    editor
      .chain()
      .focus()
      .insertContentAt(insertPos, { type: "paragraph" })
      .setTextSelection(insertPos + 1)
      .run()

    editor.commands.openSlashMenu()
  }

  return (
    <DragHandle
      editor={editor}
      onNodeChange={({ node, pos }) => {
        current.current = node ? { node, pos } : null
      }}
    >
      <div className="flex items-center gap-0.5">
        <button
          type="button"
          aria-label="Add block below"
          className="flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"
          onMouseDown={(event) => event.preventDefault()}
          onClick={addLineBelow}
        >
          <Plus className="size-4" />
        </button>
        <div className="flex size-6 cursor-grab items-center justify-center rounded-md text-muted-foreground hover:bg-accent active:cursor-grabbing">
          <GripVertical className="size-4" />
        </div>
      </div>
    </DragHandle>
  )
}
