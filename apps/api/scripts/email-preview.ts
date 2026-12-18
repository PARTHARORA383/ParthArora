/**
 * Renders every email to `.email-preview/<name>.html` (and `.txt`) with sample data, so you
 * can open them in a browser while editing a template:   npm run email:preview
 */
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { renderEmail, type EmailData, type EmailName } from "../src/common/email/index.js"

// One sample per email. Typed on purpose: adding a template without a sample here is a type error.
const samples: { [K in EmailName]: EmailData<K> } = {
  signup: { name: "Parth Arora", email: "parth@example.com" },
  invite: {
    inviterName: "Parth Arora",
    boardName: "Launch plan",
    role: "admin",
    acceptUrl: "https://example.com/invite?token=sample",
    email: "nipun@example.com",
  },
}

const outDir = join(process.cwd(), ".email-preview")
mkdirSync(outDir, { recursive: true })

for (const name of Object.keys(samples) as EmailName[]) {
  const { subject, html, text } = renderEmail(name, samples[name] as never)
  writeFileSync(join(outDir, `${name}.html`), html)
  writeFileSync(join(outDir, `${name}.txt`), text)
  console.log(`${name}: "${subject}" -> .email-preview/${name}.html`)
}
