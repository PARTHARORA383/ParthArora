import ApiError from "../common/utils/error.js"
import { requestsTable } from "../db/schema.js"
import { and, count, eq, gte } from "drizzle-orm"
import type { Db } from "../db/index.js"
import type { requestInput } from "./request.types.js"

type Sender = { id: string; email: string; name: string }

// The Workers rate limiter only has 10s/60s windows, so the hourly cap is counted from the table.
export const MAX_REQUESTS_PER_HOUR = 5

const RequestService = {

    createRequest: async (db: Db, sender: Sender, input: requestInput) => {
        const since = new Date(Date.now() - 60 * 60 * 1000)
        const [recent] = await db
            .select({ total: count() })
            .from(requestsTable)
            .where(and(eq(requestsTable.userId, sender.id), gte(requestsTable.createdAt, since)))

        if ((recent?.total ?? 0) >= MAX_REQUESTS_PER_HOUR) {
            const error = ApiError.tooManyRequests("You've sent a few requests already. Please try again in a while.")
            error.headers["Retry-After"] = "3600"
            throw error
        }

        const [newRequest] = await db.insert(requestsTable).values({
            userId: sender.id,
            email: sender.email,
            name: sender.name,
            text: input.text,
        }).returning()

        if (!newRequest) {
            throw ApiError.internal("Failed to submit request")
        }

        return newRequest
    }

}

export default RequestService;
