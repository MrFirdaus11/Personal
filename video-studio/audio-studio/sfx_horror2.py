"""SFX for "Bawah Ranjang" part 2. Sparse, studio-grade, keyed to horror2Anim.js / horrorvo2 word times.
usage: python3 sfx_horror2.py out.wav
"""
import sys
import numpy as np
from sfxlib import Mix, write_wav, lp
from horror_voices import *

D = 92.0
mix = Mix(D, rt60=1.15)
def add(t, x, db, pan=0.0, send=0.12): mix.add(t, x, db, pan, send)

def heartbeat(n_beats, bpm=66):
    out = np.zeros(N(n_beats * 60 / bpm + 0.5))
    for k in range(n_beats):
        for off, a in ((0.0, 1.0), (0.28, 0.65)):
            i = N(k * 60 / bpm + off); x = thud(48, 0.25) * a; out[i:i + len(x)] += x[: len(out) - i]
    return lp(out, 220)
def jingle():
    n = N(0.9); t = np.arange(n) / SR; x = 0
    for k, (f, d) in enumerate([(3150, 0.18), (4120, 0.14), (5230, 0.1), (3620, 0.16)]):
        i = N(k * 0.07); seg = np.sin(2 * np.pi * f * t[: n - i]) * np.exp(-t[: n - i] / d); x = x + np.pad(seg, (i, 0))[:n]
    return x * 0.35
def whisper_air(dur):
    n = N(dur); u = np.linspace(0, 1, n); am = 0.5 + 0.5 * np.sin(2 * np.pi * 3.3 * u * dur) ** 2
    return lp(hp(noise(n), 1800), 6000) * am * np.sin(np.pi * u) ** 0.8 * 0.4
def hit(f=42, dur=2.6):
    n = N(dur); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (f + 25 * np.exp(-t * 6)) * t) * env(n, 0.002, 0.9) + lp(noise(n), 300) * env(n, 0.002, 0.25) * 0.5
def wind(dur):
    n = N(dur); u = np.linspace(0, 1, n); x = lp(hp(noise(n), 300), 900)
    return x * np.sin(np.pi * u) ** 1.5 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * u * dur))
def gate_rattle():
    n = N(0.6); x = np.zeros(n)
    for k in range(7):
        i = N(k * 0.06 + rng.uniform(0, 0.02)); m = N(0.04); tt = np.arange(m) / SR
        x[i:i + m] += (np.sin(2 * np.pi * rng.uniform(900, 1600) * tt) * np.exp(-tt / 0.01) + hp(noise(m), 2500) * np.exp(-tt / 0.005) * 0.5)[: n - i]
    return lp(x, 2500)

# ------------------------------------------------------------------ events
# dread bed: steady until the light dies, darker after, swells into the reveal, gone at the cut to black
add(0.0, drone(45.2, 38.9), -30, 0, 0.05)
add(45.6, drone(45.3, 36.7, swell=1.1), -29, 0, 0.05)
# hallway bulb buzzing / flickering while it is on
add(0.9, buzz(0.4), -29, 0.5, 0.2); add(17.6, buzz(0.3), -29, 0.5, 0.2); add(44.4, buzz(0.75), -25, 0.5, 0.2)
add(45.15, pop(), -17, 0.5, 0.35)
# "membeku": his heartbeat; the grip on his arm
add(3.95, heartbeat(6), -21, -0.1, 0.03)
add(6.6, rustle(0.7, 1600), -24, -0.2, 0.05)
# "tersenyum semakin lebar": a low stinger
add(17.3, stinger(3.0, 49), -19, 0.3, 0.35)
# "menoleh bergantian" and the face-to-face cuts
add(22.95, rustle(0.4, 2200), -27, 0, 0.05); add(23.55, rustle(0.4, 2200), -27, 0, 0.05)
for tt in (24.35, 25.08, 25.98, 26.88): add(tt, thud(52, 0.5), -24, 0, 0.25)
# the bracelet
add(31.7, jingle(), -22, 0.4, 0.35); add(34.2, jingle(), -26, 0.4, 0.35)
# her hand over his mouth
add(39.45, thud(90, 0.18) + rustle(0.3, 2400)[: N(0.18)], -20, -0.2, 0.05)
# lights out (pop above), footsteps come closer in the dark
for k, tt in enumerate(np.arange(45.95, 47.7, 0.5)): add(tt, step(0.9, 92 if k % 2 else 100), -25 + 1.6 * k, 0.5 - 0.22 * k, 0.12)
# the mattress takes her weight: creaks, springs
add(47.73, creak(1.1, 110), -19, -0.1, 0.12)
add(48.15, creak(0.8, 150), -22, -0.1, 0.12)
add(50.1, creak(0.6, 125), -26, -0.1, 0.1)
# the whisper from above (air under the VO)
add(53.0, whisper_air(2.6), -30, 0.0, 0.2)
add(56.1, whisper_air(4.2), -32, 0.0, 0.2)
# "bayangan?" — a hit; the moonlight; "tidak memiliki bayangan" — the big one
add(60.1, hit(46, 2.0), -18, 0, 0.35)
add(62.3, wind(3.5), -29, 0.4, 0.3)
add(68.5, hit(38, 3.0), -14, 0, 0.45)
add(68.5, string_swell(3.0, (233, 247, 262)), -30, 0, 0.3)
# he pulls, the grip tightens
add(69.6, rustle(1.4, 1500), -23, -0.1, 0.05); add(71.4, creak(0.5, 300) * 0.6, -25, -0.1, 0.05)
# outside: the real mother — gate, running steps (muffled through the wall), wind
add(73.7, lp(gate_rattle(), 1500), -25, 0.5, 0.4)
for tt in np.arange(74.3, 80.3, 0.32): add(tt, lp(step(0.8, 110), 700), -29, 0.5, 0.4)
# "menahan napas": the heartbeat again, then silence under the last question
add(80.8, heartbeat(2, 80), -21, -0.1, 0.03)
add(82.4, string_swell(4.2, (311, 330, 349)), -27, 0, 0.3)
# the cold hand: slap over the mouth, a last hit into the black
add(88.85, thud(80, 0.2) + rustle(0.3, 2600)[: N(0.2)], -16, -0.1, 0.05)
add(88.9, stinger(2.2, 46), -15, 0, 0.4)
add(90.85, hit(40, 1.1), -18, 0, 0.5)

st = mix.render(wet=0.9, peak=0.9)
write_wav(sys.argv[1] if len(sys.argv) > 1 else "sfx_horror2.wav", st)
print("ok", st.shape)
