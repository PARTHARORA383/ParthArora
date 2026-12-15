import { Fragment, type ReactNode } from "react"

/**
 * Tiny, dependency-free inline markdown for short single-line text (note and
 * subtask titles). Output is always React elements, never HTML strings, so
 * nothing the user types can inject markup.
 *
 * Supported: `code`, **bold**, *italic* / _italic_, ~~strike~~, [text](url).
 */

// Order matters: code first (its contents are literal), then bold before italic.
const TOKEN =
    /`([^`\n]+)`|\*\*([^*\n]+?)\*\*|~~([^~\n]+?)~~|\[([^\]\n]+)\]\(([^)\s]+)\)|(?<![\w*])\*([^*\n]+?)\*(?![\w*])|(?<![\w_])_([^_\n]+?)_(?![\w_])/g

export const MARKDOWN_HINT = /`[^`\n]+`|\*\*[^*\n]+?\*\*|~~[^~\n]+?~~|\[[^\]\n]+\]\([^)\s]+\)|(?<![\w*])\*[^*\n]+?\*(?![\w*])|(?<![\w_])_[^_\n]+?_(?![\w_])/

/** True when `text` contains any markdown worth rendering. */
export const hasInlineMarkdown = (text: string) => MARKDOWN_HINT.test(text)

export function safeHref(url: string) {
    return /^(https?:\/\/|mailto:)/i.test(url) ? url : null
}

/** Renders inline markdown inside `text`. Nested marks work (bold containing italic, etc.). */
export function renderInlineMarkdown(text: string, depth = 0): ReactNode {
    if (!text) return text
    const out: ReactNode[] = []
    let last = 0
    let key = 0
    for (const match of text.matchAll(TOKEN)) {
        const index = match.index ?? 0
        if (index > last) out.push(text.slice(last, index))
        const [, code, bold, strike, label, url, italicStar, italicUnderscore] = match
        const k = `${depth}-${key++}`
        if (code !== undefined) {
            out.push(
                <code key={k} className="rounded bg-muted px-1 py-px font-mono text-[0.85em] text-foreground">
                    {code}
                </code>,
            )
        } else if (bold !== undefined) {
            out.push(<strong key={k} className="font-semibold">{renderInlineMarkdown(bold, depth + 1)}</strong>)
        } else if (strike !== undefined) {
            out.push(<del key={k}>{renderInlineMarkdown(strike, depth + 1)}</del>)
        } else if (label !== undefined && url !== undefined) {
            out.push(<MarkdownLink key={k} href={url}>{renderInlineMarkdown(label, depth + 1)}</MarkdownLink>)
        } else {
            const italic = italicStar ?? italicUnderscore ?? ""
            out.push(<em key={k}>{renderInlineMarkdown(italic, depth + 1)}</em>)
        }
        last = index + match[0].length
    }
    if (last < text.length) out.push(text.slice(last))
    return out.length === 1 ? out[0] : <Fragment>{out}</Fragment>
}

// The whole card is clickable (opens the note), so a link must not also open the sheet.
function MarkdownLink({ href, children }: { href: string; children: ReactNode }) {
    const safe = safeHref(href)
    if (!safe) return <>{children}</>
    return (
        <a
            href={safe}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
            className="underline underline-offset-2 hover:text-primary"
        >
            {children}
        </a>
    )
}

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " }
const decode = (s: string) => s.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m) => ENTITIES[m] ?? m)

const MARK_TAGS: Record<string, "strong" | "em" | "code" | "del" | "u"> = {
    strong: "strong", b: "strong", em: "em", i: "em", code: "code", s: "del", del: "del", strike: "del", u: "u",
}

/**
 * Editor HTML -> a one-line inline preview that keeps bold / italic / code /
 * strike / underline / links. Block tags become spaces; every other tag is dropped.
 */
export function renderInlineHtml(html: string): ReactNode {
    const tokens = html.match(/<[^>]+>|[^<]+/g) ?? []
    type Frame = { tag: string; kids: ReactNode[]; href?: string }
    const root: Frame = { tag: "root", kids: [] }
    const stack: Frame[] = [root]
    let key = 0
    const top = () => stack[stack.length - 1]!

    // Blocks stay on their own lines (so a list reads as a list); the card clamps the height.
    let atLineStart = true
    const lists: { ordered: boolean; n: number }[] = []
    const lineBreak = () => {
        if (!atLineStart) top().kids.push(<br key={`b${key++}`} />)
        atLineStart = true
    }

    const close = () => {
        const frame = stack.pop()!
        const k = `h${key++}`
        const kids = frame.kids
        let node: ReactNode
        if (frame.tag === "strong") node = <strong key={k} className="font-semibold">{kids}</strong>
        else if (frame.tag === "em") node = <em key={k}>{kids}</em>
        else if (frame.tag === "del") node = <del key={k}>{kids}</del>
        else if (frame.tag === "u") node = <u key={k}>{kids}</u>
        else if (frame.tag === "code") node = <code key={k} className="rounded bg-muted px-1 py-px font-mono text-[0.85em]">{kids}</code>
        else node = <MarkdownLink key={k} href={frame.href ?? ""}>{kids}</MarkdownLink>
        top().kids.push(node)
    }

    const BLOCK = /^(p|div|h[1-6]|blockquote|pre)$/

    for (const token of tokens) {
        if (token.startsWith("<")) {
            const closing = token.startsWith("</")
            const name = (token.match(/^<\/?\s*([a-zA-Z0-9]+)/)?.[1] ?? "").toLowerCase()
            if (closing) {
                const wanted = MARK_TAGS[name] ?? (name === "a" ? "a" : null)
                if (wanted && stack.some((f) => f.tag === wanted)) {
                    while (stack.length > 1 && top().tag !== wanted) close()
                    if (stack.length > 1) close()
                }
                if (name === "ul" || name === "ol") lists.pop()
            } else if (MARK_TAGS[name]) {
                stack.push({ tag: MARK_TAGS[name], kids: [] })
            } else if (name === "a") {
                stack.push({ tag: "a", kids: [], href: decode(token.match(/href="([^"]*)"/)?.[1] ?? "") })
            } else if (name === "ul" || name === "ol") {
                lists.push({ ordered: name === "ol", n: 0 })
            } else if (name === "li") {
                lineBreak()
                const list = lists[lists.length - 1]
                if (list) {
                    list.n += 1
                    top().kids.push(<span key={`m${key++}`} className="mr-1">{list.ordered ? `${list.n}.` : "\u2022"}</span>)
                }
            } else if (name === "br" || BLOCK.test(name)) {
                lineBreak()
            }
        } else {
            top().kids.push(<Fragment key={`t${key++}`}>{renderInlineMarkdown(decode(token), key)}</Fragment>)
            if (token.trim()) atLineStart = false
        }
    }
    while (stack.length > 1) close()
    return <Fragment>{root.kids}</Fragment>
}
