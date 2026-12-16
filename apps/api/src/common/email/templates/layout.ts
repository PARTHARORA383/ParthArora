/**
 * Shared shell for every email: header, white card, footer. Table layout with inline
 * styles because that is what email clients (Outlook, Gmail) render reliably.
 */

export const BRAND = {
  name: "Task Board",
  blue: "#2563eb",
  ink: "#0f172a",
  muted: "#64748b",
  line: "#e2e8f0",
  page: "#f8fafc",
} as const

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"

/** Escape text before putting it in HTML. User names come from OAuth profiles: never trust them. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

/** A bulletproof button (a padded link inside a table cell, so Outlook renders it too). */
export function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0;">
  <tr>
    <td align="center" bgcolor="${BRAND.blue}" style="border-radius:999px;">
      <a href="${escapeHtml(href)}" target="_blank" style="display:inline-block;padding:12px 28px;font-family:${FONT};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px;">${escapeHtml(label)}</a>
    </td>
  </tr>
</table>`
}

export function paragraph(html: string): string {
  return `<p style="margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:1.6;color:${BRAND.ink};">${html}</p>`
}

export function heading(text: string): string {
  return `<h1 style="margin:0 0 16px;font-family:${FONT};font-size:26px;line-height:1.25;font-weight:700;color:${BRAND.ink};">${escapeHtml(text)}</h1>`
}

type LayoutOptions = {
  /** Inbox preview line, shown next to the subject. Hidden in the body. */
  preheader: string
  /** Trusted, already-escaped HTML for the card. */
  body: string
  /** Small print under the divider (why the user got this email). Plain text; escaped here. */
  footer: string
}

export function layout({ preheader, body, footer }: LayoutOptions): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>${BRAND.name}</title>
</head>
<body style="margin:0;padding:0;background:${BRAND.page};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${BRAND.page}">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width:560px;border:1px solid ${BRAND.line};border-radius:12px;">
          <tr>
            <td style="padding:36px 36px 8px;font-family:${FONT};font-size:26px;line-height:1.2;font-weight:700;letter-spacing:-0.5px;color:${BRAND.ink};">${BRAND.name}</td>
          </tr>
          <tr>
            <td style="padding:28px 36px 20px;">
${body}
            </td>
          </tr>
          <tr>
            <td style="padding:0 36px;"><div style="height:1px;line-height:1px;background:${BRAND.line};">&nbsp;</div></td>
          </tr>
          <tr>
            <td style="padding:20px 36px 28px;font-family:${FONT};font-size:13px;line-height:1.6;color:${BRAND.muted};">
              <div>${BRAND.name}</div>
              <div>${escapeHtml(footer)}</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}
