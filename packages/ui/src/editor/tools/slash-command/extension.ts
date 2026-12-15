import { Extension, type Editor } from "@tiptap/core"
import Suggestion, { SuggestionPluginKey, exitSuggestion, type SuggestionOptions } from "@tiptap/suggestion"
import { ReactRenderer } from "@tiptap/react"
import { SlashCommandMenu, type SlashCommandMenuHandle } from "./menu"
import { filterSlashCommandItems, getEnabledSlashCommandItems, type SlashCommandItem } from "./items"
import type { EditorFeatures } from "../../types"
import { stepIntoSubtaskDetails } from "../../subtask"

export type SlashCommandOptions = {
  features: EditorFeatures
  suggestion: Omit<SuggestionOptions<SlashCommandItem>, "editor">
}

export type SlashCommandStorage = {
  /** True while the menu was opened via the drag-handle "+" button rather than by typing "/". */
  autoTriggered: boolean
  /** True once an item's command has run for the current suggestion session. */
  commandExecuted: boolean
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    slashCommand: {
      /** Insert "/" at the cursor and open the slash menu, without leaving a stray "/" if dismissed. */
      openSlashMenu: () => ReturnType
    }
  }
}

/**
 * Run a menu item. Blocks chosen from a subtask's header go inside it as details (the
 * "Subtask" item itself can't nest, so it keeps placing the new subtask after the block).
 */
function runItem(item: SlashCommandItem, editor: Editor, range: { from: number; to: number }) {
  const target = item.title === "Subtask" ? range : stepIntoSubtaskDetails(editor, range)
  item.command({ editor, range: target })
}

export const SlashCommand = Extension.create<SlashCommandOptions, SlashCommandStorage>({
  name: "slashCommand",

  addOptions() {
    return {
      features: {},
      suggestion: {
        char: "/",
        startOfLine: false,
      },
    }
  },

  addStorage() {
    return {
      autoTriggered: false,
      commandExecuted: false,
    }
  },

  addCommands() {
    return {
      openSlashMenu:
        () =>
        ({ chain }) => {
          this.storage.autoTriggered = true
          this.storage.commandExecuted = false
          return chain().insertContent("/").run()
        },
    }
  },

  addProseMirrorPlugins() {
    const { features } = this.options
    const enabledItems = getEnabledSlashCommandItems(features)
    const editor = this.editor
    const storage = this.storage

    return [
      Suggestion<SlashCommandItem>({
        editor,
        items: ({ query }) => filterSlashCommandItems(enabledItems, query),
        render: () => {
          let component: ReactRenderer<SlashCommandMenuHandle> | null = null
          let unmount: (() => void) | null = null

          const requestExit = () => exitSuggestion(editor.view, SuggestionPluginKey)

          return {
            onStart: (props) => {
              component = new ReactRenderer(SlashCommandMenu, {
                props: {
                  items: props.items,
                  command: (item: SlashCommandItem) => runItem(item, props.editor, props.range),
                  onClose: requestExit,
                },
                editor: props.editor,
              })
              unmount = props.mount(component.element)
            },
            onUpdate: (props) => {
              component?.updateProps({
                items: props.items,
                command: (item: SlashCommandItem) => runItem(item, props.editor, props.range),
                onClose: requestExit,
              })
            },
            onKeyDown: (props) => {
              if (props.event.key === "Escape") {
                requestExit()
                return true
              }
              return component?.ref?.onKeyDown(props.event) ?? false
            },
            onExit: (props) => {
              unmount?.()
              component?.destroy()

              if (storage.autoTriggered && !storage.commandExecuted) {
                const { range } = props
                const text = props.editor.state.doc.textBetween(range.from, range.to)
                if (text === "/") {
                  props.editor.chain().deleteRange(range).run()
                }
              }

              storage.autoTriggered = false
              storage.commandExecuted = false
            },
          }
        },
        ...this.options.suggestion,
        command: ({ editor, range, props }) => {
          storage.commandExecuted = true
          props.command({ editor, range })
        },
      }),
    ]
  },
})
