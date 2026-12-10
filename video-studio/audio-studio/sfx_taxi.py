"""SFX for "Penumpang Kursi Belakang" (the taxi). Sparse, studio-grade, keyed to engine3d/taxiAnim.js / taxivo word times.
usage: python3 sfx_taxi.py out.wav
"""
import sys
import numpy as np
from sfxlib import Mix, write_wav, lp
from horror_voices import *

D = 84.8
mix = Mix(D, rt60=0.55)  # a small car cabin, not a room
def add(t, x, db, pan=0.0, send=0.08): mix.add(t, x, db, pan, send)
sm = lambda u: np.clip(u, 0, 1) ** 2 * (3 - 2 * np.clip(u, 0, 1))

# --- the taxi's speed profile (mirror of taxiAnim.speed)
def speed(t):
    if t < 6.71: return 10
    if t < 7.55: return 10 * (1 - sm((t - 6.71) / (7.55 - 6.71)))
    if t < 13.42: return 0
    if t < 16.3: return 7.5 * (1 - sm((t - 13.42) / (16.3 - 13.42)))
    if t < 24.15: return 0
    if t < 26.5: return 10 * sm((t - 24.15) / (26.5 - 24.15))
    if t < 46.4: return 10
    if t < 49.45: return 10 * (1 - sm((t - 46.4) / (49.45 - 46.4)))
    return 0

def engine_bed():
    """idle hum + rpm-tracking harmonics + tyre/road rumble; muffled (we are mostly inside)."""
    n = N(D); t = np.arange(n) / SR; v = np.array([speed(x) for x in t[::441]]); v = np.interp(np.arange(n), np.arange(len(v)) * 441, v)
    f0 = 28 + 3.2 * v; ph = 2 * np.pi * np.cumsum(f0) / SR
    eng = np.sin(ph) * 0.6 + np.sin(2 * ph) * 0.35 + np.sin(3 * ph + 0.4) * 0.15
    eng *= 0.55 + 0.45 * (v / 10)
    road = lp(noise(n), 260) * (v / 10) ** 1.2 * 1.6 + lp(hp(noise(n), 400), 1400) * (v / 10) ** 1.5 * 0.25
    return lp(eng, 400) + road
def static(dur, k=1.0):
    n = N(dur); x = lp(hp(noise(n), 900), 4200) * 0.5
    for _ in range(int(14 * dur)):
        i = N(rng.uniform(0, dur - 0.03)); m = N(rng.uniform(0.004, 0.02)); x[i:i + m] += noise(m) * 1.6
    return x * k
def squeal(dur, f=2300):
    n = N(dur); t = np.arange(n) / SR; u = t / dur
    return (np.sin(2 * np.pi * (f + 120 * np.sin(2 * np.pi * 7 * t)) * t) * 0.5 + lp(hp(noise(n), 1500), 5000) * 0.6) * np.sin(np.pi * u) ** 0.6 * (1 - u) ** 0.3
def whoosh_rev(dur):
    n = N(dur); u = np.linspace(0, 1, n); x = lp(hp(noise(n), 500), 6000) * u ** 2.5
    return x * 0.8
def latch_door():
    return np.concatenate([latch() * 0.8, np.zeros(N(0.05)), thud(70, 0.25) * 0.9])
def drip():
    n = N(0.18); t = np.arange(n) / SR; f = 1100 + rng.uniform(-200, 300)
    return np.sin(2 * np.pi * (f + 900 * np.exp(-t * 60)) * t) * env(n, 0.0008, 0.03) * 0.6
def sniff():
    n = N(0.32); u = np.linspace(0, 1, n); return lp(hp(noise(n), 1200), 5000) * np.sin(np.pi * u) ** 2 * 0.5
def chatter(dur):
    out = np.zeros(N(dur)); k = 0.0
    while k < dur - 0.05: x = tick(True) * 0.5; i = N(k); out[i:i + len(x)] += x[: len(out) - i]; k += rng.uniform(0.045, 0.08)
    return lp(out, 3500)
def wind(dur):
    n = N(dur); u = np.linspace(0, 1, n); t = np.arange(n) / SR
    return lp(hp(noise(n), 700), 2200) * (0.4 + 0.3 * np.sin(2 * np.pi * 0.4 * t)) * np.sin(np.pi * u) ** 0.7 * 0.7
def crickets(dur):
    n = N(dur); t = np.arange(n) / SR; out = np.zeros(n)
    for f, rate, ph in ((4400, 2.3, 0.0), (4900, 3.1, 0.7), (4100, 1.7, 1.9)):
        gate = (np.sin(2 * np.pi * rate * t + ph) > 0.55).astype(float); am = (np.sin(2 * np.pi * 34 * t) > 0).astype(float)
        out += np.sin(2 * np.pi * f * t) * lp(gate * am, 300) * 0.25
    return out
def vibrate(dur):
    n = N(dur); t = np.arange(n) / SR; gate = ((t % 0.9) < 0.5).astype(float)
    return (np.sign(np.sin(2 * np.pi * 150 * t)) * 0.35 + np.sin(2 * np.pi * 150 * t) * 0.4) * lp(gate, 60) * 0.8
def ping(f=1318):
    n = N(0.9); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.25) + np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t / 0.18) * 0.5 * (t > 0.12)) * 0.5
def heartbeat(n_beats, bpm=70):
    out = np.zeros(N(n_beats * 60 / bpm + 0.5))
    for k in range(n_beats):
        for off, a in ((0.0, 1.0), (0.28, 0.65)):
            i = N(k * 60 / bpm + off); x = thud(48, 0.25) * a; out[i:i + len(x)] += x[: len(out) - i]
    return lp(out, 220)
def hit(f=42, dur=2.6):
    n = N(dur); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (f + 25 * np.exp(-t * 6)) * t) * env(n, 0.002, 0.9) + lp(noise(n), 300) * env(n, 0.002, 0.25) * 0.5

# ------------------------------------------------------------------ events
bed = engine_bed()
add(0.0, bed, -24, 0.0, 0.0)
add(0.0, drone(13.4, 36.7, swell=0.5), -33, 0, 0.05)
# the radio: static under the warning, a crackle as it dies
add(0.0, static(5.3), -30, 0.0, 0.05); add(5.1, static(0.35, 1.4), -27, 0.0, 0.05)
add(3.33, stinger(1.6, 58), -25, 0, 0.2)
# "menginjak rem": tyres squeal, the stop thumps him forward
add(6.7, squeal(0.95), -20, 0.2, 0.1); add(7.55, thud(70, 0.3), -22, 0, 0.05)
add(8.05, creak(0.6, 170), -29, 0.2, 0.05) # the seat as he turns
add(9.62, string_swell(3.6, (247, 262, 277)), -31, 0, 0.25)
# flashback: a reverse whoosh in, the meter clicks over to 23:00
add(12.5, whoosh_rev(0.95), -24, 0, 0.2)
add(17.6, tick(True), -24, -0.2, 0.05); add(20.0, tick(False), -26, -0.2, 0.05)
add(16.0, squeal(0.5, 2700) * 0.4, -32, 0.3, 0.1)
add(23.9, latch_door(), -24, -0.4, 0.1) # he gets in
add(21.63, drone(4.0, 41.2, swell=0.8), -32, 0, 0.05)
# the ride: dread under the passenger's answer
add(28.8, drone(15.0, 36.7, swell=0.6), -31, 0, 0.05)
add(32.5, string_swell(3.8, (233, 247, 262)), -30, 0, 0.3)
# smell: two sniffs; the wet seat, drips
add(38.4, sniff(), -24, 0.1, 0.04); add(38.85, sniff(), -26, 0.1, 0.04)
for tt in (39.25, 39.8, 40.3, 40.75, 41.2): add(tt, drip(), -24, -0.2, 0.15)
# the cold: wind through the seals, teeth chattering
add(41.5, wind(3.5), -27, 0, 0.1); add(42.6, chatter(1.6), -27, 0.1, 0.04)
# the warung: crickets (outside, through glass), the keeper runs, brakes
add(44.8, crickets(40.0), -33, 0.3, 0.1)
for k, tt in enumerate(np.arange(47.75, 49.45, 0.2)): add(tt, step(0.8, 120 if k % 2 else 110), -26, 0.4 - 0.04 * k, 0.08)
add(48.4, squeal(1.0, 2100) * 0.5, -28, 0.1, 0.1)
add(49.73, stinger(1.8, 60), -23, 0.3, 0.2)
add(50.4, switch(), -26, 0.0, 0.05) # cabin light on
# he points: heartbeat; "menguburkan": strings; "meninggal di sungai": hit
add(57.05, heartbeat(4, 76), -22, 0, 0.02)
add(63.2, string_swell(3.0, (220, 233, 247)), -29, 0, 0.3)
add(66.08, hit(44, 2.2), -18, 0, 0.3)
# he turns: the seat; "kosong"
add(68.9, creak(0.5, 160), -28, 0.2, 0.05)
add(70.26, stinger(2.4, 52), -18, 0, 0.35)
# relief, then the phone
add(73.1, breath(0.8, False), -22, 0.1, 0.05)
add(73.93, vibrate(1.7), -22, 0.2, 0.03); add(74.0, ping(1175), -26, 0.2, 0.1)
add(75.7, ping(1318) * 0.7, -28, 0.2, 0.1); add(79.42, ping(1568) * 0.6, -26, 0.2, 0.1)
add(75.6, drone(8.3, 34.6, swell=1.4), -27, 0, 0.05)
# "Saya masih duduk di belakang."
add(81.2, heartbeat(2, 90), -22, 0, 0.02)
add(82.25, wind(1.6) * 0.5, -30, -0.3, 0.3)
add(82.3, stinger(1.8, 50), -15, 0, 0.35)
add(83.95, hit(38, 0.85), -15, 0, 0.4)

st = mix.render(wet=0.7, peak=0.9)
write_wav(sys.argv[1] if len(sys.argv) > 1 else "sfx_taxi.wav", st)
print("ok", st.shape)
