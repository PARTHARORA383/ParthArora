// A random id for this browser tab, sent with every API request (X-Client-Id). The server hands it
// back on the live event for that change, so the tab that made a change can ignore its own echo.
export const CLIENT_ID: string =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2) + Date.now().toString(36)

export const CLIENT_ID_HEADER = "X-Client-Id"
