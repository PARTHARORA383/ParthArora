import ApiError from "../common/utils/error.js"
import { requestsTable } from "../db/schema.js"
import type { Db } from "../db/index.js"
import type { requestInput } from "./request.types.js"

type Sender = { id: string; email: string; name: string }

const RequestService = {

    createRequest: async (db: Db, sender: Sender, input: requestInput) => {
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
