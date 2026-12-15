"use client"

import * as React from "react"
import { Node, mergeAttributes, type Editor as TiptapEditor } from "@tiptap/core"
import { Plugin, PluginKey } from "@tiptap/pm/state"
import { NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react"
import { ChevronDown, ChevronRight, FileText, Trash2 } from "lucide-react"
import { Checkbox } from "../components/checkbox"
import { cn } from "../lib/utils"

/**
 * Inline subtask block.
 *
 * While editing, a subtask is a node inside the document: its title is the
 * node's inline text, and `done`, `deadline` and `details` are attributes (so
 * undo/redo, copy/paste and drag all just work). When the note is saved the
 * app splits the document into
 *   - a layout, where each block is reduced to `{ id }` (see stripSubtaskBlocks), and
 *   - a list of subtask rows (see collectSubtasks),
 * and when it is opened the two are merged back by id (see hydrateSubtaskHtml).
 */

export const SUBTASK_NODE_NAME = "subtask"

export type SubtaskDeadlineControlProps = {
  /** ISO string, or null when no deadline is set. */
  value: string | null
  onChange: (value: string | null) => void
  disabled?: boolean
}

export type SubtaskOptions = {
  /** Renders the deadline picker. Injected so this package needn't know the app's picker. */
  DeadlineControl: React.ComponentType<SubtaskDeadlineControlProps> | null
}

// ---------------------------------------------------------------------------
// Document <-> rows helpers
// ---------------------------------------------------------------------------

export type SubtaskBlockData = {
  id: string
  title: string
  done: boolean
  deadline: string | null
  /** Optional plain-text description. */
  details: string
}

/** The fields of a subtask row needed to rebuild its block. */
export type SubtaskRowLike = {
  id: string
  title: string
  done: boolean
  deadline: string | null
  content: string | null
  position: number
}

// Quote-aware attribute run, so a ">" inside an attribute value can't end the tag.
const ATTRS = `(?:[^>"]|"[^"]*")*`
const BLOCK_TAG = `<div${ATTRS}\\sdata-subtask-id="([^"]+)"${ATTRS}>`

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function toPlainText(html: string) {
  return html
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .trim()
}

function renderBlockHtml(row: SubtaskRowLike) {
  const attrs = [
    `data-type="${SUBTASK_NODE_NAME}"`,
    `data-subtask-id="${escapeHtml(row.id)}"`,
    `data-done="${row.done ? "true" : "false"}"`,
    row.deadline ? `data-deadline="${escapeHtml(row.deadline)}"` : "",
    row.content ? `data-details="${escapeHtml(toPlainText(row.content))}"` : "",
  ]
    .filter(Boolean)
    .join(" ")
  return `<div ${attrs}>${escapeHtml(row.title)}</div>`
}

/**
 * Fill each `{ id }` placeholder in the stored document with the matching row.
 * Placeholders whose row no longer exists are dropped; rows that the document
 * doesn't mention (legacy notes whose subtasks lived in a separate list) are
 * appended at the end, so nothing is ever hidden.
 */
export function hydrateSubtaskHtml(html: string | null | undefined, rows: SubtaskRowLike[] = []) {
  const byId = new Map(rows.map((row) => [row.id, row]))
  const used = new Set<string>()

  const hydrated = (html ?? "").replace(new RegExp(`${BLOCK_TAG}[\\s\\S]*?<\\/div>`, "g"), (_match, id: string) => {
    const row = byId.get(id)
    if (!row || used.has(id)) return ""
    used.add(id)
    return renderBlockHtml(row)
  })

  const missing = rows
    .filter((row) => !used.has(row.id))
    .sort((a, b) => a.position - b.position)
    .map(renderBlockHtml)
    .join("")

  return hydrated + missing
}

/** Reduce every subtask block to a bare `{ id }` reference (what gets stored). */
export function stripSubtaskBlocks(html: string) {
  return html.replace(
    new RegExp(`${BLOCK_TAG}[\\s\\S]*?<\\/div>`, "g"),
    (_match, id: string) => `<div data-type="${SUBTASK_NODE_NAME}" data-subtask-id="${id}"></div>`,
  )
}

/** Every subtask block in the document, in document order. */
export function collectSubtasks(editor: TiptapEditor): SubtaskBlockData[] {
  const blocks: SubtaskBlockData[] = []
  editor.state.doc.descendants((node) => {
    if (node.type.name !== SUBTASK_NODE_NAME) return
    blocks.push({
      id: node.attrs.id as string,
      title: node.textContent.trim(),
      done: Boolean(node.attrs.done),
      deadline: (node.attrs.deadline as string | null) ?? null,
      details: (node.attrs.details as string | null) ?? "",
    })
    return false
  })
  return blocks
}

/** Mark every subtask block done (parent completed). Returns whether anything changed. */
export function setAllSubtasksDone(editor: TiptapEditor, done: boolean) {
  const { tr, doc } = editor.state
  let changed = false
  doc.descendants((node, pos) => {
    if (node.type.name !== SUBTASK_NODE_NAME || Boolean(node.attrs.done) === done) return
    tr.setNodeMarkup(pos, undefined, { ...node.attrs, done })
    changed = true
    return false
  })
  if (changed) editor.view.dispatch(tr)
  return changed
}

/** Insert an empty subtask block at the cursor (used by the slash command). */
export function insertSubtaskBlock(editor: TiptapEditor, range?: { from: number; to: number }) {
  const id = crypto.randomUUID()
  const chain = editor.chain().focus()
  if (range) chain.deleteRange(range)
  chain.insertContent({ type: SUBTASK_NODE_NAME, attrs: { id } }).run()

  // Put the cursor inside the new block so the user can type its title.
  editor.state.doc.descendants((node, pos) => {
    if (node.type.name === SUBTASK_NODE_NAME && node.attrs.id === id) {
      editor.commands.focus(pos + 1)
      return false
    }
  })
}

// ---------------------------------------------------------------------------
// Node view
// ---------------------------------------------------------------------------

function SubtaskView({ node, editor, updateAttributes, deleteNode, extension }: NodeViewProps) {
  const { DeadlineControl } = extension.options as SubtaskOptions
  const [detailsOpen, setDetailsOpen] = React.useState(false)
  const editable = editor.isEditable
  const done = Boolean(node.attrs.done)
  const details = (node.attrs.details as string | null) ?? ""
  const isEmpty = node.content.size === 0

  return (
    <NodeViewWrapper className="my-1.5 rounded-lg border bg-card/50 p-2" data-subtask-view="">
      <div className="flex items-start gap-2">
        <div contentEditable={false} className="pt-[3px]">
          <Checkbox
            checked={done}
            disabled={!editable}
            onCheckedChange={(checked) => updateAttributes({ done: checked === true })}
            aria-label="Mark subtask done"
          />
        </div>

        <div className="relative min-w-0 flex-1">
          {isEmpty && (
            <span
              contentEditable={false}
              className="pointer-events-none absolute top-0 left-0 text-sm text-muted-foreground select-none"
            >
              Subtask title…
            </span>
          )}
          <NodeViewContent
            className={cn("min-w-0 text-sm outline-none", done && "text-muted-foreground line-through")}
          />
        </div>

        <div contentEditable={false}>
          <button
            type="button"
            disabled={!editable}
            onClick={() => deleteNode()}
            aria-label="Delete subtask"
            className="flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </div>

      <div contentEditable={false} className="mt-1.5 flex flex-wrap items-center gap-1.5 pl-6">
        {DeadlineControl && (
          <DeadlineControl
            value={(node.attrs.deadline as string | null) ?? null}
            onChange={(deadline) => updateAttributes({ deadline })}
            disabled={!editable}
          />
        )}
        <button
          type="button"
          onClick={() => setDetailsOpen((open) => !open)}
          className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        >
          {detailsOpen ? <ChevronDown className="size-3" /> : <ChevronRight className="size-3" />}
          <FileText className="size-3" />
          <span>{detailsOpen ? "Hide details" : details ? "Details" : "Add details"}</span>
        </button>
      </div>

      {detailsOpen && (
        <div contentEditable={false} className="mt-2 pl-6">
          <textarea
            value={details}
            readOnly={!editable}
            onChange={(event) => updateAttributes({ details: event.target.value })}
            placeholder="Write subtask notes…"
            rows={3}
            className="w-full resize-y rounded-md border bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
      )}
    </NodeViewWrapper>
  )
}

// ---------------------------------------------------------------------------
// Extension
// ---------------------------------------------------------------------------

const idRepairKey = new PluginKey("subtaskIdRepair")

export const Subtask = Node.create<SubtaskOptions>({
  name: SUBTASK_NODE_NAME,
  group: "block",
  // Title is plain inline text; being `inline*` (no block content) also means a
  // subtask can never contain another subtask.
  content: "inline*",
  defining: true,
  marks: "",

  addOptions() {
    return { DeadlineControl: null }
  },

  addAttributes() {
    return {
      id: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-subtask-id"),
        renderHTML: (attributes) => (attributes.id ? { "data-subtask-id": attributes.id } : {}),
      },
      done: {
        default: false,
        parseHTML: (element) => element.getAttribute("data-done") === "true",
        renderHTML: (attributes) => ({ "data-done": attributes.done ? "true" : "false" }),
      },
      deadline: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-deadline") || null,
        renderHTML: (attributes) => (attributes.deadline ? { "data-deadline": attributes.deadline } : {}),
      },
      details: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-details") || null,
        renderHTML: (attributes) => (attributes.details ? { "data-details": attributes.details } : {}),
      },
    }
  },

  parseHTML() {
    return [{ tag: `div[data-type="${SUBTASK_NODE_NAME}"]` }]
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes({ "data-type": SUBTASK_NODE_NAME }, HTMLAttributes), 0]
  },

  addNodeView() {
    return ReactNodeViewRenderer(SubtaskView)
  },

  addKeyboardShortcuts() {
    return {
      // Enter leaves the block (new paragraph below) instead of splitting it.
      Enter: ({ editor }) => {
        const { $from } = editor.state.selection
        if ($from.parent.type.name !== this.name) return false
        const after = $from.after()
        return editor
          .chain()
          .insertContentAt(after, { type: "paragraph" })
          .focus(after + 1)
          .run()
      },
      // Backspace in an empty block turns it back into a paragraph.
      Backspace: ({ editor }) => {
        const { $from, empty } = editor.state.selection
        if (!empty || $from.parent.type.name !== this.name) return false
        if ($from.parent.content.size !== 0) return false
        return editor.commands.setNode("paragraph")
      },
    }
  },

  addProseMirrorPlugins() {
    const name = this.name
    return [
      // Every block needs a unique id. Blocks that arrive without one, or with a
      // duplicate (copy/paste, duplicate), get a fresh id so each maps to its own row.
      new Plugin({
        key: idRepairKey,
        appendTransaction: (transactions, _oldState, newState) => {
          if (!transactions.some((transaction) => transaction.docChanged)) return null

          const seen = new Set<string>()
          let tr = null as ReturnType<typeof newState.tr.setMeta> | null

          newState.doc.descendants((node, pos) => {
            if (node.type.name !== name) return
            const id = node.attrs.id as string | null
            if (id && !seen.has(id)) {
              seen.add(id)
              return
            }
            const nextId = crypto.randomUUID()
            seen.add(nextId)
            tr = (tr ?? newState.tr).setNodeMarkup(pos, undefined, { ...node.attrs, id: nextId })
          })

          return tr ? tr.setMeta("addToHistory", false) : null
        },
      }),
    ]
  },
})
