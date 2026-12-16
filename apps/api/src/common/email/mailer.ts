import { Resend } from "resend"
import type { Bindings } from "../types/app.js"

export type MailMessage = {
  to: string
  subject: string
  html: string
  text: string
  /** Shows up in the provider dashboard so you can filter by email type. */
  tag?: string
}

export type MailResult = { ok: true; id: string } | { ok: false; error: string }

/**
 * The only file that knows the email provider. To switch from Resend to something else,
 * change this function; nothing else in the app needs to move.
 */
export async function deliver(env: Bindings, message: MailMessage): Promise<MailResult> {
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
    return { ok: false, error: "email is not configured (RESEND_API_KEY / EMAIL_FROM)" }
  }

  try {
    const resend = new Resend(env.RESEND_API_KEY)
    const { data, error } = await resend.emails.send({
      from: env.EMAIL_FROM,
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
      ...(message.tag ? { tags: [{ name: "email", value: message.tag }] } : {}),
    })
    if (error || !data) return { ok: false, error: error?.message ?? "no response from provider" }
    return { ok: true, id: data.id }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) }
  }
}
