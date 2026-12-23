"""
The intro video's soundtrack: a short 120 bpm track (drums, bass, chord pad, a plucked arpeggio, risers)
with the scene sounds on top, synced to apps/web/app/intro-video/page.tsx (the `S` cut list there).
Plain Python, no numpy. Writes a 16-bit stereo WAV; afconvert turns it into AAC.

    python3 scripts/intro-video/soundtrack.py <out.wav>
"""

import math
import random
import struct
import sys
import wave

RATE = 44100
DURATION = 15.0
N = int(RATE * DURATION)
BEAT = 0.5  # 120 bpm
BAR = BEAT * 4

# Keep in step with `S` in page.tsx.
S = dict(ring=0, hey=1.3, fe=2.5, grew=3.5, chips=4.9, orbit=6.1, craft=7.3, mvp=9.4, ladder=10.4, end=13.2)

random.seed(11)


class Bus:
    def __init__(self):
        self.l = [0.0] * N
        self.r = [0.0] * N

    def add(self, start, samples, gain=1.0, pan=0.0):
        i0 = int(start * RATE)
        gl = gain * math.cos((pan + 1) * math.pi / 4)
        gr = gain * math.sin((pan + 1) * math.pi / 4)
        l, r = self.l, self.r
        for k, s in enumerate(samples):
            i = i0 + k
            if 0 <= i < N:
                l[i] += s * gl
                r[i] += s * gr


drums, bass, keys, fx = Bus(), Bus(), Bus(), Bus()


def env(n, attack, decay):
    a = max(1, int(attack * RATE))
    return [k / a if k < a else math.exp(-(k - a) / (decay * RATE)) for k in range(n)]


def tone(freq, length, attack=0.004, decay=0.12, harmonics=((1, 1.0),), glide=0.0, cutoff=None):
    n = int(length * RATE)
    e = env(n, attack, decay)
    out, phase, lp = [], [0.0] * len(harmonics), 0.0
    for k in range(n):
        f = freq * (1 + glide * k / n)
        s = 0.0
        for j, (h, g) in enumerate(harmonics):
            phase[j] += 2 * math.pi * f * h / RATE
            s += g * math.sin(phase[j])
        if cutoff:
            lp += cutoff * (s - lp)
            s = lp
        out.append(s * e[k])
    return out


SAW = tuple((h, 1.0 / h) for h in range(1, 9))


def noise(length, attack, decay, lowpass=0.5, highpass=0.0):
    n = int(length * RATE)
    e = env(n, attack, decay)
    out, lp, prev = [], 0.0, 0.0
    for k in range(n):
        lp += lowpass * (random.uniform(-1, 1) - lp)
        hp = lp - highpass * prev
        prev = lp
        out.append(hp * e[k])
    return out


def kick():
    body = tone(150, 0.42, attack=0.001, decay=0.12, glide=-0.72)
    click = noise(0.01, 0.0005, 0.003, lowpass=0.9)
    return [b + (0.4 * click[i] if i < len(click) else 0) for i, b in enumerate(body)]


def clap():
    out = [0.0] * int(0.3 * RATE)
    for d in (0.0, 0.011, 0.023):
        burst = noise(0.25, 0.001, 0.06, lowpass=0.6, highpass=0.9)
        o = int(d * RATE)
        for i, s in enumerate(burst):
            if o + i < len(out):
                out[o + i] += s * 0.6
    return out


def hat(open_=False):
    return noise(0.25 if open_ else 0.06, 0.001, 0.07 if open_ else 0.015, lowpass=0.95, highpass=0.98)


def tick(freq=2400):
    return tone(freq, 0.06, attack=0.001, decay=0.012, harmonics=((1, 1.0), (2.01, 0.3)))


def blip(freq):
    return tone(freq, 0.25, attack=0.003, decay=0.07, harmonics=((1, 1.0), (2, 0.25), (3, 0.08)))


def whoosh(length=0.4, up=True):
    n = int(length * RATE)
    out, lp = [], 0.0
    for k in range(n):
        x = k / n
        a = math.sin(math.pi * x) ** 2 if not up else x ** 2
        coef = (0.03 + 0.6 * x) if up else 0.4
        lp += coef * (random.uniform(-1, 1) - lp)
        out.append(lp * a)
    return out


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


# ---------- harmony: Am - F - C - G, one bar each, around and around ----------
PROG = [(57, (57, 60, 64)), (53, (53, 57, 60)), (48, (55, 60, 64)), (55, (55, 59, 62))]


def chord_at(t):
    return PROG[int(t // BAR) % len(PROG)]


# ---------- arrangement ----------
DRUMS_IN = S["hey"]  # the beat drops when the first sentence lands
CLAP_IN = S["grew"]
ARP_IN = S["chips"]
STOP = S["end"]  # drums and bass stop on the lockup; the chord rings out

# pad through the whole film
t = 0.0
while t < DURATION:
    root, notes = chord_at(t)
    for j, m in enumerate(notes):
        keys.add(t, tone(hz(m), BAR + 0.6, attack=0.25, decay=1.4, harmonics=((1, 1.0), (2, 0.18), (3, 0.06))), gain=0.05, pan=(j - 1) * 0.5)
    t += BAR

# drums
step = 0
while True:
    t = DRUMS_IN + step * BEAT / 2  # eighth notes
    if t >= STOP - 0.01:
        break
    on_beat = step % 2 == 0
    beat_n = step // 2
    if on_beat:
        drums.add(t, kick(), gain=0.9)
        if t >= CLAP_IN and beat_n % 2 == 1:
            drums.add(t, clap(), gain=0.35, pan=0.05)
    else:
        drums.add(t, hat(open_=(beat_n % 4 == 3)), gain=0.16 if beat_n % 4 != 3 else 0.12, pan=0.25)
    if t >= S["chips"] and not on_beat:  # sixteenth hats once things get busy
        drums.add(t + BEAT / 4, hat(), gain=0.07, pan=-0.25)
    step += 1

# bass: eighth-note pulse on the chord root, an octave jump on the offbeat
step = 0
while True:
    t = DRUMS_IN + step * BEAT / 2
    if t >= STOP - 0.01:
        break
    root, _ = chord_at(t)
    m = root - 12 + (12 if step % 4 == 3 else 0)
    bass.add(t, tone(hz(m), 0.24, attack=0.004, decay=0.09, harmonics=SAW, cutoff=0.08), gain=0.32)
    step += 1

# plucked arpeggio in sixteenths, up the chord and back
step = 0
pattern = [0, 1, 2, 1, 2, 0, 1, 2]
while True:
    t = ARP_IN + step * BEAT / 4
    if t >= STOP - 0.01:
        break
    _, notes = chord_at(t)
    m = notes[pattern[step % len(pattern)]] + 12
    keys.add(t, tone(hz(m), 0.2, attack=0.002, decay=0.06, harmonics=((1, 1.0), (2, 0.4), (3, 0.15)), cutoff=0.35), gain=0.075, pan=math.sin(step * 0.7) * 0.5)
    step += 1

# risers into the drop and into the lockup, a crash after each
fx.add(DRUMS_IN - 1.0, whoosh(1.0), gain=0.45)
fx.add(STOP - 1.2, whoosh(1.2), gain=0.5)
for at in (DRUMS_IN, STOP):
    fx.add(at, noise(1.6, 0.002, 0.45, lowpass=0.9, highpass=0.6), gain=0.18)

# the lockup chord: C major, ringing out
for j, m in enumerate((48, 55, 60, 64, 67, 72)):
    keys.add(STOP, tone(hz(m), 1.8, attack=0.01, decay=0.9, harmonics=((1, 1.0), (2, 0.25), (3, 0.08))), gain=0.075, pan=(j - 2.5) * 0.25)
bass.add(STOP, tone(hz(36), 1.6, attack=0.005, decay=0.6, harmonics=SAW, cutoff=0.05), gain=0.4)
drums.add(STOP, kick(), gain=1.0)

# ---------- scene sounds, on top ----------
for i in range(12):  # the tick ring drawing
    fx.add(0.15 + i * 0.058, tick(2200 + (i % 3) * 200), gain=0.06, pan=math.sin(i) * 0.6)
fx.add(0.05, blip(880), gain=0.2)
for at in (S["hey"], S["fe"], S["grew"] + 0.25, S["mvp"]):  # sentences: the avatar pops in
    fx.add(at + 0.02, blip(659.25), gain=0.12)
fx.add(S["grew"] + 0.75, blip(783.99), gain=0.16)  # the yellow mark
fx.add(S["mvp"] + 0.35, blip(880), gain=0.14)  # the pink mark
for i in range(4):  # the active chip moving
    fx.add(S["chips"] + 0.2 + i * 0.24, tick(1800 + i * 250), gain=0.12, pan=-0.45 + i * 0.3)
for i, d in enumerate((0, 0.12, 0.22)):  # craft windows
    fx.add(S["craft"] + d, blip(523.25 * (1 + i * 0.26)), gain=0.12, pan=(i - 1) * 0.5)
for i, a in enumerate((0.3, 0.8, 1.3, 1.8)):  # one rising step per rung
    fx.add(S["ladder"] + a + 0.16, blip(392.0 * (2 ** (i * 4 / 12))), gain=0.15)
for i in range(13):  # the domain typing
    fx.add(S["end"] + 0.85 + i / 30, tick(2600), gain=0.045)

# ---------- mix: an echo on the keys, the drums ducking the rest a touch, fade, normalise ----------
d = int(0.375 * RATE)  # dotted-eighth echo
for i in range(d, N):
    keys.l[i] += keys.r[i - d] * 0.28
    keys.r[i] += keys.l[i - d] * 0.28

kick_env = [0.0] * N
level = 0.0
for i in range(N):
    level = max(abs(drums.l[i]), level * 0.9997)
    kick_env[i] = level

left = [0.0] * N
right = [0.0] * N
for i in range(N):
    duck = 1.0 - 0.35 * min(1.0, kick_env[i])
    left[i] = drums.l[i] + duck * (bass.l[i] + keys.l[i]) + fx.l[i]
    right[i] = drums.r[i] + duck * (bass.r[i] + keys.r[i]) + fx.r[i]

fade = int(0.6 * RATE)
for k in range(fade):
    g = 1 - k / fade
    left[N - fade + k] *= g
    right[N - fade + k] *= g


def soft(x):
    return math.tanh(x)


peak = max(max(abs(x) for x in left), max(abs(x) for x in right)) or 1.0
scale = 1.25 / peak
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(RATE)
    w.writeframes(b"".join(struct.pack("<hh", int(soft(l * scale) * 0.92 * 32767), int(soft(r * scale) * 0.92 * 32767)) for l, r in zip(left, right)))
print(f"wrote {sys.argv[1]} ({DURATION}s)")
