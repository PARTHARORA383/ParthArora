import type { Context } from 'hono'
import type { ContentfulStatusCode } from 'hono/utils/http-status'

class ApiError extends Error {
  status: number
  data: null
  errors: unknown[]
  /** Extra response headers, e.g. Retry-After on a 429. */
  headers: Record<string, string> = {}

  constructor(
    status: number,
    message: string = 'Something went wrong',
    errors: unknown[] = []
  ) {
    super(message)
    this.status = status
    this.data = null
    this.errors = errors
    Error.captureStackTrace(this, this.constructor)
  }

  send(c: Context) {
    for (const [name, value] of Object.entries(this.headers)) c.header(name, value)
    return c.json({
      success: false,
      message: this.message,
      errors: this.errors,
    }, this.status as ContentfulStatusCode)
  }

  static badRequest(message: string = 'bad request', errors: unknown[] = []) {
    return new ApiError(400, message, errors)
  }

  static unauthorized(message: string = 'unauthorized', errors: unknown[] = []) {
    return new ApiError(401, message, errors)
  }

  static forbidden(message: string = 'forbidden', errors: unknown[] = []) {
    return new ApiError(403, message, errors)
  }

  static notFound(message: string = 'not found', errors: unknown[] = []) {
    return new ApiError(404, message, errors)
  }

  static conflict(message: string = 'conflict', errors: unknown[] = []) {
    return new ApiError(409, message, errors)
  }

  static internal(message: string = 'internal server error', errors: unknown[] = []) {
    return new ApiError(500, message, errors)
  }

  static tooManyRequests(message: string = 'too many requests', errors: unknown[] = []) {
    return new ApiError(429, message, errors)
  }
}

export default ApiError
