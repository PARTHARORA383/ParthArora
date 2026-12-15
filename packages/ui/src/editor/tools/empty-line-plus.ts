import { Extension } from "@tiptap/core"
import { Plugin, PluginKey, TextSelection } from "@tiptap/pm/state"
import { Decoration, DecorationSet } from "@tiptap/pm/view"

const key = new PluginKey("emptyLinePlus")

/**
 * A "+" in the left gutter of the empty top-level paragraph the cursor is on. Clicking it puts
 * the cursor on that line and opens the block menu (no "/" is typed).
 * Subtask blocks are skipped: their lines have their own Enter flow.
 */
export type EmptyLinePlusOptions = {
  /** Called with the line's document position and the button's rect when "+" is clicked. */
  onOpen?: (info: { pos: number; rect: DOMRect }) => void
}

export const EmptyLinePlus = Extension.create<EmptyLinePlusOptions>({
  name: "emptyLinePlus",

  addOptions() {
    return { onOpen: undefined }
  },

  addProseMirrorPlugins() {
    const editor = this.editor
    const options = this.options
    return [
      new Plugin({
        key,
        props: {
          decorations(state) {
            if (!editor.isEditable) return null
            const decorations: Decoration[] = []
            const { selection } = state
            if (!selection.empty) return null
            state.doc.forEach((node, offset) => {
              if (node.type.name !== "paragraph" || node.content.size !== 0) return
              const pos = offset
              // Only the line the cursor is on.
              if (selection.from !== pos + 1) return
              decorations.push(
                Decoration.widget(
                  pos + 1,
                  () => {
                    const button = document.createElement("button")
                    button.type = "button"
                    button.className = "ui-empty-line-plus"
                    button.contentEditable = "false"
                    button.setAttribute("aria-label", "Add block")
                    button.innerHTML =
                      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>'
                    // Keep the editor's selection; the click handler places it explicitly.
                    button.addEventListener("mousedown", (event) => event.preventDefault())
                    button.addEventListener("click", (event) => {
                      event.preventDefault()
                      event.stopPropagation()
                      const { view } = editor
                      view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, pos + 1)))
                      editor.chain().focus().run()
                      options.onOpen?.({ pos: pos + 1, rect: button.getBoundingClientRect() })
                    })
                    return button
                  },
                  { side: -1, key: `plus-${pos}`, ignoreSelection: true },
                ),
              )
            })
            return DecorationSet.create(state.doc, decorations)
          },
        },
      }),
    ]
  },
})
