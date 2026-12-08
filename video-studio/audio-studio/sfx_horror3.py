"""SFX for "Bawah Ranjang" part 3. Sparse, studio-grade, keyed to horror3Anim.js / horrorvo3 word times.
usage: python3 sfx_horror3.py out.wav
"""
import sys
import numpy as np
from sfxlib import Mix, write_wav, lp
from horror_voices import *

D = 96.6
mix = Mix(D, rt60=1.15)
def add(t, x, db, pan=0.0, send=0.12): mix.add(t, x, db, pan, send)

def heartbeat(n_beats, bpm=66):
    out = np.zeros(N(n_beats * 60 / bpm + 0.5))
    for k in range(n_beats):
        for off, a in ((0.0, 1.0), (0.28, 0.65)):
            i = N(k * 60 / bpm + off); x = thud(48, 0.25) * a; out[i:i + len(x)] += x[: len(out) - i]
    return lp(out, 220)
def whisper_air(dur):
    n = N(dur); u = np.linspace(0, 1, n); am = 0.5 + 0.5 * np.sin(2 * np.pi * 3.3 * u * dur) ** 2
    return lp(hp(noise(n), 1800), 6000) * am * np.sin(np.pi * u) ** 0.8 * 0.4
def hit(f=42, dur=2.6):
    n = N(dur); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (f + 25 * np.exp(-t * 6)) * t) * env(n, 0.002, 0.9) + lp(noise(n), 300) * env(n, 0.002, 0.25) * 0.5
def paper(dur=0.5):
    n = N(dur); u = np.linspace(0, 1, n); x = hp(noise(n), 3000) * (np.abs(np.sin(2 * np.pi * 7 * u)) ** 3) * np.sin(np.pi * u)
    return lp(x, 9000) * 0.6
def glitch(dur=1.2):
    n = N(dur); x = np.zeros(n)
    for k in range(9):
        i = N(rng.uniform(0, dur - 0.08)); m = N(rng.uniform(0.02, 0.07)); tt = np.arange(m) / SR
        x[i:i + m] += (np.sign(np.sin(2 * np.pi * rng.uniform(60, 400) * tt)) * 0.5 + hp(noise(m), 1500) * 0.6)[: n - i]
    return lp(x, 5000)
def riser(dur, f0=180, f1=900):
    n = N(dur); t = np.arange(n) / SR; u = t / dur; ph = 2 * np.pi * np.cumsum(f0 * (f1 / f0) ** u) / SR
    return (np.sin(ph) * 0.4 + lp(hp(noise(n), 2000), 7000) * 0.5 * u) * u ** 1.6

# ------------------------------------------------------------------ events
# dread bed until the white flash; a quiet room after waking; the dread creeps back at the end
add(0.0, drone(68.2, 38.9, swell=0.6), -30, 0, 0.05)
add(87.4, drone(9.2, 36.7, swell=1.2), -28, 0, 0.05)
# the bite: a wet snap, her hiss
add(1.72, thud(110, 0.12) + rustle(0.2, 3000)[: N(0.12)], -16, -0.1, 0.05)
add(1.78, stinger(1.4, 62), -22, -0.2, 0.3)
# he crawls out and gets up
add(4.2, scrape(1.15), -25, -0.2, 0.05); add(5.35, rustle(0.6, 2000), -26, -0.1, 0.06)
# running to the door, through it into the hallway
for k, tt in enumerate(np.arange(5.98, 8.2, 0.21)): add(tt, step(1.0, 118 if k % 2 else 126), -21, -0.4 + 0.08 * k, 0.1)
# the hallway bulb hums faintly while it is on
for tt in (8.0, 20.0, 32.0, 44.0, 56.0): add(tt, buzz(0.5) * 0.4, -36, 0.4, 0.2)
# he steps toward her; she backs away
for k, tt in enumerate(np.arange(13.4, 14.8, 0.36)): add(tt, step(0.7, 120), -27, 0.1, 0.1)
for k, tt in enumerate(np.arange(16.7, 17.8, 0.38)): add(tt, step(0.8, 98), -25, 0.3, 0.1)
add(18.3, stinger(1.8, 58), -24, 0.2, 0.3)
# the photo comes out
add(26.95, paper(0.6), -24, 0.2, 0.1); add(29.25, string_swell(3.2, (262, 277, 294)), -31, 0, 0.3)
# "meninggal": a deep hit; strings under "sesuatu selalu datang"
add(34.3, hit(44, 2.4), -17, 0, 0.4)
add(37.4, string_swell(3.6, (233, 247, 262)), -30, 0, 0.3)
# "tiba-tiba terdengar suara": heartbeat; the voice from the room comes with air and the door swinging half shut
add(44.4, heartbeat(5, 72), -22, 0, 0.03)
add(47.15, buzz(0.5), -26, 0.4, 0.2); add(47.3, whisper_air(2.8), -29, -0.4, 0.3)
add(47.3, creak(2.5, 118), -21, -0.4, 0.2)
# the reveal behind the door
add(52.07, stinger(3.2, 52), -16, -0.3, 0.35)
# his face on it: glitch flicker, the bulb stutters
add(56.7, glitch(1.3), -22, -0.3, 0.2); add(56.7, buzz(1.3), -27, 0.4, 0.2); add(57.2, string_swell(2.8, (311, 330, 349)), -27, 0, 0.3)
# the shout: the bulb flickers
add(61.5, buzz(0.45), -25, 0.4, 0.2)
# it steps out
for k, tt in enumerate(np.arange(63.6, 65.3, 0.55)): add(tt, step(0.8, 88), -24, -0.4 + 0.15 * k, 0.15)
add(66.0, stinger(1.6, 60) * 0.7, -24, -0.2, 0.35)
# the touch -> white
add(67.0, riser(1.1), -24, 0, 0.3)
add(67.55, thud(85, 0.2), -20, -0.1, 0.05)
add(68.0, hit(40, 2.2), -12, 0, 0.5); add(68.0, pop(), -18, 0.4, 0.35)
# awake: a gasp, the clock, a lamp-lit quiet room
add(70.25, breath(0.5, True), -18, -0.2, 0.08)
for k, tt in enumerate(np.arange(69.6, 90.0, 1.0)): add(tt, tick(k % 2 == 0), -28, -0.3, 0.04)
for tt in (73.6, 75.0, 76.4, 79.0, 80.4): add(tt, rustle(0.7, 1500), -31, 0.1, 0.04) # her hand on his hair
add(84.8, whisper_air(2.0), -33, 0.1, 0.15)
# "karena dia sudah menemukan rumah kita": his heart again
add(87.6, heartbeat(3, 80), -22, 0, 0.03)
# "dari bawah ranjang terdengar suara kecil…" "Ibu… aku masih di sini."
add(90.2, string_swell(3.0, (220, 233, 247)), -29, 0, 0.3)
add(93.3, whisper_air(1.4), -30, -0.2, 0.3)
add(94.45, stinger(2.0, 50), -16, 0, 0.4)
add(95.7, hit(38, 0.9), -16, 0, 0.5)

st = mix.render(wet=0.9, peak=0.9)
write_wav(sys.argv[1] if len(sys.argv) > 1 else "sfx_horror3.wav", st)
print("ok", st.shape)
