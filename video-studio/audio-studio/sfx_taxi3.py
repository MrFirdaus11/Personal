"""SFX for "Penumpang Kursi Belakang" Part 3. Sparse, studio-grade, keyed to engine3d/taxi3Anim.js / taxivo3 word times.
Warung (taxi idling) -> in the car (the belt) -> a short drive -> the old house (crickets, the wife) -> the rear door, the wind,
the slam, sudden silence -> the envelope -> back in the car: the letter, the mirror, the locks.
usage: python3 sfx_taxi3.py out.wav
"""
import sys
import numpy as np
from sfxlib import Mix, write_wav, lp
from horror_voices import *

D = 126.2
mix = Mix(D, rt60=0.55)
def add(t, x, db, pan=0.0, send=0.08): mix.add(t, x, db, pan, send)
def fades(x, fi=0.3, fo=0.3):
    n = len(x); a = np.ones(n); i, o = min(n, N(fi)), min(n, N(fo))
    if i: a[:i] = np.linspace(0, 1, i)
    if o: a[n - o:] = np.minimum(a[n - o:], np.linspace(1, 0, o))
    return x * a

def idle(dur, f=27):
    n = N(dur); t = np.arange(n) / SR; f0 = f + 0.6 * np.sin(2 * np.pi * 0.35 * t); ph = 2 * np.pi * np.cumsum(f0) / SR
    x = np.sin(ph) * 0.6 + np.sin(2 * ph) * 0.35 + np.sin(3 * ph + 0.4) * 0.15
    return lp(x * (0.85 + 0.15 * np.sin(2 * np.pi * 1.7 * t)), 380)
def engine(dur, f_of_t):
    """a driving engine: the firing frequency follows f_of_t(seconds), with road roar under it."""
    n = N(dur); t = np.arange(n) / SR; f0 = f_of_t(t); ph = 2 * np.pi * np.cumsum(f0) / SR
    x = np.sin(ph) * 0.55 + np.sin(2 * ph) * 0.3 + np.sin(3 * ph + 0.4) * 0.15 + np.sin(0.5 * ph) * 0.2
    road = lp(noise(n), 260) * 0.5 * np.clip((f0 - 27) / 30, 0, 1)
    return lp(x, 520) + road
def crickets(dur):
    n = N(dur); t = np.arange(n) / SR; out = np.zeros(n)
    for f, rate, ph in ((4400, 2.3, 0.0), (4900, 3.1, 0.7), (4100, 1.7, 1.9)):
        gate = (np.sin(2 * np.pi * rate * t + ph) > 0.55).astype(float); am = (np.sin(2 * np.pi * 34 * t) > 0).astype(float)
        out += np.sin(2 * np.pi * f * t) * lp(gate * am, 300) * 0.25
    return out
def frogs(dur):
    n = N(dur); t = np.arange(n) / SR; out = np.zeros(n)
    for f, rate, ph in ((420, 0.9, 0.0), (530, 1.3, 2.0)):
        gate = (np.sin(2 * np.pi * rate * t + ph) > 0.8).astype(float); out += np.sin(2 * np.pi * f * t + 3 * np.sin(2 * np.pi * 25 * t)) * lp(gate, 30) * 0.3
    return lp(out, 1500)
def heartbeat(n_beats, bpm=70):
    out = np.zeros(N(n_beats * 60 / bpm + 0.5))
    for k in range(n_beats):
        for off, a in ((0.0, 1.0), (0.28, 0.65)):
            i = N(k * 60 / bpm + off); x = thud(48, 0.25) * a; out[i:i + len(x)] += x[: len(out) - i]
    return lp(out, 220)
def hit(f=42, dur=2.6):
    n = N(dur); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (f + 25 * np.exp(-t * 6)) * t) * env(n, 0.002, 0.9) + lp(noise(n), 300) * env(n, 0.002, 0.25) * 0.5
def whoosh_rev(dur):
    n = N(dur); u = np.linspace(0, 1, n); return lp(hp(noise(n), 500), 6000) * u ** 2.5 * 0.8
def belt_pull(dur):
    """webbing paid out of the retractor: a ratcheting, fabric zip that slows as it reaches the buckle."""
    n = N(dur); t = np.arange(n) / SR; u = t / dur
    rate = 38 * (1 - 0.6 * u); ph = np.cumsum(rate) / SR; clicks = (np.sin(2 * np.pi * ph) > 0.85).astype(float)
    fab = lp(hp(noise(n), 1500), 6000) * (0.35 + 0.65 * np.sin(np.pi * np.clip(u * 1.2, 0, 1)))
    return (fab * 0.5 + hp(lp(clicks, 3000), 800) * 0.6) * fades(np.ones(n), 0.05, 0.15)
def buckle_click():
    n = N(0.18); t = np.arange(n) / SR
    return (hp(noise(n), 2500) * env(n, 0.0005, 0.006) * 1.2 + np.sin(2 * np.pi * 3200 * t) * env(n, 0.0005, 0.02) * 0.5 + np.sin(2 * np.pi * 900 * t) * env(n, 0.001, 0.03) * 0.4)
def wind(dur, peak=0.4):
    n = N(dur); u = np.linspace(0, 1, n); t = np.arange(n) / SR
    g = np.clip(u / peak, 0, 1) ** 1.5 * np.clip((1 - u) / (1 - peak), 0, 1) ** 0.8
    howl = np.sin(2 * np.pi * (380 + 120 * np.sin(2 * np.pi * 0.4 * t)) * t) * 0.12
    nz = hp(noise(n), 200); return ((lp(nz, 1800) * (1 - g) + lp(nz, 3200) * g) * 0.9 + howl) * g
def leaves(dur):
    n = N(dur); u = np.linspace(0, 1, n); t = np.arange(n) / SR
    gr = (np.abs(noise(n)) > 2.6).astype(float); return hp(lp(gr * noise(n), 7000), 1800) * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * t)) * np.sin(np.pi * u) ** 0.5
def door_creak(dur, f0=190):
    return creak(dur, f0)
def paper(dur, fc=3200):
    n = N(dur); u = np.linspace(0, 1, n); t = np.arange(n) / SR
    crk = (np.abs(noise(n)) > 2.2).astype(float) * noise(n); return hp(lp(crk * 0.8 + noise(n) * 0.15, fc + 2500), fc * 0.4) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 2.5 * t))) * np.sin(np.pi * u) ** 0.4
def tremolo_strings(dur, fs=(622, 659)):
    n = N(dur); t = np.arange(n) / SR; u = t / dur; x = np.zeros(n)
    for f in fs: x += np.sin(2 * np.pi * f * t + 0.003 * np.sin(2 * np.pi * 5 * t) * f) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t))
    return lp(x, 3500) * np.minimum(1, u * 4) * np.minimum(1, (1 - u) * 6) * 0.4
def lock(f=1.0):
    n = N(0.12); t = np.arange(n) / SR
    return (hp(noise(n), 1500) * env(n, 0.0005, 0.008) + np.sin(2 * np.pi * 1400 * f * t) * env(n, 0.0005, 0.015) * 0.6 + np.sin(2 * np.pi * 180 * t) * env(n, 0.001, 0.04) * 0.6)
def steps(t0, t1, period, f=105, db=-25, pan=0.2, soft=0.8):
    k = 0; tt = t0
    while tt < t1:
        add(tt, step(soft, f + (10 if k % 2 else 0)), db, pan, 0.08); tt += period; k += 1

# ------------------------------------------------------------------ beds
SEAT = 13.29; GO = 24.6; ARR = 29.56; STOP = ARR + 1.8; HUSH = (81.12, 85.6); BACK = 104.45
add(0.0, fades(idle(SEAT) * 0.6, 0.1, 0.2), -31, -0.3, 0.1)                  # the taxi idling across the road
add(0.0, fades(crickets(SEAT), 0.3, 0.3), -31, 0.25, 0.12)
add(SEAT, fades(idle(GO - SEAT), 0.05, 0.4), -25, 0.0, 0.0)                    # inside: the idle, close
add(SEAT, fades(crickets(GO - SEAT) * 0.4, 0.2, 0.5), -38, 0.3, 0.1)
add(GO - 0.3, fades(engine(ARR - GO + 0.3, lambda t: 27 + 26 * np.clip(t / 2.2, 0, 1) ** 0.7), 0.3, 0.05), -24, 0, 0.02)  # pulling away
add(ARR, fades(engine(STOP - ARR + 0.6, lambda t: 40 - 13 * np.clip(t / 1.8, 0, 1)), 0.05, 0.5), -24, 0, 0.02)       # arriving, braking
add(ARR + 0.4, fades(lp(noise(N(1.3)), 900) * np.linspace(1, 0, N(1.3)), 0.05, 0.3), -33, 0, 0.05)  # tyres on gravel
add(STOP, fades(idle(BACK - STOP) * 0.6, 0.4, 0.3), -31, -0.25, 0.1)            # the taxi idles at the gate
add(STOP, fades(crickets(HUSH[0] - STOP), 1.0, 0.02), -30, 0.3, 0.12)
add(STOP, fades(frogs(HUSH[0] - STOP), 1.0, 0.02), -35, -0.4, 0.15)
add(HUSH[1], fades(crickets(BACK - HUSH[1]), 2.5, 0.3), -33, 0.3, 0.12)         # the night comes back, quieter
add(BACK, fades(idle(D - BACK), 0.05, 2.0), -26, 0.0, 0.0)                     # inside again
add(BACK, fades(crickets(118.79 - BACK) * 0.4, 0.1, 0.3), -38, 0.3, 0.1)
# ------------------------------------------------------------------ the warung
add(0.0, drone(13.0, 34.6, swell=0.5), -31, 0, 0.05)
add(4.22, stinger(1.8, 58), -27, 0, 0.3)                                       # the address
add(6.3, heartbeat(3, 76), -25, 0, 0.02)
add(8.9, string_swell(3.0, (233, 247, 262)), -33, 0, 0.25)
steps(10.65, 12.9, 0.5, 110, -26, 0.15)
# ------------------------------------------------------------------ in the car: the belt
add(SEAT + 0.08, latch(), -21, 0.35, 0.05); add(SEAT + 0.42, thud(62, 0.35), -20, 0.35, 0.08)  # the door shuts
add(14.76, string_swell(1.9, (220, 233, 247)), -33, 0, 0.3)
add(16.69, drone(8.0, 32.7, swell=0.7), -29, 0, 0.05)
add(17.7, belt_pull(2.2), -24, -0.3, 0.06)
add(19.92, buckle_click(), -17, -0.2, 0.08)
add(19.95, stinger(2.0, 52), -22, -0.2, 0.32)
add(21.1, breath(0.9, False), -33, -0.3, 0.2); add(22.7, breath(0.9, False), -35, -0.3, 0.2)  # someone breathing behind him
add(24.25, heartbeat(4, 92), -23, 0, 0.02)
add(26.3, tick(True) * 0.6, -30, 0.1, 0.08); add(26.45, tick(False) * 0.5, -32, 0.1, 0.08)       # the map
# ------------------------------------------------------------------ the house
add(31.3, door_creak(0.9, 150), -27, 0.4, 0.15)                                # the front door
steps(31.85, 33.3, 0.36, 135, -30, 0.35, 0.5); steps(33.3, 34.9, 0.4, 100, -28, 0.2, 0.6)  # wood, then earth
add(33.7, string_swell(3.8, (196, 233, 294)), -33, 0, 0.3)                    # her eyes
add(37.7, latch(), -22, 0.15, 0.05); add(37.85, creak(0.35, 230), -30, 0.15, 0.05)
steps(38.45, 39.6, 0.48, 108, -26, 0.0)
add(39.1, thud(66, 0.3), -25, 0.1, 0.08)                                       # he pushes the door shut
add(42.1, drone(6.5, 36.7, swell=0.6), -32, 0, 0.05)
add(44.45, stinger(1.5, 60), -27, 0, 0.3)                                      # "Arman?"
add(47.2, hit(46, 1.8), -24, 0, 0.3)                                           # she sees him
add(48.8, string_swell(4.5, (220, 262, 330)), -30, 0, 0.3)                     # "akhirnya kamu pulang"
add(57.3, stinger(1.4, 56), -27, -0.2, 0.3)                                    # the belt, still fastened
add(58.7, drone(9.3, 30.9, swell=0.5), -32, 0, 0.05)
# ------------------------------------------------------------------ the rear door, the wind, the mist
add(68.0, whoosh_rev(0.6), -27, 0, 0.2)
add(68.6, latch(), -19, -0.25, 0.05); add(68.7, door_creak(1.1, 120), -23, -0.25, 0.12)   # opens by itself
add(68.65, stinger(2.2, 46), -21, 0, 0.35)
add(70.75, wind(4.2, 0.35), -18, 0.1, 0.25)
add(70.9, leaves(3.2), -27, 0.3, 0.15)
add(72.9, drone(7.0, 27.5, swell=1.0), -27, 0, 0.1)                            # the mist
add(73.0, tremolo_strings(6.5, (494, 523)), -33, 0, 0.35)
add(77.3, string_swell(3.0, (196, 220, 262)), -30, 0, 0.3)
add(80.0, slam(), -15, -0.25, 0.2); add(80.03, thud(54, 0.5), -16, -0.25, 0.2)  # the door slams
add(80.02, hit(38, 1.1), -20, 0, 0.4)
# HUSH: 81.12 - 85.6 nothing at all
add(83.3, breath(1.2, False), -30, 0.05, 0.05)                                 # he breathes out
# ------------------------------------------------------------------ the envelope
steps(86.05, 86.9, 0.45, 108, -28, 0.0); steps(86.45, 88.0, 0.42, 100, -30, 0.25, 0.5)
add(89.1, paper(0.9, 2800), -27, 0.1, 0.06)
add(92.3, drone(5.0, 32.7, swell=0.6), -32, 0, 0.05)
add(94.75, stinger(1.6, 58), -25, 0, 0.3)
add(99.7, drone(4.6, 30.9, swell=0.8), -31, 0, 0.05)
# ------------------------------------------------------------------ back in the car: the letter, the mirror, the locks
add(BACK + 0.02, thud(62, 0.3), -24, 0.35, 0.08)
add(104.6, heartbeat(3, 70), -27, 0, 0.02)
add(106.35, paper(1.1, 3600), -22, 0.05, 0.05)                                 # tears the envelope
add(108.0, paper(0.7, 2400), -24, 0.0, 0.05)                                   # unfolds the letter
add(111.1, string_swell(5.0, (247, 294, 330)), -32, 0, 0.3)
add(113.3, drone(5.4, 29.1, swell=0.9), -28, 0, 0.05)
add(113.36, stinger(1.6, 50), -25, 0, 0.3)                                     # "Sekarang, giliran saya ..."
add(116.4, heartbeat(3, 64), -23, 0, 0.02)
add(118.0, whoosh_rev(0.79), -23, 0, 0.2)
add(118.79, hit(40, 2.4), -15, 0, 0.35); add(118.8, stinger(2.6, 44), -18, 0, 0.4)  # the mirror
add(119.3, tremolo_strings(4.4, (622, 659)), -30, 0, 0.35)
add(119.0, drone(7.2, 27.5, swell=1.2), -25, 0, 0.1)
add(122.2, heartbeat(3, 118), -21, 0, 0.02)
for k, dt in enumerate((0.0, 0.05, 0.11, 0.16)): add(123.84 + dt, lock(1 + 0.06 * k), -15 + k, (-0.4, 0.4, -0.2, 0.25)[k], 0.08)  # every lock drops
add(124.4, hit(34, 1.8), -15, 0, 0.45)

st = mix.render(wet=0.7, peak=0.9)
write_wav(sys.argv[1] if len(sys.argv) > 1 else "sfx_taxi3.wav", st)
print("ok", st.shape)
