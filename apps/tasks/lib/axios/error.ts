import axios from "axios"

export function getApiErrorMessage(error: unknown, fallback = "Something went wrong") {
    if (axios.isAxiosError<{ message?: string }>(error)) {
        return error.response?.data?.message || error.message || fallback
    }
    if (error instanceof Error && error.message) {
        return error.message
    }
    return fallback
}
