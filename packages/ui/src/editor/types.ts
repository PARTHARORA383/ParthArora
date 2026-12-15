import type { Editor as TiptapEditor, Extensions } from "@tiptap/core"

export type EditorFeatures = {
  headings?: boolean
  tables?: boolean
  images?: boolean
  taskLists?: boolean
  codeBlocks?: boolean
  slashCommands?: boolean
  dragHandle?: boolean
  /** Inline subtask blocks ("/subtask"). Requires the Subtask extension in `config.extensions`. */
  subtasks?: boolean
}

export type EditorConfig = {
  placeholder?: string
  features?: EditorFeatures
  editable?: boolean
  /** Extra extensions appended after the built-in ones. */
  extensions?: Extensions
}

export type EditorProps = {
  config?: EditorConfig
  content?: string
  onChange?: (content: string) => void
  className?: string
  /** Called once with the underlying TipTap editor, once it has been created. */
  onEditorReady?: (editor: TiptapEditor) => void
}
