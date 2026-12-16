import StarterKit from "@tiptap/starter-kit"
import { Placeholder } from "@tiptap/extension-placeholder"
import { TaskList } from "@tiptap/extension-task-list"
import { TaskItem } from "@tiptap/extension-task-item"
import { TableKit } from "@tiptap/extension-table"
import { Image } from "@tiptap/extension-image"
import type { Extensions } from "@tiptap/core"
import { SlashCommand } from "./tools/slash-command"
import { EmptyLinePlus } from "./tools/empty-line-plus"
import { CodeBlockShiki } from "./tools/code-block"
import type { EditorConfig, EditorFeatures } from "./types"

export function resolveFeatures(config: EditorConfig = {}): EditorFeatures {
  return {
    headings: true,
    tables: false,
    images: false,
    taskLists: true,
    codeBlocks: true,
    slashCommands: true,
    dragHandle: true,
    subtasks: false,
    emptyLinePlus: false,
    ...config.features,
  }
}

export function buildExtensions(config: EditorConfig = {}) {
  const features = resolveFeatures(config)

  const extensions: Extensions = [
    StarterKit.configure({
      heading: features.headings
        ? { levels: [1, 2, 3], HTMLAttributes: { class: "font-semibold tracking-tight scroll-m-20" } }
        : false,
      // Replaced below by CodeBlockShiki (syntax colours, language picker, copy button).
      codeBlock: false,
      bulletList: { HTMLAttributes: { class: "list-disc pl-6" } },
      orderedList: { HTMLAttributes: { class: "list-decimal pl-6" } },
      blockquote: { HTMLAttributes: { class: "border-l-2 pl-4 italic text-muted-foreground" } },
      horizontalRule: { HTMLAttributes: { class: "my-4 border-t" } },
      code: { HTMLAttributes: { class: "rounded bg-muted px-1.5 py-0.5 font-mono text-sm" } },
      link: { HTMLAttributes: { class: "text-primary underline underline-offset-4" } },
    }),
    Placeholder.configure({
      placeholder: config.placeholder ?? "Start writing…",
    }),
  ]

  if (features.codeBlocks) {
    extensions.push(CodeBlockShiki.configure({ HTMLAttributes: { class: "rounded-md bg-muted p-3 font-mono text-sm" } }))
  }

  if (features.taskLists) {
    extensions.push(
      TaskList.configure({ HTMLAttributes: { class: "list-none pl-2" } }),
      TaskItem.configure({ nested: true, HTMLAttributes: { class: "flex items-start gap-2" } }),
    )
  }

  if (features.tables) {
    extensions.push(
      TableKit.configure({
        table: { HTMLAttributes: { class: "w-full border-collapse" } },
        tableCell: { HTMLAttributes: { class: "border p-2 align-top" } },
        tableHeader: { HTMLAttributes: { class: "border bg-muted p-2 text-left font-medium" } },
      }),
    )
  }

  if (features.images) {
    extensions.push(Image.configure({ HTMLAttributes: { class: "rounded-md" } }))
  }

  if (features.slashCommands) {
    extensions.push(SlashCommand.configure({ features }))
  }

  if (features.emptyLinePlus && features.slashCommands) {
    extensions.push(EmptyLinePlus.configure({ onOpen: config.onEmptyLinePlusClick }))
  }

  if (config.extensions) {
    extensions.push(...config.extensions)
  }

  return extensions
}
