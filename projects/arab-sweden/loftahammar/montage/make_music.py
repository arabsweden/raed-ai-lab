"""Soft ambient background music (original, generated here): warm pads + sparse piano-like notes.
Progression Am - F - C - G, 4 s per chord, ~101 s. Output 44.1 kHz stereo WAV."""
import sys
import wave
import numpy as np

SR = 44100
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 101.2
OUT = sys.argv[1]
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(7)

def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)

# chord tones (MIDI): Am, F, C, G  (voiced low and warm)
CHORDS = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]]
ARP = [[69, 72, 76, 72], [69, 72, 77, 72], [67, 72, 76, 72], [67, 71, 74, 71]]
CH = 4.0  # seconds per chord

L = np.zeros(N)
R = np.zeros(N)

def pad_tone(f, start, length):
    i0 = int(start * SR); i1 = min(N, int((start + length) * SR))
    if i0 >= N: return None, None, None
    tt = np.arange(i1 - i0) / SR
    att, rel = 1.6, 2.2
    env = np.minimum(1, tt / att) * np.minimum(1, np.maximum(0, (length + 1.2 - tt)) / rel)
    sig = np.zeros_like(tt)
    for k, a in [(1, 1.0), (2, 0.28), (3, 0.12), (4, 0.05)]:
        det = 1 + rng.uniform(-0.0015, 0.0015)
        sig += a * np.sin(2 * np.pi * f * k * det * tt + rng.uniform(0, 6.28))
    sig *= env * (1 + 0.06 * np.sin(2 * np.pi * 0.21 * tt))
    return i0, i1, sig

def piano(f, start, vel=1.0):
    i0 = int(start * SR); length = 3.2; i1 = min(N, int((start + length) * SR))
    if i0 >= N: return None, None, None
    tt = np.arange(i1 - i0) / SR
    env = (1 - np.exp(-tt / 0.006)) * np.exp(-tt / 0.9)
    sig = np.zeros_like(tt)
    for k, a in [(1, 1.0), (2, 0.45), (3, 0.18), (4, 0.08), (5, 0.03)]:
        sig += a * np.exp(-tt * k * 0.6) * np.sin(2 * np.pi * f * k * tt)
    return i0, i1, sig * env * vel

n_chords = int(np.ceil(DUR / CH))
for c in range(n_chords):
    ch = CHORDS[c % 4]; st = c * CH
    for j, m in enumerate(ch):
        i0, i1, sig = pad_tone(hz(m), st, CH + 0.6)
        if sig is None: continue
        pan = 0.35 + 0.1 * j
        L[i0:i1] += sig * 0.16 * (1 - pan + 0.5); R[i0:i1] += sig * 0.16 * (pan + 0.5)
    # sparse piano arpeggio (one note per beat, skip some for space), starts after 4 s
    if st >= 4 and st < DUR - 6:
        for b, m in enumerate(ARP[c % 4]):
            if (c + b) % 3 == 2: continue
            i0, i1, sig = piano(hz(m), st + b * 1.0 + rng.uniform(-0.01, 0.01), vel=0.5 + 0.15 * rng.random())
            if sig is None: continue
            pan = 0.3 + 0.4 * rng.random()
            L[i0:i1] += sig * 0.12 * (1 - pan + 0.5); R[i0:i1] += sig * 0.12 * (pan + 0.5)

# simple reverb: a few decaying delays, different per side
def verb(x, delays, g):
    y = x.copy()
    for d, a in zip(delays, g):
        n = int(d * SR); y[n:] += x[:-n] * a
    return y
L = verb(L, [0.031, 0.067, 0.113, 0.191, 0.297], [0.5, 0.38, 0.28, 0.2, 0.13])
R = verb(R, [0.037, 0.073, 0.127, 0.211, 0.317], [0.5, 0.38, 0.28, 0.2, 0.13])

# gentle low-pass (one-pole) to keep it warm and out of the voice band
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y
L = lp(L, 3200); R = lp(R, 3200)

fade = np.minimum(1, t / 2.5) * np.minimum(1, (DUR - t) / 4.0)
L *= fade; R *= fade
peak = max(np.abs(L).max(), np.abs(R).max())
L = L / peak * 0.8; R = R / peak * 0.8
data = (np.stack([L, R], 1) * 32767).astype(np.int16)
with wave.open(OUT, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data.tobytes())
print("wrote", OUT, DUR)
