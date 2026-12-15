// Helpers for the subtask placeholders stored inside a note's `content` HTML.
//
// The editor stores each inline subtask block as
//   <div data-type="subtask" data-subtask-id="<uuid>"></div>
// The document only says WHERE a subtask sits; the subtask's data (title,
// done, deadline, details) lives in its own `notes` row.

// Matches a quoted-attribute-aware run of tag attributes, so values that
// contain ">" cannot end the tag early. Plain text can never match because
// "<div" is always escaped in text nodes.
const ATTRS = `(?:[^>"]|"[^"]*")*`
const SUBTASK_TAG = `<div${ATTRS}\\sdata-subtask-id="([^"]+)"${ATTRS}>`

export function extractSubtaskIds(content: string | null | undefined): string[] {
    if (!content) return []
    return [...content.matchAll(new RegExp(SUBTASK_TAG, "g"))].map((match) => match[1]!)
}

// Reduce every subtask block to a bare reference so row data is never
// duplicated inside the document.
export function normalizeSubtaskContent(content: string): string {
    return content.replace(
        new RegExp(`${SUBTASK_TAG}[\\s\\S]*?<\\/div>`, "g"),
        (_match, id: string) => `<div data-type="subtask" data-subtask-id="${id}"></div>`,
    )
}
