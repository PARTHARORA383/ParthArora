import { BRAND, button, escapeHtml, layout, paragraph } from "./layout.js"
import type { EmailTemplate } from "./types.js"

export type InviteEmailData = {
  /** Who sent the invite (display name from their sign-in profile; may be empty). */
  inviterName: string
  boardName: string
  /** "admin" | "contributor" */
  role: string
  /** The link that accepts the invitation. */
  acceptUrl: string
  /** The address the invite was sent to. */
  email: string
}

const ROLE_SUMMARY: Record<string, string> = {
  admin: "As an admin you can add, edit and delete notes and categories.",
  contributor: "As a contributor you can view the board and its notes.",
}

function inviter(name: string): string {
  return name.trim() || "Someone"
}

function roleSummary(role: string): string {
  return ROLE_SUMMARY[role] ?? ""
}

export const invite: EmailTemplate<InviteEmailData> = {
  subject: ({ inviterName, boardName }) => `${inviter(inviterName)} invited you to "${boardName}" on ${BRAND.name}`,

  html: ({ inviterName, boardName, role, acceptUrl, email }) =>
    layout({
      preheader: `${inviter(inviterName)} invited you to join "${boardName}".`,
      footer: `You're receiving this because ${email} was invited to a board on ${BRAND.name}. The link works for 7 days. If you weren't expecting it, you can ignore this email.`,
      body: [
        paragraph(`${escapeHtml(inviter(inviterName))} invited you to join the board <strong>${escapeHtml(boardName)}</strong> as ${escapeHtml(role)}.`),
        paragraph(escapeHtml(roleSummary(role))),
        button(acceptUrl, "Accept invitation"),
        paragraph("You'll be asked to sign in with this email address first."),
      ].join("\n"),
    }),

  text: ({ inviterName, boardName, role, acceptUrl, email }) =>
    [
      `${inviter(inviterName)} invited you to join the board "${boardName}" as ${role}.`,
      "",
      roleSummary(role),
      "",
      `Accept the invitation: ${acceptUrl}`,
      "",
      "You'll be asked to sign in with this email address first.",
      "",
      `You're receiving this because ${email} was invited to a board on ${BRAND.name}. The link works for 7 days.`,
    ].join("\n"),
}
