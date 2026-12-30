import app from "./app.js";

// Durable Object classes must be exported from the Worker entry for Cloudflare to find them.
export { BoardRoom } from "./realtime/board-room.js";

export default app;
