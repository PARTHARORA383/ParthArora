import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { renderEmail, sendEmail } from "../src/common/email/index.js"
import type { Bindings } from "../src/common/types/app.js"

const data = { name: "Ada Lovelace", email: "ada@example.com" }

describe("signup email", () => {
  it("renders subject, html and text from the data", () => {
    const { subject, html, text } = renderEmail("signup", data)
    assert.equal(subject, "Welcome to Task Board")
    assert.match(html, /Hey Ada,/)
    assert.match(html, /Welcome to Task Board!/)
    assert.match(html, /ada@example\.com/)
    assert.match(text, /Hey Ada,/)
    assert.match(text, /Welcome to Task Board!/)
  })

  it("escapes HTML in the user's name and email", () => {
    const { html } = renderEmail("signup", { name: "<script>alert(1)</script>", email: "a<b>@x.com" })
    assert.doesNotMatch(html, /<script>/)
    assert.match(html, /Hey &lt;script&gt;alert\(1\)&lt;\/script&gt;,/)
    assert.doesNotMatch(html, /a<b>@x\.com/)
    assert.match(html, /a&lt;b&gt;@x\.com/)
  })

  it("falls back to 'there' when the provider gave no name", () => {
    assert.match(renderEmail("signup", { ...data, name: "  " }).html, /Hey there,/)
  })
})

describe("sendEmail", () => {
  it("does not throw and reports not-ok when email isn't configured", async () => {
    const result = await sendEmail({} as Bindings, "signup", { to: "ada@example.com", data })
    assert.equal(result.ok, false)
  })
})
