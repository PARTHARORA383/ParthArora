"""
The intro video's soundtrack: a soft pulse bed with a hit on every cut and small UI sounds on the beats
inside scenes, synced to apps/web/app/intro-video/page.tsx (the `S` cut list there). Plain Python, no numpy.
Writes a 16-bit stereo WAV.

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

# Keep in step with `S` in page.tsx.
S = dict(ring=0, hey=1.3, fe=2.5, grew=3.5, chips=4.9, orbit=6.1, craft=7.3, mvp=9.4, ladder=10.4, end=13.2)

random.seed(11)
left = [0.0] * N
right = [0.0] * N


def add(start, samples, gain=1.0, pan=0.0):
    i0 = int(start * RATE)
    gl = gain * math.cos((pan + 1) * math.pi / 4)
    gr = gain * math.sin((pan + 1) * math.pi / 4)
    for k, s in enumerate(samples):
        i = i0 + k
        if 0 <= i < N:
            left[i] += s * gl
            right[i] += s * gr


def env(n, attack, decay):
    a = max(1, int(attack * RATE))
    return [k / a if k < a else math.exp(-(k - a) / (decay * RATE)) for k in range(n)]


def tone(freq, length, attack=0.004, decay=0.12, harmonics=((1, 1.0),), glide=0.0):
    n = int(length * RATE)
    e = env(n, attack, decay)
    out, phase = [], [0.0] * len(harmonics)
    for k in range(n):
        f = freq * (1 + glide * k / n)
        s = 0.0
        for j, (h, g) in enumerate(harmonics):
            phase[j] += 2 * math.pi * f * h / RATE
            s += g * math.sin(phase[j])
        out.append(s * e[k])
    return out


def noise(length, attack, decay, lowpass=0.5):
    n = int(length * RATE)
    e = env(n, attack, decay)
    out, lp = [], 0.0
    for k in range(n):
        lp += lowpass * (random.uniform(-1, 1) - lp)
        out.append(lp * e[k])
    return out


def kick():
    return tone(110, 0.35, attack=0.002, decay=0.09, glide=-0.6)


def hit():
    """A cut: soft kick plus a short airy noise."""
    k = kick()
    nz = noise(0.25, 0.002, 0.05, lowpass=0.35)
    return [a + 0.35 * b for a, b in zip(k, nz + [0.0] * (len(k) - len(nz)))]


def tick(freq=2400):
    return tone(freq, 0.06, attack=0.001, decay=0.012, harmonics=((1, 1.0), (2.01, 0.3)))


def blip(freq):
    return tone(freq, 0.25, attack=0.003, decay=0.07, harmonics=((1, 1.0), (2, 0.25), (3, 0.08)))


def whoosh(length=0.4):
    n = int(length * RATE)
    out, lp = [], 0.0
    for k in range(n):
        x = k / n
        a = math.sin(math.pi * x) ** 2
        coef = 0.05 + 0.5 * x
        lp += coef * (random.uniform(-1, 1) - lp)
        out.append(lp * a)
    return out


# ---- bed: a quiet pad (A minor -> F -> C -> G) with a low pulse at 120 bpm ----
CHORDS = [(0.0, (220.0, 261.63, 329.63)), (3.75, (174.61, 220.0, 261.63)),
          (7.5, (261.63, 329.63, 392.0)), (11.25, (196.0, 246.94, 293.66))]
for i, (at, notes) in enumerate(CHORDS):
    length = (CHORDS[i + 1][0] if i + 1 < len(CHORDS) else DURATION) - at
    for j, f in enumerate(notes):
        pad = tone(f, length + 0.4, attack=0.35, decay=length * 0.9, harmonics=((1, 1.0), (2, 0.12)))
        add(at, pad, gain=0.035, pan=(j - 1) * 0.4)
beat = 0.5
b = 0.0
while b < S["end"]:
    add(b, tone(55, 0.3, attack=0.004, decay=0.1), gain=0.22)
    b += beat

# ---- a hit on every cut ----
for name, at in S.items():
    if name != "ring":
        add(at, hit(), gain=0.5)

# ---- scene sounds ----
add(0.05, blip(880), gain=0.25)  # avatar pops in
for i in range(12):  # the tick ring drawing
    add(0.15 + i * 0.058, tick(2200 + (i % 3) * 200), gain=0.07, pan=math.sin(i) * 0.6)
for at in (S["hey"], S["fe"], S["grew"] + 0.25, S["mvp"]):  # sentences: avatar pops, words slide
    add(at + 0.02, blip(660), gain=0.18)
    add(at + 0.05, whoosh(0.3), gain=0.25)
add(S["grew"] + 0.75, blip(783.99), gain=0.22)  # the yellow mark
add(S["mvp"] + 0.35, blip(880), gain=0.2)  # the pink mark
for i in range(4):  # the active chip moving
    add(S["chips"] + 0.2 + i * 0.24, tick(1800 + i * 250), gain=0.2, pan=-0.45 + i * 0.3)
for i in range(8):  # posters popping into orbit
    add(S["orbit"] + i * 0.05, tick(2600 - i * 120), gain=0.09, pan=math.cos(i) * 0.7)
for i, d in enumerate((0, 0.12, 0.22)):  # craft windows
    add(S["craft"] + d, blip(523.25 * (1 + i * 0.26)), gain=0.17, pan=(i - 1) * 0.5)
add(S["mvp"] + 0.25, whoosh(0.45), gain=0.4)  # products rising
for i, a in enumerate((0.3, 0.8, 1.3, 1.8)):  # one rising step per rung
    add(S["ladder"] + a + 0.16, blip(392.0 * (2 ** (i * 4 / 12))), gain=0.2)
add(S["ladder"] + 2.12, tone(1046.5, 0.8, attack=0.005, decay=0.25, harmonics=((1, 1.0), (2, 0.3))), gain=0.12)
for i in range(13):  # the domain typing
    add(S["end"] + 0.85 + i / 30, tick(2600), gain=0.06)
for j, f in enumerate((261.63, 329.63, 392.0, 523.25)):  # resolve
    add(S["end"] + 0.15, tone(f, 1.8, attack=0.02, decay=0.8, harmonics=((1, 1.0), (2, 0.2))), gain=0.06, pan=(j - 1.5) * 0.3)

# ---- master: fade out the last half second, normalise, write ----
fade = int(0.5 * RATE)
for k in range(fade):
    g = 1 - k / fade
    left[N - fade + k] *= g
    right[N - fade + k] *= g
peak = max(max(abs(x) for x in left), max(abs(x) for x in right)) or 1.0
scale = 0.89 / peak
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(RATE)
    w.writeframes(b"".join(struct.pack("<hh", int(l * scale * 32767), int(r * scale * 32767)) for l, r in zip(left, right)))
print(f"wrote {sys.argv[1]} ({DURATION}s)")
