/** One email: how to build its subject, HTML body and plain-text body from its data. */
export type EmailTemplate<Data> = {
  subject: (data: Data) => string
  html: (data: Data) => string
  /** Plain-text alternative. Improves deliverability and covers text-only clients. */
  text: (data: Data) => string
}

export type RenderedEmail = { subject: string; html: string; text: string }
