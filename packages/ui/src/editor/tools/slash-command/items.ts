import {
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  ListTodo,
  CheckSquare,
  Code2,
  Quote,
  Minus,
  Image as ImageIcon,
  Table as TableIcon,
  Text,
  Link as LinkIcon,
  FileText,
  type LucideIcon,
} from "lucide-react"
import type { Editor, Range } from "@tiptap/core"
import type { EditorFeatures } from "../../types"
import { insertSubtaskBlock } from "../../subtask"

export type SlashCommandCategory = "Basic tools" | "Media"

export type SlashCommandItem = {
  title: string
  description: string
  icon: LucideIcon
  keywords?: string[]
  /** Short right-aligned hint, e.g. the markdown shortcut for this block. */
  badge?: string
  /** Section this item is grouped under in the menu. */
  category: SlashCommandCategory
  /** Gate this item behind an editor feature flag; omit if always available. */
  feature?: keyof EditorFeatures
  command: (props: { editor: Editor; range: Range }) => void
}

export const SLASH_COMMAND_ITEMS: SlashCommandItem[] = [
  {
    title: "Text",
    category: "Basic tools",
    description: "Just start writing with plain text",
    icon: Text,
    keywords: ["paragraph", "p"],
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setParagraph().run()
    },
  },
  {
    title: "Heading 1",
    category: "Basic tools",
    badge: "#",
    description: "Big section heading",
    icon: Heading1,
    keywords: ["h1", "title"],
    feature: "headings",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleHeading({ level: 1 }).run()
    },
  },
  {
    title: "Heading 2",
    category: "Basic tools",
    badge: "##",
    description: "Medium section heading",
    icon: Heading2,
    keywords: ["h2", "subtitle"],
    feature: "headings",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleHeading({ level: 2 }).run()
    },
  },
  {
    title: "Heading 3",
    category: "Basic tools",
    badge: "###",
    description: "Small section heading",
    icon: Heading3,
    keywords: ["h3"],
    feature: "headings",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleHeading({ level: 3 }).run()
    },
  },
  {
    title: "Bullet List",
    category: "Basic tools",
    badge: "-",
    description: "Create a simple bullet list",
    icon: List,
    keywords: ["ul", "unordered"],
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleBulletList().run()
    },
  },
  {
    title: "Numbered List",
    category: "Basic tools",
    badge: "1.",
    description: "Create a list with numbering",
    icon: ListOrdered,
    keywords: ["ol", "ordered"],
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleOrderedList().run()
    },
  },
  {
    title: "To-do List",
    category: "Basic tools",
    badge: "[]",
    description: "Track tasks with a checklist",
    icon: ListTodo,
    keywords: ["todo", "task", "checkbox"],
    feature: "taskLists",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleTaskList().run()
    },
  },
  {
    title: "Subtask",
    category: "Basic tools",
    description: "A trackable subtask with its own deadline",
    icon: CheckSquare,
    keywords: ["subtask", "sub-task", "task", "step"],
    feature: "subtasks",
    command: ({ editor, range }) => {
      insertSubtaskBlock(editor, range)
    },
  },
  {
    title: "Code Block",
    category: "Basic tools",
    badge: "```",
    description: "Capture a code snippet",
    icon: Code2,
    keywords: ["code", "snippet"],
    feature: "codeBlocks",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setCodeBlock().run()
    },
  },
  {
    title: "Quote",
    category: "Basic tools",
    badge: ">",
    description: "Capture a quote",
    icon: Quote,
    keywords: ["blockquote", "citation"],
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setBlockquote().run()
    },
  },
  {
    title: "Divider",
    category: "Basic tools",
    badge: "---",
    description: "Visually divide sections",
    icon: Minus,
    keywords: ["hr", "line", "separator"],
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setHorizontalRule().run()
    },
  },
  {
    title: "Table",
    category: "Basic tools",
    description: "Insert a 3x3 table",
    icon: TableIcon,
    keywords: ["grid"],
    feature: "tables",
    command: ({ editor, range }) => {
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
        .run()
    },
  },
  {
    title: "Image",
    category: "Media",
    description: "Embed an image from a URL",
    icon: ImageIcon,
    keywords: ["img", "picture", "embed"],
    feature: "images",
    command: ({ editor, range }) => {
      const src = window.prompt("Image URL")
      if (!src) return
      editor.chain().focus().deleteRange(range).setImage({ src }).run()
    },
  },
  {
    title: "Link",
    category: "Media",
    description: "Insert a link to a URL",
    icon: LinkIcon,
    keywords: ["url", "hyperlink"],
    command: ({ editor, range }) => {
      const url = window.prompt("URL")
      if (!url) return
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .insertContent({ type: "text", text: url, marks: [{ type: "link", attrs: { href: url } }] })
        .run()
    },
  },
  {
    title: "Document",
    category: "Media",
    description: "Link out to a document",
    icon: FileText,
    keywords: ["file", "pdf", "attachment"],
    command: ({ editor, range }) => {
      const url = window.prompt("Document URL")
      if (!url) return
      const label = url.split("/").pop() || "Document"
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .insertContent({ type: "text", text: label, marks: [{ type: "link", attrs: { href: url } }] })
        .run()
    },
  },
]

export function getEnabledSlashCommandItems(features: EditorFeatures = {}): SlashCommandItem[] {
  return SLASH_COMMAND_ITEMS.filter((item) => !item.feature || features[item.feature])
}

export function filterSlashCommandItems(items: SlashCommandItem[], query: string): SlashCommandItem[] {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return items
  return items.filter((item) => {
    const haystack = [item.title, ...(item.keywords ?? [])].join(" ").toLowerCase()
    return haystack.includes(normalized)
  })
}
