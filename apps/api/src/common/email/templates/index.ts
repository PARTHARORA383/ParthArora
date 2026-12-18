import { invite } from "./invite.js"
import { signup } from "./signup.js"
import type { RenderedEmail } from "./types.js"

/**
 * Every email the app can send. To add one: create `templates/<name>.ts` exporting an
 * `EmailTemplate<YourData>`, then register it here. `sendEmail("<name>", …)` is then
 * type-checked against that template's data.
 */
export const emailTemplates = {
  signup,
  invite,
} as const

export type EmailName = keyof typeof emailTemplates
export type EmailData<K extends EmailName> = Parameters<(typeof emailTemplates)[K]["html"]>[0]

export function renderEmail<K extends EmailName>(name: K, data: EmailData<K>): RenderedEmail {
  // The registry's value type is a union of templates; `data` is correlated with `name` by the signature.
  const template = emailTemplates[name] as unknown as {
    subject: (data: EmailData<K>) => string
    html: (data: EmailData<K>) => string
    text: (data: EmailData<K>) => string
  }
  return { subject: template.subject(data), html: template.html(data), text: template.text(data) }
}
