import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { Hono } from "hono"
import { checkLimit, limiterFor, userRateLimit } from "../src/common/middleware/rate-limit.js"
import ApiError from "../src/common/utils/error.js"
import type { AppEnv, RateLimiter } from "../src/common/types/app.js"

function limiter(allowAfter: number): RateLimiter & { keys: string[] } {
  const keys: string[] = []
  return {
    keys,
    async limit({ key }) {
      keys.push(key)
      return { success: keys.length <= allowAfter }
    },
  }
}

function appWith(env: Record<string, unknown>) {
  const app = new Hono<AppEnv>()
  app.use("*", async (c, next) => {
    c.set("user", { id: "user-1" } as never)
    await next()
  })
  app.use("*", userRateLimit)
  app.all("*", (c) => c.json({ ok: true }))
  app.onError((err, c) => (err instanceof ApiError ? err.send(c) : c.json({ ok: false }, 500)))
  return (method: string) => app.request("/x", { method }, env)
}

describe("per-user rate limit", () => {
  it("picks the limiter from the HTTP method", () => {
    assert.equal(limiterFor("GET"), "READ_LIMITER")
    assert.equal(limiterFor("POST"), "CREATE_LIMITER")
    for (const m of ["PUT", "PATCH", "DELETE"]) assert.equal(limiterFor(m), "UPDATE_LIMITER")
  })

  it("allows requests under the limit, keyed by user id", async () => {
    const create = limiter(2)
    const call = appWith({ CREATE_LIMITER: create })
    assert.equal((await call("POST")).status, 200)
    assert.equal((await call("POST")).status, 200)
    assert.deepEqual(create.keys, ["user-1", "user-1"])
  })

  it("blocks with 429 and Retry-After once over the limit", async () => {
    const call = appWith({ CREATE_LIMITER: limiter(1) })
    await call("POST")
    const res = await call("POST")
    assert.equal(res.status, 429)
    assert.equal(res.headers.get("Retry-After"), "60")
    assert.match(((await res.json()) as { message: string }).message, /Too many requests/)
  })

  it("counts each kind of call against its own limiter", async () => {
    const call = appWith({ CREATE_LIMITER: limiter(0), READ_LIMITER: limiter(5) })
    assert.equal((await call("POST")).status, 429)
    assert.equal((await call("GET")).status, 200)
  })

  it("does nothing when the binding is missing (local dev)", async () => {
    assert.equal((await appWith({})("POST")).status, 200)
    assert.equal(await checkLimit(undefined, "k"), true)
  })

  it("lets the request through if the limiter itself throws", async () => {
    const broken: RateLimiter = { limit: async () => { throw new Error("down") } }
    assert.equal(await checkLimit(broken, "k"), true)
  })
})
