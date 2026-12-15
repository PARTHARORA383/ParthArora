"use client"

import { useEffect, useRef } from "react"
import { useIsFetching } from "@tanstack/react-query"
import { queryClient } from "@/lib/axios/query/query-client"
import { statusToast } from "./status-toast"

const TOAST_ID = "page-load-status"

/**
 * Reports on the first round of API calls after a page load: a loading toast while
 * any query is in flight, then a success (or error) toast in its place. Once per load.
 */
export function PageLoadStatus() {
    const fetching = useIsFetching()
    const phase = useRef<"idle" | "loading" | "done">("idle")

    useEffect(() => {
        if (phase.current === "idle" && fetching > 0) {
            phase.current = "loading"
            statusToast.loading("Connecting to server…", { id: TOAST_ID })
            return
        }

        if (phase.current === "loading" && fetching === 0) {
            phase.current = "done"
            const failed =
                queryClient.getQueryCache().findAll({ predicate: (query) => query.state.status === "error" }).length > 0
            if (failed) statusToast.error("Couldn't connect to server", { id: TOAST_ID })
            else statusToast.success("Connection to server established", { id: TOAST_ID })
        }
    }, [fetching])

    return null
}
