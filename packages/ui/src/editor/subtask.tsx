"use client"

import * as React from "react"
import { Node, mergeAttributes, getHTMLFromFragment, type Editor as TiptapEditor } from "@tiptap/core"
import { Plugin, PluginKey, TextSelection } from "@tiptap/pm/state"
import type { Node as PMNode } from "@tiptap/pm/model"
import { NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react"
import { Trash2 } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../components/tooltip"
import { useDeadlineReached } from "../lib/use-deadline-reached"
import { cn } from "../lib/utils"

/**
 * Inline subtask block.
 *
 * A subtask is a node inside the document with two parts:
 *   - the HEADER: its first paragraph (the title), shown next to the done circle;
 *   - the DETAILS: everything written under the header, which belongs to the
 *     subtask (paragraphs, lists, quotes).
 * `done` and `deadline` are node attributes, so undo/redo, copy/paste and
 * drag all just work. When the note is saved the app splits the document into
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

/** Animation state for the done circle + header strike-through (same machine as the note card). */
export type SubtaskDoneStage = {
  filled: boolean
  struck: boolean
  nudging: boolean
  onDrawn: () => void
  onStruck: () => void
  onFlicked: () => void
}

export type SubtaskDoneCheckProps = {
  stage: SubtaskDoneStage
  onToggle: () => void
}

export type SubtaskOptions = {
  /** Renders the deadline picker. Injected so this package needn't know the app's picker. */
  DeadlineControl: React.ComponentType<SubtaskDeadlineControlProps> | null
  /** Drives the done animation; defaults to an instant, non-animated stage. */
  useDoneStage: ((done: boolean) => SubtaskDoneStage) | null
  /** The animated done circle. */
  DoneCheck: React.ComponentType<SubtaskDoneCheckProps> | null
  /** The delete button's icon; defaults to a plain trash icon. */
  DeleteIcon: React.ComponentType<{ className?: string }> | null
  /**
   * Node types allowed under the header (its details). Every name must exist in
   * the editor's schema. `subtask` itself is deliberately not listed, so subtasks
   * can't nest.
   */
  detailNodes: string[]
}

function useInstantDoneStage(done: boolean): SubtaskDoneStage {
  return { filled: done, struck: done, nudging: false, onDrawn: noop, onStruck: noop, onFlicked: noop }
}

function noop() {}

// ---------------------------------------------------------------------------
// Document <-> rows helpers
// ---------------------------------------------------------------------------

export type SubtaskBlockData = {
  id: string
  title: string
  done: boolean
  deadline: string | null
  /** Everything written under the header, as HTML ("" when there is none). */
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

// Rows written by the first inline-subtask version stored plain text; newer
// rows store HTML. Accept both.
function detailsToHtml(content: string | null) {
  if (!content || !content.trim()) return ""
  if (content.trimStart().startsWith("<")) return content
  return content
    .split(/\n+/)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join("")
}

function renderBlockHtml(row: SubtaskRowLike) {
  const attrs = [
    `data-type="${SUBTASK_NODE_NAME}"`,
    `data-subtask-id="${escapeHtml(row.id)}"`,
    `data-done="${row.done ? "true" : "false"}"`,
    row.deadline ? `data-deadline="${escapeHtml(row.deadline)}"` : "",
  ]
    .filter(Boolean)
    .join(" ")
  return `<div ${attrs}><p>${escapeHtml(row.title)}</p>${detailsToHtml(row.content)}</div>`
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
    const header = node.firstChild
    const rest = header ? node.content.cut(header.nodeSize) : node.content
    // Trailing empty lines don't count as details.
    const hasDetails = rest.size > 0 && rest.textBetween(0, rest.size, " ").trim().length > 0
    blocks.push({
      id: node.attrs.id as string,
      title: (header?.textContent ?? "").trim(),
      done: Boolean(node.attrs.done),
      deadline: (node.attrs.deadline as string | null) ?? null,
      details: hasDetails ? getHTMLFromFragment(rest, editor.schema) : "",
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

const LIST_NODE_NAMES = ["bulletList", "orderedList", "taskList"]

/** The detail node names the subtask extension currently allows (falls back to a safe set). */
function detailNamesOf(editor: TiptapEditor): string[] {
  const ext = editor.extensionManager.extensions.find((e) => e.name === SUBTASK_NODE_NAME)
  return ((ext?.options as SubtaskOptions | undefined)?.detailNodes ?? ["paragraph"]) as string[]
}

/**
 * One subtask per list item: the item's first line becomes the title, anything else inside
 * the item (extra paragraphs, nested lists…) becomes that subtask's details. Ticked task items
 * become done subtasks.
 */
function listToSubtasks(schema: PMNode["type"]["schema"], list: PMNode, detailNames: string[]): PMNode[] {
  const subtaskType = schema.nodes[SUBTASK_NODE_NAME]!
  const paragraph = schema.nodes.paragraph!
  const out: PMNode[] = []
  list.forEach((item) => {
    let header = paragraph.create()
    const details: PMNode[] = []
    item.forEach((child, _offset, index) => {
      if (index === 0 && child.isTextblock) header = paragraph.create(null, child.content)
      else if (detailNames.includes(child.type.name)) details.push(child)
    })
    out.push(subtaskType.create({ id: crypto.randomUUID(), done: Boolean(item.attrs.checked) }, [header, ...details]))
  })
  return out
}

/**
 * Insert a subtask block at the cursor (used by the slash command). When the cursor is in a
 * top-level list, the whole list is converted: one subtask per list item.
 */
export function insertSubtaskBlock(editor: TiptapEditor, range?: { from: number; to: number }) {
  if (range) editor.chain().focus().deleteRange(range).run()

  const { state } = editor
  const $pos = state.doc.resolve(state.selection.from)
  const listDepth = $pos.depth >= 1 && LIST_NODE_NAMES.includes($pos.node(1).type.name) ? 1 : 0
  if (listDepth) {
    const list = $pos.node(1)
    const subtasks = listToSubtasks(state.schema, list, detailNamesOf(editor))
    if (subtasks.length) {
      const tr = state.tr.replaceWith($pos.before(1), $pos.after(1), subtasks)
      editor.view.dispatch(tr.scrollIntoView())
      editor.commands.focus()
      return
    }
  }

  const id = crypto.randomUUID()
  editor.chain().focus().insertContent({ type: SUBTASK_NODE_NAME, attrs: { id }, content: [{ type: "paragraph" }] }).run()

  // Put the cursor inside the new block so the user can type its title.
  editor.state.doc.descendants((node, pos) => {
    if (node.type.name === SUBTASK_NODE_NAME && node.attrs.id === id) {
      // pos + 1 is the header paragraph; + 1 more is inside it.
      editor.commands.focus(pos + 2)
      return false
    }
  })
}

/**
 * Turn the selected top-level blocks into subtasks (the toolbar's "Turn into → Subtask"):
 * a paragraph/heading becomes one subtask titled with its text, a list becomes one subtask
 * per item. Other blocks in the selection are left as they are.
 */
export function turnSelectionIntoSubtasks(editor: TiptapEditor): boolean {
  const { state } = editor
  const { from, to } = state.selection
  const subtaskType = state.schema.nodes[SUBTASK_NODE_NAME]
  const paragraph = state.schema.nodes.paragraph
  if (!subtaskType || !paragraph) return false
  const detailNames = detailNamesOf(editor)

  const blocks: { node: PMNode; pos: number }[] = []
  state.doc.nodesBetween(from, to, (node, pos, parent) => {
    if (parent === state.doc) blocks.push({ node, pos })
    return false
  })
  if (blocks.length === 0 || blocks.some(({ node }) => node.type.name === SUBTASK_NODE_NAME)) return false

  let changed = false
  const replacement: PMNode[] = []
  for (const { node } of blocks) {
    if (LIST_NODE_NAMES.includes(node.type.name)) {
      replacement.push(...listToSubtasks(state.schema, node, detailNames))
      changed = true
    } else if (node.type.name === "paragraph" || node.type.name === "heading") {
      const header = paragraph.create(null, node.content)
      replacement.push(subtaskType.create({ id: crypto.randomUUID() }, [header]))
      changed = true
    } else {
      replacement.push(node)
    }
  }
  if (!changed) return false

  const start = blocks[0]!.pos
  const last = blocks[blocks.length - 1]!
  const tr = state.tr.replaceWith(start, last.pos + last.node.nodeSize, replacement)
  editor.view.dispatch(tr.scrollIntoView())
  editor.commands.focus()
  return true
}

/**
 * Block commands (lists, headings, quotes, code…) run from a subtask's HEADER line would
 * pull the header out of the block and turn it into that block. Instead, when `range`
 * sits in a header, drop the typed "/…" text, open a fresh details line right under the
 * header, and return a range inside it: the block is then created INSIDE the subtask.
 * Returns `range` unchanged when it isn't in a header.
 */
export function stepIntoSubtaskDetails(editor: TiptapEditor, range: { from: number; to: number }) {
  const { doc } = editor.state
  const $from = doc.resolve(range.from)
  if ($from.depth < 2) return range
  const block = $from.node($from.depth - 1)
  const isHeader = block.type.name === SUBTASK_NODE_NAME && $from.index($from.depth - 1) === 0
  if (!isHeader || $from.parent.type.name !== "paragraph") return range

  const headerEnd = $from.after()
  const removed = range.to - range.from
  const insertAt = headerEnd - removed
  const ok = editor
    .chain()
    .command(({ tr, state }) => {
      tr.delete(range.from, range.to)
      tr.insert(insertAt, state.schema.nodes.paragraph!.create())
      tr.setSelection(TextSelection.near(tr.doc.resolve(insertAt + 1)))
      return true
    })
    .run()
  return ok ? { from: insertAt + 1, to: insertAt + 1 } : range
}

// ---------------------------------------------------------------------------
// Node view
// ---------------------------------------------------------------------------

function SubtaskView({ node, editor, updateAttributes, deleteNode, extension }: NodeViewProps) {
  const { DeadlineControl, DoneCheck, DeleteIcon, useDoneStage } = extension.options as SubtaskOptions
  const TrashIcon = DeleteIcon ?? Trash2
  const useStage = useDoneStage ?? useInstantDoneStage
  const editable = editor.isEditable
  const done = Boolean(node.attrs.done)
  const stage = useStage(done)
  const deadlineReached = useDeadlineReached((node.attrs.deadline as string | null) ?? null, done)

  // The strike-through is a CSS transition on the header; report its end back to
  // the stage machine, and settle the little nudge straight away.
  const { nudging, onFlicked } = stage
  React.useEffect(() => {
    if (nudging) onFlicked()
  }, [nudging, onFlicked])

  const toggleDone = () => {
    if (editable) updateAttributes({ done: !done })
  }

  return (
    // Always wrapped (shown only once the deadline is reached) so the block keeps the same
    // element tree when it becomes overdue or is marked done.
    <TooltipProvider>
      <Tooltip open={deadlineReached ? undefined : false}>
        <TooltipTrigger asChild>
          <NodeViewWrapper
            className={cn(
              "group/subtask my-1.5 rounded-lg border bg-card/50 p-2",
              deadlineReached && "border-red-400 dark:border-red-500/70",
            )}
            data-subtask-view=""
          >
            <div className="flex items-start gap-2">
              <div contentEditable={false} className="mt-0.5 shrink-0">
                {DoneCheck ? (
                  <DoneCheck stage={stage} onToggle={toggleDone} />
                ) : (
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    onClick={toggleDone}
                    className="size-6 rounded-full border"
                  />
                )}
              </div>

              <div
                className="relative min-w-0 flex-1"
                onTransitionEnd={(event) => {
                  if (event.propertyName === "background-size") stage.onStruck()
                }}
              >
                <NodeViewContent
                  className={cn(
                    "min-w-0 outline-none [&>div>p]:my-0 [&>div>p]:[overflow-wrap:anywhere]",
                    // Header: first paragraph. Same type and strike-through as a note card title.
                    "[&>div>p:first-child]:inline [&>div>p:first-child]:[box-decoration-break:clone] [&>div>p:first-child]:[-webkit-box-decoration-break:clone] [&>div>p:first-child]:text-sm [&>div>p:first-child]:font-medium 2xl:[&>div>p:first-child]:text-base",
                    "[&>div>p:first-child]:bg-[linear-gradient(currentColor,currentColor)] [&>div>p:first-child]:bg-no-repeat [&>div>p:first-child]:bg-[position:0_52%]",
                    "[&>div>p:first-child]:transition-[background-size,color] [&>div>p:first-child]:duration-[380ms] [&>div>p:first-child]:ease-in-out",
                    stage.struck
                      ? "[&>div>p:first-child]:text-muted-foreground [&>div>p:first-child]:[background-size:100%_1.5px]"
                      : "[&>div>p:first-child]:[background-size:0%_1.5px]",
                    // Details: everything under the header.
                    "[&>div>*:not(:first-child)]:text-sm [&>div>*:not(:first-child)]:text-foreground/75",
                    "[&>div>p:not(:first-child)]:mt-1",
                  )}
                />
              </div>

              <div contentEditable={false} className="-mr-1.5 flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  disabled={!editable}
                  onClick={() => deleteNode()}
                  aria-label="Delete subtask"
                  className="flex size-7 items-center justify-center rounded text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                >
                  <TrashIcon className="size-3.5" />
                </button>
                {DeadlineControl && (
                  <DeadlineControl
                    value={(node.attrs.deadline as string | null) ?? null}
                    onChange={(deadline) => updateAttributes({ deadline })}
                    disabled={!editable}
                  />
                )}
              </div>
            </div>
          </NodeViewWrapper>
        </TooltipTrigger>
        <TooltipContent>Deadline reached</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

// ---------------------------------------------------------------------------
// Extension
// ---------------------------------------------------------------------------

const idRepairKey = new PluginKey("subtaskIdRepair")
const headerPasteKey = new PluginKey("subtaskHeaderPaste")

export const Subtask = Node.create<SubtaskOptions>({
  name: SUBTASK_NODE_NAME,
  group: "block",
  priority: 1000,
  // Header paragraph, then free-form details (see `detailNodes`).
  content() {
    return `paragraph (${this.options.detailNodes.join(" | ")})*`
  },
  defining: true,

  addOptions() {
    return {
      DeadlineControl: null,
      useDoneStage: null,
      DoneCheck: null,
      DeleteIcon: null,
      detailNodes: [
        "paragraph",
        "heading",
        "bulletList",
        "orderedList",
        "taskList",
        "blockquote",
        "codeBlock",
        "horizontalRule",
      ],
    }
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
    const name = this.name

    // Locate the subtask block around the cursor, if any.
    const findSubtask = (editor: TiptapEditor) => {
      const { $from } = editor.state.selection
      for (let depth = $from.depth; depth > 0; depth--) {
        if ($from.node(depth).type.name === name) return { $from, depth, node: $from.node(depth) }
      }
      return null
    }

    // Replace a completely empty subtask with a plain paragraph.
    const unwrapEmptySubtask = (editor: TiptapEditor, start: number, size: number) =>
      editor
        .chain()
        .command(({ tr, state }) => {
          tr.replaceWith(start, start + size, state.schema.nodes.paragraph!.create())
          tr.setSelection(TextSelection.near(tr.doc.resolve(start + 1)))
          return true
        })
        .run()

    return {
      // The flow:
      //   header + Enter      -> a details line (default split)
      //   details + Enter     -> another details line (default split)
      //   EMPTY details line + Enter -> leave this subtask and start the next one
      //   EMPTY subtask + Enter      -> turn it back into a normal paragraph
      Enter: ({ editor }) => {
        const found = findSubtask(editor)
        if (!found) return false
        const { $from, depth, node } = found
        if (!editor.state.selection.empty) return false
        const isDirectChild = $from.depth === depth + 1
        if (!isDirectChild || $from.parent.type.name !== "paragraph" || $from.parent.content.size !== 0) return false

        const childIndex = $from.index(depth)

        // Nothing written at all: Enter is the way out of subtask mode.
        if (childIndex === 0 && node.childCount === 1) {
          return unwrapEmptySubtask(editor, $from.before(depth), node.nodeSize)
        }

        // Empty last details line: drop it, then start the next subtask right after.
        if (childIndex > 0 && childIndex === node.childCount - 1) {
          const lineFrom = $from.before()
          const lineTo = $from.after()
          const afterBlock = $from.after(depth) - (lineTo - lineFrom)
          return editor
            .chain()
            .deleteRange({ from: lineFrom, to: lineTo })
            .insertContentAt(afterBlock, {
              type: name,
              attrs: { id: crypto.randomUUID() },
              content: [{ type: "paragraph" }],
            })
            // afterBlock + 1 enters the new block, + 1 more enters its header paragraph.
            .focus(afterBlock + 2)
            .run()
        }

        return false
      },
      // Backspace in a completely empty subtask turns it back into a paragraph.
      Backspace: ({ editor }) => {
        const found = findSubtask(editor)
        if (!found) return false
        const { $from, depth, node } = found
        if (!editor.state.selection.empty) return false
        if (node.childCount !== 1 || node.content.size > 2 || $from.parent.content.size !== 0) return false
        return unwrapEmptySubtask(editor, $from.before(depth), node.nodeSize)
      },
    }
  },

  addProseMirrorPlugins() {
    const name = this.name
    const detailNames = this.options.detailNodes
    return [
      // Pasting into a subtask's TITLE keeps the subtask: a paragraph's text joins the title,
      // each list item becomes its own subtask, and other blocks become details.
      new Plugin({
        key: headerPasteKey,
        props: {
          handlePaste: (view, _event, slice) => {
            const { state } = view
            const { $from } = state.selection
            if ($from.depth < 2 || $from.parent.type.name !== "paragraph") return false
            const subtask = $from.node($from.depth - 1)
            if (subtask.type.name !== name || $from.index($from.depth - 1) !== 0) return false

            let blocks: PMNode[] = []
            slice.content.forEach((n) => blocks.push(n))
            // Plain-text bullets ("- a", "• b", "1. c" on consecutive lines) count as a list.
            const marker = /^\s*(?:[-*•–—▪◦]|\d+[.)])\s+/
            const lines = blocks.filter((n) => n.type.name === "paragraph" && n.content.size > 0)
            if (
              blocks.length >= 2 &&
              lines.length === blocks.length &&
              blocks.every((n) => marker.test(n.textContent)) &&
              state.schema.nodes.bulletList &&
              state.schema.nodes.listItem
            ) {
              const { bulletList, listItem, paragraph } = state.schema.nodes
              blocks = [
                bulletList.create(
                  null,
                  blocks.map((n) => listItem.create(null, paragraph.create(null, state.schema.text(n.textContent.replace(marker, ""))))),
                ),
              ]
            }
            // Plain text / inline-only pastes (and a lone paragraph) behave as normal.
            if (blocks.every((n) => n.type.name === "paragraph") && blocks.length <= 1) return false
            if (blocks.some((n) => n.type.name === name)) return false

            const first = blocks[0]!
            const titleInline = first.type.name === "paragraph" ? first.content : null
            const rest = titleInline ? blocks.slice(1) : blocks

            // Lists become one subtask per item; other blocks become this subtask's details.
            let newSubtasks: PMNode[] = []
            let details: PMNode[] = []
            for (const block of rest) {
              if (LIST_NODE_NAMES.includes(block.type.name)) {
                newSubtasks = newSubtasks.concat(listToSubtasks(state.schema, block, detailNames))
              } else if (detailNames.includes(block.type.name)) {
                details.push(block)
              }
            }
            if (!titleInline && details.length === 0 && newSubtasks.length === 0) return false

            const tr = state.tr
            tr.deleteSelection()
            if (titleInline) tr.insert(tr.selection.from, titleInline)

            // A still-empty title takes the first pasted item, so N items give N subtasks.
            const headerNode = tr.doc.resolve(tr.selection.from).parent
            if (headerNode.content.size === 0 && newSubtasks.length) {
              const takeover = newSubtasks.shift()!
              const at = tr.selection.from
              tr.insert(at, takeover.firstChild!.content)
              details = [...Array.from({ length: takeover.childCount - 1 }, (_, i) => takeover.child(i + 1)), ...details]
            }

            const headerEnd = tr.doc.resolve(tr.selection.from).after()
            if (details.length) tr.insert(headerEnd, details)

            if (newSubtasks.length) {
              const $now = tr.doc.resolve(tr.selection.from)
              const subtaskEnd = $now.after($now.depth - 1)
              tr.insert(subtaskEnd, newSubtasks)
              // Leave the cursor at the end of the last new subtask's title.
              const before = newSubtasks.slice(0, -1).reduce((n, node) => n + node.nodeSize, 0)
              const last = newSubtasks[newSubtasks.length - 1]!
              const target = subtaskEnd + before + last.firstChild!.nodeSize
              tr.setSelection(TextSelection.near(tr.doc.resolve(target), -1))
            }
            view.dispatch(tr.scrollIntoView())
            return true
          },
        },
      }),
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
