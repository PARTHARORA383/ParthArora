import axios from "axios"
import { QueryClient } from "@tanstack/react-query"

// Retry failed reads a couple of times for network blips and 5xx, but never for a 4xx: those won't
// succeed on a repeat, and for 429 (rate limited) retrying only makes it worse.
function shouldRetry(failureCount: number, error: unknown) {
    if (axios.isAxiosError(error)) {
        const status = error.response?.status
        if (status && status >= 400 && status < 500) return false
    }
    return failureCount < 2
}

export const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: shouldRetry } },
})
