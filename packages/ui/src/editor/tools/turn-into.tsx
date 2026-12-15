import * as React from "react"
import type { Editor } from "@tiptap/core"
import {
  Check,
  CheckSquare,
  ChevronDown,
  Code2,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  ListTodo,
  Quote,
  Text,
  type LucideIcon,
} from "lucide-react"
import { cn } from "../../lib/utils"
import { TextSelection } from "@tiptap/pm/state"
import type { Node as PMNode } from "@tiptap/pm/model"
import { SUBTASK_NODE_NAME, turnSelectionIntoSubtasks } from "../subtask"

type BlockType = "subtask" | "text" | "h1" | "h2" | "h3" | "bullet" | "ordered" | "task" | "quote" | "code"

type BlockOption = { type: BlockType; label: string; icon: LucideIcon; node?: string }

const OPTIONS: BlockOption[] = [
  { type: "text", label: "Text", icon: Text },
  { type: "h1", label: "Heading 1", icon: Heading1, node: "heading" },
  { type: "h2", label: "Heading 2", icon: Heading2, node: "heading" },
  { type: "h3", label: "Heading 3", icon: Heading3, node: "heading" },
  { type: "bullet", label: "Bullet List", icon: List, node: "bulletList" },
  { type: "ordered", label: "Numbered List", icon: ListOrdered, node: "orderedList" },
  { type: "task", label: "To-do List", icon: ListTodo, node: "taskList" },
  { type: "quote", label: "Quote", icon: Quote, node: "blockquote" },
  { type: "code", label: "Code Block", icon: Code2, node: "codeBlock" },
  { type: "subtask", label: "Subtask", icon: CheckSquare, node: "subtask" },
]

/** The block type at the selection (the first matching one wins). */
export function currentBlockType(editor: Editor): BlockType {
  if (editor.isActive("heading", { level: 1 })) return "h1"
  if (editor.isActive("heading", { level: 2 })) return "h2"
  if (editor.isActive("heading", { level: 3 })) return "h3"
  if (editor.isActive("taskList")) return "task"
  if (editor.isActive("bulletList")) return "bullet"
  if (editor.isActive("orderedList")) return "ordered"
  if (editor.isActive("codeBlock")) return "code"
  if (editor.isActive("blockquote")) return "quote"
  return "text"
}

/** Anywhere inside a subtask (title or description). Subtasks can't nest. */
export function selectionInSubtask(editor: Editor): boolean {
  const { $from } = editor.state.selection
  for (let depth = $from.depth; depth > 0; depth--) {
    if ($from.node(depth).type.name === "subtask") return true
  }
  return false
}

/** A subtask's title line can't change type (it would pull the title out of the block). */
export function selectionInSubtaskHeader(editor: Editor): boolean {
  const { $from } = editor.state.selection
  for (let depth = $from.depth; depth > 0; depth--) {
    if ($from.node(depth).type.name === "subtask") return $from.index(depth) === 0
  }
  return false
}

/** Turn the selected blocks into `target`, whatever they are now. */
export function turnInto(editor: Editor, target: BlockType) {
  if (target === "subtask") {
    turnSelectionIntoSubtasks(editor)
    return
  }
  const current = currentBlockType(editor)
  if (current === target) return

  // 1. Unwrap whatever wraps the text now, so every conversion starts from plain blocks.
  for (let i = 0; i < 6 && ["bullet", "ordered", "task"].includes(currentBlockType(editor)); i++) {
    const item = currentBlockType(editor) === "task" ? "taskItem" : "listItem"
    if (!editor.chain().focus().liftListItem(item).run()) break
  }
  if (currentBlockType(editor) === "quote" && target !== "quote") editor.chain().focus().lift("blockquote").run()

  // 2. Headings and code blocks can't sit inside list items or keep marks: plain text first.
  const now = currentBlockType(editor)
  if ((now === "h1" || now === "h2" || now === "h3" || now === "code") && target !== now) {
    editor.chain().focus().setParagraph().run()
  }

  // 3. Apply the target.
  const chain = editor.chain().focus()
  switch (target) {
    case "text":
      chain.setParagraph().run()
      break
    case "h1":
    case "h2":
    case "h3":
      chain.setHeading({ level: Number(target[1]) as 1 | 2 | 3 }).run()
      break
    case "bullet":
      chain.toggleBulletList().run()
      break
    case "ordered":
      chain.toggleOrderedList().run()
      break
    case "task":
      chain.toggleTaskList().run()
      break
    case "quote":
      chain.setBlockquote().run()
      break
    case "code":
      chain.setCodeBlock().run()
      break
  }
}

const LIST_TARGETS = { bullet: ["bulletList", "listItem"], ordered: ["orderedList", "listItem"], task: ["taskList", "taskItem"] } as const

/**
 * Turn the selected subtasks back into ordinary content. List targets give one item per
 * subtask (title first, description nested inside it); every other target unwraps the
 * subtask to a title paragraph followed by its description, then converts the title.
 */
export function turnSubtasksInto(editor: Editor, target: Exclude<BlockType, "subtask">) {
  const { state } = editor
  const { from, to } = state.selection
  const { doc, schema } = state

  // Top-level blocks from the first to the last subtask the selection touches.
  let start = -1
  let end = -1
  doc.forEach((node, offset) => {
    const nodeEnd = offset + node.nodeSize
    if (node.type.name === SUBTASK_NODE_NAME && offset < to && nodeEnd > from) {
      if (start === -1) start = offset
      end = nodeEnd
    }
  })
  if (start === -1) return

  const children: PMNode[] = []
  doc.nodesBetween(start, end, (node, _pos, parent) => {
    if (parent === doc) children.push(node)
    return false
  })

  const paragraph = schema.nodes.paragraph!
  const titleOf = (subtask: PMNode) => paragraph.create(null, subtask.firstChild!.content)
  const detailsOf = (subtask: PMNode) => {
    const rest: PMNode[] = []
    subtask.forEach((child, _offset, index) => {
      if (index > 0) rest.push(child)
    })
    return rest
  }

  const tr = state.tr
  if (target in LIST_TARGETS) {
    const [listName, itemName] = LIST_TARGETS[target as keyof typeof LIST_TARGETS]
    const listType = schema.nodes[listName]
    const itemType = schema.nodes[itemName]
    if (!listType || !itemType) return

    const replacement: PMNode[] = []
    let run: PMNode[] = []
    const flush = () => {
      if (run.length) replacement.push(listType.create(null, run))
      run = []
    }
    for (const node of children) {
      if (node.type.name === SUBTASK_NODE_NAME) {
        const attrs = target === "task" ? { checked: Boolean(node.attrs.done) } : null
        run.push(itemType.create(attrs, [titleOf(node), ...detailsOf(node)]))
      } else {
        flush()
        replacement.push(node)
      }
    }
    flush()
    tr.replaceWith(start, end, replacement)
    tr.setSelection(TextSelection.near(tr.doc.resolve(start + 1)))
    editor.view.dispatch(tr.scrollIntoView())
    editor.commands.focus()
    return
  }

  // Unwrap: title paragraph + description at the top level.
  const replacement: PMNode[] = []
  const titleOffsets: number[] = []
  let offset = start
  for (const node of children) {
    const pieces = node.type.name === SUBTASK_NODE_NAME ? [titleOf(node), ...detailsOf(node)] : [node]
    if (node.type.name === SUBTASK_NODE_NAME) titleOffsets.push(offset)
    for (const piece of pieces) {
      replacement.push(piece)
      offset += piece.nodeSize
    }
  }
  tr.replaceWith(start, end, replacement)
  editor.view.dispatch(tr)

  // Convert each title (last first, so earlier positions stay valid).
  if (target !== "text") {
    for (const pos of [...titleOffsets].reverse()) {
      editor.view.dispatch(editor.state.tr.setSelection(TextSelection.near(editor.state.doc.resolve(pos + 1))))
      turnInto(editor, target)
    }
  } else {
    editor.view.dispatch(editor.state.tr.setSelection(TextSelection.near(editor.state.doc.resolve(titleOffsets[0]! + 1))))
  }
  editor.commands.focus()
}

/**
 * First toolbar item: shows the current block type; hovering it opens a menu of every
 * type, and picking one converts the selected blocks.
 */
export function TurnIntoMenu({ editor }: { editor: Editor }) {
  const [open, setOpen] = React.useState(false)
  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    closeTimer.current = null
  }
  const openNow = () => {
    cancelClose()
    setOpen(true)
  }
  const closeSoon = () => {
    cancelClose()
    closeTimer.current = setTimeout(() => setOpen(false), 150)
  }
  React.useEffect(() => cancelClose, [])

  const inHeader = selectionInSubtaskHeader(editor)
  const current = inHeader ? null : currentBlockType(editor)
  const inSubtask = selectionInSubtask(editor)
  const options = OPTIONS.filter(
    (option) => (!option.node || editor.schema.nodes[option.node]) && !(option.type === "subtask" && inSubtask),
  )
  const active = inHeader
    ? { type: "subtask" as const, label: "Subtask", icon: CheckSquare }
    : (options.find((option) => option.type === current) ?? options[0]!)
  const ActiveIcon = active.icon

  return (
    <div className="relative" onMouseEnter={openNow} onMouseLeave={closeSoon}>
      <button
        type="button"
        aria-label="Turn into"
        aria-haspopup="menu"
        aria-expanded={open}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "flex h-7 items-center gap-1 rounded-md px-2 text-sm text-foreground hover:bg-accent",
          open && "bg-accent",
        )}
      >
        <ActiveIcon className="size-4" />
        <span className="whitespace-nowrap">{active.label}</span>
        <ChevronDown className="size-3.5 text-muted-foreground" />
      </button>

      {open && (
        // pt-1 (not a margin) keeps the pointer inside the hover area while crossing the gap.
        <div className="absolute top-full left-0 z-10 pt-1">
          <div role="menu" className="w-48 rounded-lg border bg-popover p-1 shadow-md">
            <div className="px-2 py-1 text-xs text-muted-foreground">Turn into</div>
            {options.map(({ type, label, icon: Icon }) => (
              <button
                key={type}
                type="button"
                role="menuitem"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  if (inHeader) turnSubtasksInto(editor, type as Exclude<BlockType, "subtask">)
                  else turnInto(editor, type)
                  setOpen(false)
                }}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-foreground hover:bg-accent"
              >
                <Icon className="size-4 text-muted-foreground" />
                <span className="flex-1 text-left">{label}</span>
                {type === current && <Check className="size-4" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
