import type { Context } from "hono"
import type { AppEnv } from "../common/types/app.js"
import ApiResponse from "../common/utils/response.js"
import RequestService from "./request.service.js"
import type { requestInput } from "./request.types.js"

const RequestController = {

    createRequest: async (c: Context<AppEnv>) => {
        const user = c.get('user')
        const request = await RequestService.createRequest(
            c.get('db'),
            { id: user.id, email: user.email, name: user.name },
            c.get('validatedBody') as requestInput,
        )
        return ApiResponse.created(c, request, 'Request submitted successfully')
    }

}

export default RequestController
