/**
 * Short UI sounds from /public/sounds, played through the Web Audio API.
 * The file is fetched and decoded ahead of time (preloadSound), so playing it later
 * starts almost instantly, unlike an <audio> element, which can lag on every play.
 */
let context: AudioContext | null = null
const buffers = new Map<string, { buffer: AudioBuffer; offset: number }>()
const loading = new Map<string, Promise<void>>()

function getContext(): AudioContext | null {
    if (typeof window === "undefined") return null
    if (!context) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!Ctor) return null
        context = new Ctor()
    }
    return context
}

/** Seconds of near-silence at the start of a clip. Skipped on play so the sound is heard at once. */
function leadingSilence(buffer: AudioBuffer): number {
    const threshold = 0.005
    let first = buffer.length
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
        const samples = buffer.getChannelData(channel)
        for (let i = 0; i < first; i++) {
            if (Math.abs(samples[i] ?? 0) > threshold) {
                first = i
                break
            }
        }
    }
    // Keep ~2 ms so the very start of the click isn't clipped.
    return first >= buffer.length ? 0 : Math.max(0, first / buffer.sampleRate - 0.002)
}

/** Fetches and decodes a sound so the first play isn't delayed. Safe to call repeatedly. */
export function preloadSound(name: string): Promise<void> {
    const ctx = getContext()
    if (!ctx) return Promise.resolve()
    let pending = loading.get(name)
    if (!pending) {
        pending = fetch(`/sounds/${name}`)
            .then((response) => response.arrayBuffer())
            .then((data) => ctx.decodeAudioData(data))
            .then((buffer) => {
                buffers.set(name, { buffer, offset: leadingSilence(buffer) })
            })
            .catch(() => {
                loading.delete(name) // allow a retry on the next call
            })
        loading.set(name, pending)
    }
    return pending
}

/**
 * Browsers keep audio suspended until a user gesture. Call this from a pointer/key
 * handler (e.g. when a drag starts) so the sound can play the instant it's needed.
 */
export function unlockAudio() {
    const ctx = getContext()
    if (ctx && ctx.state === "suspended") void ctx.resume()
}

export function playSound(name: string, volume = 1) {
    const ctx = getContext()
    if (!ctx) return
    const entry = buffers.get(name)
    if (!entry) {
        void preloadSound(name) // not ready yet: load for next time
        return
    }
    if (ctx.state === "suspended") void ctx.resume()

    const source = ctx.createBufferSource()
    source.buffer = entry.buffer
    const gain = ctx.createGain()
    gain.gain.value = volume
    source.connect(gain).connect(ctx.destination)
    source.start(0, entry.offset)
}
