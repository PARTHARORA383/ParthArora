/** Keep in step with MAX_REQUEST_TEXT_LENGTH in apps/taskboard/api/src/request/request.types.ts. */
export const MAX_REQUEST_TEXT_LENGTH = 2000

export interface FeatureRequest {
    id: string
    userId: string | null
    email: string
    name: string
    text: string
    createdAt: string
}

/** Only the text is sent; the server takes name and email from the signed-in session. */
export interface CreateRequestInput {
    text: string
}
