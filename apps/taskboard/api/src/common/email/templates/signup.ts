import { BRAND, escapeHtml, layout, paragraph } from "./layout.js"
import type { EmailTemplate } from "./types.js"

export type SignupEmailData = {
  /** Display name from the sign-in provider (may be empty). */
  name: string
  email: string
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "there"
}

export const signup: EmailTemplate<SignupEmailData> = {
  subject: () => `Welcome to ${BRAND.name}`,

  html: ({ name, email }) =>
    layout({
      preheader: `Welcome to ${BRAND.name}. Glad you're here.`,
      footer: `You're receiving this because ${email} signed up for ${BRAND.name}.`,
      body: [
        paragraph(`Hey ${escapeHtml(firstName(name))},`),
        paragraph(`Welcome to ${BRAND.name}! We're really glad you're here.`),
        paragraph("Your board is ready whenever you are. Plan it, tick it off, and enjoy the calm :)"),
        paragraph(`- The ${BRAND.name} team`),
      ].join("\n"),
    }),

  text: ({ name, email }) =>
    [
      `Hey ${firstName(name)},`,
      "",
      `Welcome to ${BRAND.name}! We're really glad you're here.`,
      "",
      "Your board is ready whenever you are. Plan it, tick it off, and enjoy the calm :)",
      "",
      `- The ${BRAND.name} team`,
      "",
      `You're receiving this because ${email} signed up for ${BRAND.name}.`,
    ].join("\n"),
}
