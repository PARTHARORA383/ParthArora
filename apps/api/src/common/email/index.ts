import type { Bindings } from "../types/app.js"
import { deliver, type MailResult } from "./mailer.js"
import { renderEmail, type EmailData, type EmailName } from "./templates/index.js"

export { renderEmail, type EmailData, type EmailName } from "./templates/index.js"

/** "someone@example.com" -> "s***@example.com", so logs don't hold full addresses. */
function maskAddress(address: string): string {
  const [local = "", domain = ""] = address.split("@")
  return `${local.slice(0, 1)}***@${domain}`
}

/**
 * Send one of the app's emails.
 *
 *   await sendEmail(env, "signup", { to: user.email, data: { name, email } })
 *
 * Never throws: a failed email must not break the flow that triggered it (a signup should
 * still succeed). The result says what happened, and failures are logged.
 */
export async function sendEmail<K extends EmailName>(
  env: Bindings,
  name: K,
  params: { to: string; data: EmailData<K> },
): Promise<MailResult> {
  try {
    const { subject, html, text } = renderEmail(name, params.data)
    const result = await deliver(env, { to: params.to, subject, html, text, tag: name })
    if (!result.ok) console.error(`[email] "${name}" to ${maskAddress(params.to)} not sent: ${result.error}`)
    return result
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error(`[email] "${name}" to ${maskAddress(params.to)} failed: ${message}`)
    return { ok: false, error: message }
  }
}
