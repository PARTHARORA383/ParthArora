import axios from "axios"

export function getApiErrorMessage(error: unknown, fallback = "Something went wrong") {
    if (axios.isAxiosError<{ message?: string }>(error)) {
        // Rate limited. The API sends its own message, but a block page from Cloudflare has no JSON body.
        if (error.response?.status === 429) {
            return error.response.data?.message || "Too many requests. Please slow down and try again in a minute."
        }
        return error.response?.data?.message || error.message || fallback
    }
    if (error instanceof Error && error.message) {
        return error.message
    }
    return fallback
}
