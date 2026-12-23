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
S = dict(open=0, chips=0.9, dots=1.85, term=2.45, handle=3.45, work=4.15, name=5.35,
         marquee=6.05, roll=7.2, hero=8.8, exp=10.35, pulse=11.85, end=12.6)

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
    if name != "open":
        add(at, hit(), gain=0.5)

# ---- scene sounds ----
add(0.1, blip(880), gain=0.25)  # avatar pops in
for i in range(4):  # the hello chips
    add(S["chips"] + i * 0.16, tick(1800 + i * 300), gain=0.22, pan=-0.3 + i * 0.15)
for i in range(6):  # dots streaking in
    add(S["dots"] + 0.05 + i * 0.07, tick(3200 - i * 200), gain=0.08, pan=random.uniform(-0.6, 0.6))
for i in range(5):  # terminal lines
    add(S["term"] + i * 0.17, tick(1400), gain=0.12, pan=-0.4)
add(S["work"] - 0.05, whoosh(0.35), gain=0.5, pan=0.4)  # screenshots slide in
add(S["work"] + 0.55, whoosh(0.35), gain=0.5, pan=0.4)
add(S["marquee"], whoosh(1.1), gain=0.35)
for i in range(11):  # the rolling list, one tick per word
    add(S["roll"] + i * 0.14, tick(2000 + (i % 2) * 400), gain=0.16)
add(S["hero"] + 0.15, blip(659.25), gain=0.22)  # the two marks
add(S["hero"] + 0.75, blip(783.99), gain=0.22)
for i in range(6):  # experience flashes
    add(S["exp"] + i * 0.25, tick(1600 + i * 120), gain=0.18)
add(S["pulse"], tone(440, 1.2, attack=0.01, decay=0.4, harmonics=((1, 1.0), (2, 0.3), (3, 0.1))), gain=0.2)
for i in range(11):  # the name typing on the end card
    add(S["end"] + 0.45 + i / 18, tick(2600), gain=0.07)
# a resolving chord to finish
for j, f in enumerate((261.63, 329.63, 392.0, 523.25)):
    add(S["end"] + 0.4, tone(f, 2.0, attack=0.02, decay=0.9, harmonics=((1, 1.0), (2, 0.2))), gain=0.06, pan=(j - 1.5) * 0.3)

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
