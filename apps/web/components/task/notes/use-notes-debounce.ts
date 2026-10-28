import { useCallback, useEffect, useRef } from "react"

// Colocated with the notes package (rather than the app-wide hooks/ folder)
// so this whole directory can be copied into another project as-is.
export function useNotesDebounce<Args extends unknown[]>(
    callback: (...args: Args) => void,
    delay: number,
) {
    const callbackRef = useRef(callback)
    callbackRef.current = callback

    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    useEffect(() => {
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current)
        }
    }, [])

    const debounced = useCallback(
        (...args: Args) => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current)
            timeoutRef.current = setTimeout(() => {
                timeoutRef.current = null
                callbackRef.current(...args)
            }, delay)
        },
        [delay],
    )

    // Runs any pending call immediately (e.g. on blur, so an edit is never lost).
    const flush = useCallback((...args: Args) => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current)
        timeoutRef.current = null
        callbackRef.current(...args)
    }, [])

    const cancel = useCallback(() => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current)
        timeoutRef.current = null
    }, [])

    return { debounced, flush, cancel }
}
