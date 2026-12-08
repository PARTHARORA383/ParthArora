import type { Context } from 'hono'
import type { ContentfulStatusCode } from 'hono/utils/http-status'

class ApiResponse {
  status: number
  data: unknown
  message: string

  constructor(status: number, data: unknown, message: string) {
    this.status = status
    this.data = data
    this.message = message
  }

  send(c: Context) {
    return c.json({
      success: true,
      message: this.message,
      data: this.data,
    }, this.status as ContentfulStatusCode)
  }

  static success(c: Context, data: unknown, message: string = 'ok') {
    return new ApiResponse(200, data, message).send(c)
  }

  static created(c: Context, data: unknown, message: string = 'created') {
    return new ApiResponse(201, data, message).send(c)
  }
}

export default ApiResponse
