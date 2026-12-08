"""SFX for "Bawah Ranjang" (horror short). Sparse, studio-grade, keyed to horrorAnim.js timings.
usage: python3 sfx_horror.py out.wav
"""
import sys
import numpy as np
from sfxlib import Mix, write_wav, lp

SR = 44100; D = 67.2; rng = np.random.default_rng(23)
mix = Mix(D, rt60=1.1)
def add(t, x, db, pan=0.0, send=0.12): mix.add(t, x, db, pan, send)
def noise(n): return rng.standard_normal(n)
def hp(x, fc): return x - lp(x, fc)
def env(n, att, dec): t = np.arange(n) / SR; return np.minimum(1, t / max(att, 1e-4)) * np.exp(-t / dec)
def N(d): return int(d * SR)

# ------------------------------------------------------------------ voices
def tick(hi=True):
    n = N(0.05); t = np.arange(n) / SR
    return (hp(noise(n), 2200) * 0.6 + np.sin(2 * np.pi * (2900 if hi else 2300) * t) * 0.5) * env(n, 0.0004, 0.006)
def bong(f=98, dur=4.5):
    n = N(dur); t = np.arange(n) / SR; x = 0
    for r, a, d in [(1, 1, 2.6), (2.0, 0.5, 1.6), (2.76, 0.35, 1.1), (5.4, 0.15, 0.5)]: x = x + a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d)
    return x * env(n, 0.003, 30) * 0.7
def step(soft=1.0, f=95):
    n = N(0.16); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (f + 40 * np.exp(-t * 40)) * t) * env(n, 0.001, 0.035) * 0.9 + lp(noise(n), 1400) * env(n, 0.001, 0.02) * 0.5) * soft
def rustle(dur, fc=2600):
    n = N(dur); t = np.linspace(0, 1, n); am = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.1 * t * dur)) * (0.6 + 0.4 * rng.random())
    return hp(lp(noise(n), fc), 500) * am * np.sin(np.pi * t) ** 0.7 * 0.5
def creak(dur, f0=140):
    n = N(dur); t = np.arange(n) / SR; u = t / dur
    f = f0 + 55 * np.sin(2 * np.pi * 0.9 * t) + 35 * u + 18 * np.sin(2 * np.pi * 7.3 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.7 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    pulses = np.maximum(0, np.sin(ph)) ** 6  # stick-slip friction pulses
    x = lp(pulses - pulses.mean(), 3200) * 1.6 + hp(noise(n), 2500) * 0.05
    return x * np.sin(np.pi * np.minimum(1, u * 1.0)) ** 0.6
def latch():
    n = N(0.09); t = np.arange(n) / SR
    return (hp(noise(n), 1800) * env(n, 0.0004, 0.01) + np.sin(2 * np.pi * 1350 * t) * env(n, 0.0004, 0.02) * 0.4)
def switch():
    n = N(0.05); return hp(noise(n), 2500) * env(n, 0.0003, 0.004) * 0.9
def slam():
    n = N(1.2); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (55 + 70 * np.exp(-t * 18)) * t) * env(n, 0.001, 0.16)
    crack = lp(noise(n), 2400) * env(n, 0.0005, 0.035) * 0.9
    rattle = np.zeros(n)
    for k in range(9):
        i = N(0.05 + k * 0.045 + rng.uniform(0, 0.02)); m = N(0.03); tt = np.arange(m) / SR
        rattle[i:i + m] += np.sin(2 * np.pi * rng.uniform(600, 1100) * tt) * np.exp(-tt / 0.008) * 0.25 * np.exp(-k / 3)
    return body * 1.1 + crack + rattle
def buzz(dur):
    n = N(dur); t = np.arange(n) / SR; gate = (np.sin(2 * np.pi * 9 * t + 3 * np.sin(2 * np.pi * 2.3 * t)) > -0.2).astype(float)
    hum = np.sign(np.sin(2 * np.pi * 100 * t)) * 0.3 + np.sin(2 * np.pi * 200 * t) * 0.3
    return lp(hum * lp(gate, 60) + hp(noise(n), 3500) * gate * 0.25, 4000)
def pop():
    n = N(0.35); t = np.arange(n) / SR
    return hp(noise(n), 1200) * env(n, 0.0002, 0.012) * 1.2 + np.sin(2 * np.pi * 3200 * t) * env(n, 0.0002, 0.05) * 0.2
def breath(dur, inhale):
    n = N(dur); u = np.linspace(0, 1, n); shape = np.sin(np.pi * u) ** (1.5 if inhale else 0.8)
    x = lp(hp(noise(n), 700 if inhale else 450), 3800 if inhale else 2400)
    return x * shape * (0.35 if inhale else 0.45)
def thud(f=60, dur=0.45):
    n = N(dur); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (f + 50 * np.exp(-t * 30)) * t) * env(n, 0.001, 0.09) + lp(noise(n), 900) * env(n, 0.001, 0.04) * 0.5
def scrape(dur):
    n = N(dur); t = np.arange(n) / SR; am = np.maximum(0, np.sin(2 * np.pi * (13 / (2 * np.pi)) * t * 2)) ** 2
    return hp(lp(noise(n), 1800), 250) * (0.3 + 0.7 * am) * 0.5
def drone(dur, f=41.2, swell=0.0):
    n = N(dur); t = np.arange(n) / SR; u = t / dur
    x = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t + 0.6 * np.sin(2 * np.pi * 0.11 * t)) + 0.3 * np.sin(2 * np.pi * f * 2.03 * t)) * 0.4
    air = lp(hp(noise(n), 200), 700) * 0.12
    return (x + air) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t) ** 2) * (1 + swell * u)
def stinger(dur=3.5, f=55):
    n = N(dur); t = np.arange(n) / SR; u = t / dur
    low = np.sin(2 * np.pi * (f + 6 * np.exp(-t * 3)) * t) * env(n, 0.002, 1.1)
    cl = sum(np.sin(2 * np.pi * ff * t + 2 * np.sin(2 * np.pi * 5.5 * t)) for ff in (466, 494, 523)) * 0.07 * np.minimum(1, u * 6) * np.exp(-t / 1.4)
    return low + cl
def string_swell(dur, fs=(311, 330, 349)):
    n = N(dur); t = np.arange(n) / SR; u = t / dur
    x = sum(np.sin(2 * np.pi * ff * t + 1.5 * np.sin(2 * np.pi * (4.7 + k) * t)) for k, ff in enumerate(fs)) / len(fs)
    return lp(x, 2600) * (u ** 1.6) * np.minimum(1, (1 - u) * 12)

# ------------------------------------------------------------------ events (times from horrorAnim.js / VO words)
# low room tone / dread bed, very quiet; night 2 a little darker and swelling into the ending
add(0.0, drone(24.4, 41.2), -31, 0, 0.05)
add(25.0, drone(41.0, 38.9, swell=0.9), -30, 0, 0.05)

# night 1: clock macro — ticks up to midnight, one deep strike on "dua belas"
for k, tt in enumerate(np.arange(0.15, 2.4, 1.0)): add(tt, tick(k % 2 == 0), -22, -0.1, 0.04)
add(1.7, bong(98), -14, -0.1, 0.35)
# mother kneels, shakes him awake; he sits up
add(2.3, rustle(0.6, 1800), -27, -0.1, 0.08)
add(3.5, rustle(0.9, 2200), -26, -0.15, 0.08)
add(4.2, rustle(0.8, 2600), -25, -0.15, 0.08)
# hop off the bed, land, lie down, roll under
add(13.28, thud(80, 0.3), -17, -0.2, 0.1)
add(13.5, rustle(1.0, 2000), -26, -0.2, 0.06)
add(14.6, rustle(1.3, 1500), -24, -0.2, 0.05)
# her footsteps to the door (walk cadence)
for k, tt in enumerate(np.arange(16.6, 22.4, 0.55)): add(tt, step(0.8, 95 if k % 2 else 105), -24 + (2 if tt > 20 else 0), np.clip(-0.4 + (tt - 16.5) / 6 * 1.0, -0.5, 0.6), 0.1)
# door closes, latch; the lamp clicks off
add(22.45, creak(0.7, 170), -27, 0.5, 0.12)
add(23.15, latch(), -18, 0.5, 0.12)
add(23.3, switch(), -21, -0.2, 0.06)

# night 2: midnight again (clock) — a second, darker strike
for k, tt in enumerate(np.arange(25.2, 26.6, 1.0)): add(tt, tick(k % 2 == 0), -22, -0.1, 0.04)
add(25.9, bong(92), -15, -0.1, 0.4)
# the door creaks open by itself
add(26.6, creak(2.4, 120), -19, 0.5, 0.2)
# slow footsteps in the hallway (the shadow), heard through the door
for tt in np.arange(27.3, 29.2, 0.72): add(tt, lp(step(0.9, 85), 1200), -24, 0.6, 0.25)
# the voice from outside: the hallway bulb flickers
add(31.75, buzz(0.7), -27, 0.6, 0.2)
add(33.7, buzz(0.35), -28, 0.6, 0.2)
# the shadow walks away
for tt in np.arange(39.45, 40.6, 0.7): add(tt, lp(step(0.8, 85), 1100), -27, 0.65, 0.25)
# someone bursts in: door slam, running steps
add(41.5, slam(), -9, 0.55, 0.3)
for k, tt in enumerate(np.arange(41.6, 42.9, 0.26)): add(tt, step(1.0, 110), -20, 0.5 - k * 0.12, 0.1)
# her panting (breath under the VO)
tt = 42.95
while tt < 47.9:
    add(tt, breath(0.26, True), -27, 0.0, 0.08); add(tt + 0.29, breath(0.28, False), -26, 0.0, 0.08); tt += 0.57
# she drops and crawls under the bed
add(48.45, thud(65, 0.35), -18, -0.1, 0.1)
add(48.6, scrape(1.65), -25, -0.3, 0.05)
# the reveal at the door: low stinger on "pintu", strings creep in under the smile
add(58.3, stinger(3.6, 55), -15, 0.3, 0.35)
add(60.0, string_swell(6.0), -31, 0.2, 0.3)
# flickers on "Sayang" and at the end; the bulb dies, the lights go out
add(62.85, buzz(0.3), -27, 0.5, 0.2)
add(65.6, buzz(0.55), -26, 0.5, 0.2)
add(66.15, pop(), -17, 0.5, 0.35)
add(66.2, thud(45, 1.0), -19, 0.0, 0.4)

st = mix.render(wet=0.9, peak=0.9)
write_wav(sys.argv[1] if len(sys.argv) > 1 else "sfx_horror.wav", st)
print("ok", st.shape)
