import * as React from "react"
import { CodeBlock as TiptapCodeBlock } from "@tiptap/extension-code-block"
import { Plugin, PluginKey } from "@tiptap/pm/state"
import { Decoration, DecorationSet, type EditorView } from "@tiptap/pm/view"
import { NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react"
import { bundledLanguagesInfo, codeToTokens, type ThemedToken } from "shiki"
import {
  CodeBlock,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockSelect,
  CodeBlockSelectTrigger,
  CodeBlockSelectValue,
} from "../../components/code-block"
import { SelectContent, SelectItem } from "../../components/select"

// ---------------------------------------------------------------------------
// Languages: every language Shiki ships (242, plus their aliases)
// ---------------------------------------------------------------------------

const PLAIN = "plaintext"

type LanguageOption = { id: string; name: string }

const LANGUAGE_OPTIONS: LanguageOption[] = [
  { id: PLAIN, name: "Plain text" },
  ...[...bundledLanguagesInfo]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(({ id, name }) => ({ id, name })),
]

/** Every id and alias -> canonical language id. */
const LANGUAGE_BY_NAME = new Map<string, string>()
for (const info of bundledLanguagesInfo) {
  LANGUAGE_BY_NAME.set(info.id, info.id)
  for (const alias of info.aliases ?? []) LANGUAGE_BY_NAME.set(alias, info.id)
}

/** Canonical Shiki language id for a stored language / fence name, or null for plain text. */
function resolveLanguage(language: string | null | undefined): string | null {
  if (!language) return null
  return LANGUAGE_BY_NAME.get(language.toLowerCase()) ?? null
}

// ---------------------------------------------------------------------------
// Highlighting: Shiki tokens applied as ProseMirror decorations, so the block
// stays a normal editable text block.
// ---------------------------------------------------------------------------

const THEMES = { light: "github-light", dark: "github-dark-default" } as const
const MAX_CACHED = 200

const tokenCache = new Map<string, ThemedToken[][]>()
const pending = new Set<string>()
const highlightKey = new PluginKey<null>("codeBlockHighlight")

/** Reuse the previous tokens while new ones load, shifting those after the edited region. */
function carryOver(oldText: string, newText: string, tokens: ThemedToken[][]): ThemedToken[][] {
  const max = Math.min(oldText.length, newText.length)
  let prefix = 0
  while (prefix < max && oldText[prefix] === newText[prefix]) prefix++
  let suffix = 0
  while (suffix < max - prefix && oldText[oldText.length - 1 - suffix] === newText[newText.length - 1 - suffix]) suffix++
  const delta = newText.length - oldText.length
  const oldTail = oldText.length - suffix
  return tokens.map((line) =>
    line.flatMap((token) => {
      const end = token.offset + token.content.length
      if (end <= prefix) return [token]
      if (token.offset >= oldTail) return [{ ...token, offset: token.offset + delta }]
      return []
    }),
  )
}

function styleOf(token: ThemedToken): string | null {
  const style = token.htmlStyle
  if (!style) return null
  const light = style["--shiki-light"]
  const dark = style["--shiki-dark"]
  if (!light && !dark) return null
  return `--shiki-light:${light ?? "inherit"};--shiki-dark:${dark ?? "inherit"}`
}

function highlightPlugin(nodeName: string) {
  let view: EditorView | null = null
  const previous = new Map<number, { text: string; tokens: ThemedToken[][] }>()

  const schedule = (lang: string, text: string, cacheKey: string) => {
    if (pending.has(cacheKey)) return
    pending.add(cacheKey)
    codeToTokens(text, { lang: lang as never, themes: THEMES, defaultColor: false })
      .then(({ tokens }) => {
        tokenCache.set(cacheKey, tokens)
        if (tokenCache.size > MAX_CACHED) tokenCache.delete(tokenCache.keys().next().value as string)
      })
      .catch(() => {
        /* unknown/failed language: stays plain */
      })
      .finally(() => {
        pending.delete(cacheKey)
        // Re-run decorations now that the tokens are cached.
        view?.dispatch(view.state.tr.setMeta(highlightKey, "refresh"))
      })
  }

  return new Plugin<null>({
    key: highlightKey,
    state: { init: () => null, apply: () => null },
    view: (editorView) => {
      view = editorView
      return {
        destroy: () => {
          view = null
        },
      }
    },
    props: {
      decorations(state) {
        const decorations: Decoration[] = []
        let blockIndex = 0
        state.doc.descendants((node, pos) => {
          if (node.type.name !== nodeName) return
          const index = blockIndex++
          const lang = resolveLanguage(node.attrs.language as string | null)
          const text = node.textContent
          if (!lang || !text) return false

          const cacheKey = `${lang}\u0000${text}`
          let tokens = tokenCache.get(cacheKey)
          if (tokens) {
            previous.set(index, { text, tokens })
          } else {
            schedule(lang, text, cacheKey)
            const before = previous.get(index)
            if (before) tokens = carryOver(before.text, text, before.tokens)
          }
          if (!tokens) return false

          for (const line of tokens) {
            for (const token of line) {
              const style = styleOf(token)
              if (!style || token.content.length === 0) continue
              const from = pos + 1 + token.offset
              decorations.push(Decoration.inline(from, from + token.content.length, { class: "ui-tok", style }))
            }
          }
          return false
        })
        return DecorationSet.create(state.doc, decorations)
      },
    },
  })
}

// ---------------------------------------------------------------------------
// Node view: Kibo's code block chrome (header, language select, copy button)
// around the editable code.
// ---------------------------------------------------------------------------

function CodeBlockView({ node, updateAttributes, editor }: NodeViewProps) {
  const language = resolveLanguage(node.attrs.language as string | null) ?? PLAIN
  const label = LANGUAGE_OPTIONS.find((option) => option.id === language)?.name ?? language

  return (
    <NodeViewWrapper className="ui-code-block my-2">
      <CodeBlock
        data={[{ language, filename: label, code: node.textContent }]}
        value={language}
        className="size-auto"
      >
        <CodeBlockHeader contentEditable={false} className="justify-between">
          <CodeBlockSelect
            value={language}
            disabled={!editor.isEditable}
            onValueChange={(next) => updateAttributes({ language: next === PLAIN ? null : next })}
          >
            <CodeBlockSelectTrigger className="h-7 gap-1 px-2">
              <CodeBlockSelectValue>{label}</CodeBlockSelectValue>
            </CodeBlockSelectTrigger>
            <SelectContent className="max-h-72">
              {LANGUAGE_OPTIONS.map((option) => (
                <SelectItem key={option.id} value={option.id} className="text-sm">
                  {option.name}
                </SelectItem>
              ))}
            </SelectContent>
          </CodeBlockSelect>
          <CodeBlockCopyButton className="size-7" />
        </CodeBlockHeader>
        <pre className="m-0 overflow-x-auto bg-transparent p-3 font-mono text-sm leading-relaxed">
          <NodeViewContent as={"code" as unknown as "div"} />
        </pre>
      </CodeBlock>
    </NodeViewWrapper>
  )
}

/** The editor's code block: any Shiki language, syntax colours, language picker, copy button. */
export const CodeBlockShiki = TiptapCodeBlock.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CodeBlockView)
  },
  addProseMirrorPlugins() {
    return [...(this.parent?.() ?? []), highlightPlugin(this.name)]
  },
})
