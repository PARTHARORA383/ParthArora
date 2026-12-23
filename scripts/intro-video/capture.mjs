// Renders the intro video page (apps/web/app/intro-video) to PNG frames with headless Chrome.
//   node scripts/intro-video/capture.mjs <outDir> [fps=30] [url=http://localhost:3000/intro-video?render=1] [times...]
// For the vertical cut pass the url http://localhost:3000/intro-video?render=1&vertical=1
// With times given, only those moments are captured (for checking frames).
import { spawn } from "node:child_process"
import { mkdirSync, writeFileSync } from "node:fs"

const [outDir, fpsArg, urlArg, ...times] = process.argv.slice(2)
const fps = Number(fpsArg ?? 30)
const url = urlArg && urlArg !== "-" ? urlArg : "http://localhost:3000/intro-video?render=1"
mkdirSync(outDir, { recursive: true })

const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--remote-debugging-port=9335",
    `--user-data-dir=${outDir}/.profile`, "about:blank",
], { stdio: "ignore" })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let targets
for (let i = 0; i < 60; i++) {
    try { targets = await (await fetch("http://127.0.0.1:9335/json")).json(); if (targets.some((t) => t.type === "page")) break } catch {}
    await sleep(250)
}
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0
const waiting = new Map()
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id) } }
const send = (method, params = {}) => new Promise((r) => { const i = ++id; waiting.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.result?.value

await send("Page.enable")
// ?vertical=1 in the url renders the 9:16 cut.
const vertical = /[?&]vertical=1/.test(url)
const FW = vertical ? 1080 : 1920
const FH = vertical ? 1920 : 1080
await send("Emulation.setDeviceMetricsOverride", { width: FW, height: FH, deviceScaleFactor: 1, mobile: false })
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }] })
await send("Page.navigate", { url })
for (let i = 0; i < 80 && !(await evaluate("!!window.__ready")); i++) await sleep(250)
await evaluate("document.fonts.ready.then(() => Promise.all([...document.images].map((im) => im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r }))))")
await evaluate("document.querySelectorAll('nextjs-portal').forEach((e) => e.remove())")

// The page says how long the film is.
const duration = (await evaluate("window.__duration")) ?? 10
const list = times.length ? times.map(Number) : Array.from({ length: Math.round(duration * fps) }, (_, i) => i / fps)
for (const [i, time] of list.entries()) {
    await evaluate(`window.__seek(${time})`)
    // Pictures first shown at this moment (avatars) must be loaded before the shot.
    await evaluate("Promise.all([...document.images].map((im) => im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r })))")
    const { result } = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: FW, height: FH, scale: 1 } })
    const name = times.length ? `t-${time.toFixed(2)}.png` : `frame-${String(i).padStart(4, "0")}.png`
    writeFileSync(`${outDir}/${name}`, Buffer.from(result.data, "base64"))
}
ws.close()
chrome.kill()
console.log(`captured ${list.length} frame(s) to ${outDir}`)
