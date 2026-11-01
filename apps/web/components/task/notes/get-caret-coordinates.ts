// A plain <textarea> has no API for "where on screen is character N" (unlike
// a contentEditable element, which can answer that with Range.getClientRects).
// The standard workaround: mirror the textarea's text (and every CSS property
// that affects line wrapping) into a hidden, identically-sized div, drop a
// marker span at the position we care about, and read its offset there.
const MIRRORED_PROPERTIES = [
    "boxSizing",
    "width",
    "borderTopWidth",
    "borderRightWidth",
    "borderBottomWidth",
    "borderLeftWidth",
    "paddingTop",
    "paddingRight",
    "paddingBottom",
    "paddingLeft",
    "fontStyle",
    "fontVariant",
    "fontWeight",
    "fontSize",
    "lineHeight",
    "fontFamily",
    "textAlign",
    "textTransform",
    "textIndent",
    "letterSpacing",
    "wordSpacing",
    "tabSize",
] as const

let mirrorDiv: HTMLDivElement | null = null

function getMirrorDiv() {
    if (!mirrorDiv) {
        mirrorDiv = document.createElement("div")
        mirrorDiv.style.position = "absolute"
        mirrorDiv.style.visibility = "hidden"
        mirrorDiv.style.top = "0"
        mirrorDiv.style.left = "-9999px"
        mirrorDiv.style.whiteSpace = "pre-wrap"
        mirrorDiv.style.wordWrap = "break-word"
        document.body.appendChild(mirrorDiv)
    }
    return mirrorDiv
}

/**
 * The on-screen position of character `position` in `textarea`, relative to
 * the textarea's own top-left corner (add its `getBoundingClientRect()` to
 * place it on screen) — used to anchor a floating toolbar over wherever the
 * user's text selection actually is.
 */
export function getCaretCoordinates(textarea: HTMLTextAreaElement, position: number) {
    const div = getMirrorDiv()
    const computed = window.getComputedStyle(textarea)

    for (const prop of MIRRORED_PROPERTIES) {
        div.style[prop as never] = computed[prop as never]
    }
    div.style.width = `${textarea.offsetWidth}px`

    div.textContent = textarea.value.slice(0, position)
    const span = document.createElement("span")
    // A trailing space: an empty span at the very end of a line can collapse
    // to zero width and report a wrong (previous line's) offset.
    span.textContent = textarea.value.slice(position) || "​"
    div.appendChild(span)

    const top = span.offsetTop - textarea.scrollTop
    const left = span.offsetLeft - textarea.scrollLeft
    const height = span.offsetHeight

    div.textContent = ""

    return { top, left, height }
}
