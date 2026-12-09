export type EditorFeatures = {
  headings?: boolean
  tables?: boolean
  images?: boolean
  taskLists?: boolean
  codeBlocks?: boolean
  slashCommands?: boolean
  dragHandle?: boolean
}

export type EditorConfig = {
  placeholder?: string
  features?: EditorFeatures
  editable?: boolean
}

export type EditorProps = {
  config?: EditorConfig
  content?: string
  onChange?: (content: string) => void
  className?: string
}
