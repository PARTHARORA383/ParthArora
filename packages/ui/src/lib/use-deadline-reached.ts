import { useEffect, useState } from "react"

/**
 * True once `deadline` (an ISO date-time) has passed and the item isn't done. Flips by
 * itself the moment the deadline arrives, with no reload or re-render from elsewhere.
 */
export function useDeadlineReached(deadline: string | null | undefined, done: boolean): boolean {
  const [now, setNow] = useState(() => Date.now())
  const deadlineMs = deadline ? new Date(deadline).getTime() : null
  const valid = deadlineMs !== null && !Number.isNaN(deadlineMs)

  useEffect(() => {
    if (!valid || done) return
    const wait = Math.max(deadlineMs - Date.now(), 0)
    if (wait > 2 ** 31 - 1) return // setTimeout can't wait that long; re-checked on the next render
    const timer = setTimeout(() => setNow(Date.now()), wait + 50)
    return () => clearTimeout(timer)
  }, [deadlineMs, valid, done])

  return valid && !done && deadlineMs <= now
}
