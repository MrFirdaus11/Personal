"""SFX for "Penumpang Kursi Belakang" Part 2 ("Penumpang yang Tak Terlihat"). Sparse, studio-grade, keyed to
engine3d/taxi2Anim.js / taxivo2 word times. The taxi idles beside the warung the whole time.
usage: python3 sfx_taxi2.py out.wav
"""
import sys
import numpy as np
from sfxlib import Mix, write_wav, lp
from horror_voices import *

D = 101.7
mix = Mix(D, rt60=0.55)
def add(t, x, db, pan=0.0, send=0.08): mix.add(t, x, db, pan, send)
OUT = 50.74  # he is out of the car from here: the cabin sounds go distant

def idle(dur):
    """the parked engine: a low, slightly uneven idle (muffled)."""
    n = N(dur); t = np.arange(n) / SR; f0 = 27 + 0.6 * np.sin(2 * np.pi * 0.35 * t); ph = 2 * np.pi * np.cumsum(f0) / SR
    x = np.sin(ph) * 0.6 + np.sin(2 * ph) * 0.35 + np.sin(3 * ph + 0.4) * 0.15
    return lp(x * (0.85 + 0.15 * np.sin(2 * np.pi * 1.7 * t)), 380)
def crickets(dur):
    n = N(dur); t = np.arange(n) / SR; out = np.zeros(n)
    for f, rate, ph in ((4400, 2.3, 0.0), (4900, 3.1, 0.7), (4100, 1.7, 1.9)):
        gate = (np.sin(2 * np.pi * rate * t + ph) > 0.55).astype(float); am = (np.sin(2 * np.pi * 34 * t) > 0).astype(float)
        out += np.sin(2 * np.pi * f * t) * lp(gate * am, 300) * 0.25
    return out
def ringback(dur):
    """the call going out, heard from his phone's speaker: 425 Hz, 1 s on / 3 s off, band-limited."""
    n = N(dur); t = np.arange(n) / SR; gate = lp(((t % 4.0) < 1.0).astype(float), 40)
    return hp(lp(np.sin(2 * np.pi * 425 * t) * gate, 3000), 300) * 0.6
def ringtone(dur):
    """an old phone's polyphonic ring (an original little figure), from the back seat; a buzz under it."""
    seq = [1319, 1175, 1319, 988, 0, 1319, 1175, 1568, 1319, 0, 0, 0]; nd = 0.13
    one = []
    for f in seq:
        n = N(nd); t = np.arange(n) / SR
        one.append((np.sign(np.sin(2 * np.pi * f * t)) * 0.25 + np.sin(2 * np.pi * f * t) * 0.5 + np.sin(4 * np.pi * f * t) * 0.15) * env(n, 0.004, 0.09) if f else np.zeros(n))
    one = np.concatenate(one); reps = int(np.ceil(dur / (len(one) / SR)))
    x = np.tile(one, reps)[: N(dur)]
    tb = np.arange(N(dur)) / SR; buzz = np.sin(2 * np.pi * 150 * tb) * lp(((tb % 1.2) < 0.6).astype(float), 50) * 0.35
    return lp(x, 5000) + buzz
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
def whoosh_rev(dur):
    n = N(dur); u = np.linspace(0, 1, n); return lp(hp(noise(n), 500), 6000) * u ** 2.5 * 0.8
def slide(dur):
    """the old phone dragged across the wet seat: a soft, rubbery scrape."""
    n = N(dur); u = np.linspace(0, 1, n); x = lp(hp(noise(n), 300), 1800) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * u * dur))
    return x * np.sin(np.pi * u) ** 0.8 * 0.7
def horn(dur):
    """a car horn heard from ~5 m away: two detuned tones, slightly nasal."""
    n = N(dur); t = np.arange(n) / SR; x = np.zeros(n)
    for f in (405, 508):
        x += np.sign(np.sin(2 * np.pi * f * t)) * 0.35 + np.sin(2 * np.pi * f * t) * 0.3 + np.sin(2 * np.pi * 2 * f * t) * 0.12
    a = np.minimum(1, t / 0.015) * np.minimum(1, (dur - t) / 0.03)
    return hp(lp(x * a, 2600), 250) * 0.6
def water(dur):
    n = N(dur); u = np.linspace(0, 1, n); t = np.arange(n) / SR
    return (lp(noise(n), 500) * 0.8 + lp(hp(noise(n), 900), 2400) * 0.2 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * t))) * np.sin(np.pi * u) ** 0.6
def gravel_steps(t0, t1, period=0.19):
    k = 0; tt = t0
    while tt < t1:
        x = step(0.9, 115 if k % 2 else 105).copy(); m = min(len(x), N(0.08)); x[:m] += lp(hp(noise(m), 1200), 4000) * env(m, 0.002, 0.03) * 0.35
        add(tt, x, -24, 0.1 + 0.25 * (tt - t0) / (t1 - t0), 0.08); tt += period; k += 1

# ------------------------------------------------------------------ beds
add(0.0, idle(OUT), -25, 0.0, 0.0)
add(OUT, idle(D - OUT) * 0.5, -31, -0.35, 0.1)            # the taxi, idling across the road
add(OUT, crickets(D - OUT), -31, 0.25, 0.12)
add(0.0, crickets(OUT) * 0.4, -38, 0.3, 0.1)              # through the glass
add(0.0, drone(16.9, 34.6, swell=0.6), -30, 0, 0.05)
# ------------------------------------------------------------------ in the car
add(0.0, stinger(2.2, 52), -24, -0.2, 0.3)                 # the voice from the back seat
add(7.68, string_swell(4.4, (233, 247, 262)), -30, 0, 0.25)  # frozen
add(13.75, creak(0.6, 165), -28, 0.2, 0.05)                # the seat as he turns
add(14.66, stinger(1.8, 58), -24, 0, 0.3)                  # nobody
add(17.4, heartbeat(4, 78), -23, 0, 0.02)
add(20.5, drone(8.5, 38.9, swell=0.8), -31, 0, 0.05)
add(24.25, tick(True), -24, 0.1, 0.03)                     # he taps "call"
add(24.4, ringback(19.8), -33, 0.15, 0.02)                 # the call goes out ...
add(28.5, ringtone(15.7), -25, -0.35, 0.12)                # ... and rings in the back seat
add(28.45, stinger(1.6, 60), -22, -0.2, 0.25)
add(30.7, creak(0.9, 150), -29, 0.2, 0.05)                 # turns, slowly
add(32.26, string_swell(4.0, (220, 233, 247)), -31, 0, 0.3)
add(39.9, hit(44, 2.0), -19, 0, 0.3)                       # his face
add(41.35, whoosh_rev(0.5), -24, 0, 0.2)                   # memory flash
add(41.84, stinger(2.0, 50), -21, 0, 0.35)
add(44.22, drone(5.0, 32.7, swell=1.2), -26, 0, 0.1)       # the ringing cuts out: silence, then the voice
add(47.0, stinger(2.2, 48), -19, -0.2, 0.35)
add(47.75, slide(1.3), -23, -0.35, 0.08)                   # the phone moves by itself
add(48.9, heartbeat(2, 100), -22, 0, 0.02)
# ------------------------------------------------------------------ out of the car
add(50.0, latch(), -22, 0.3, 0.05); add(50.25, creak(0.4, 210), -28, 0.3, 0.05)  # the door flung open
add(50.62, thud(65, 0.3), -26, 0.3, 0.08)
gravel_steps(51.05, 52.75)
add(52.7, breath(0.9, True), -24, 0.15, 0.05); add(53.6, breath(0.8, False), -26, 0.15, 0.05)
add(57.55, ping(1568) * 0.4, -32, 0.1, 0.1)                # the keeper's phone
add(62.1, heartbeat(3, 72), -24, 0, 0.02)                  # "Arman"
add(63.15, hit(40, 2.4), -21, 0, 0.3)                      # "meninggal"
add(63.3, water(3.4), -31, 0, 0.25)                        # the river photo
add(66.5, drone(4.8, 36.7, swell=0.8), -31, 0, 0.05)
add(72.2, heartbeat(3, 88), -22, 0, 0.02)                  # "ketakutan"
add(79.3, drone(7.6, 32.7, swell=1.0), -29, 0, 0.08)       # "Karena sejak meninggal ..."
add(81.3, string_swell(5.5, (196, 208, 220)), -30, 0, 0.3)
add(86.3, stinger(1.6, 55), -23, 0, 0.3)                   # "... sampai rumah."
# ------------------------------------------------------------------ the horn, twice; the message
add(91.3, horn(0.42), -15, -0.35, 0.18)
add(92.44, horn(0.42), -15, -0.35, 0.18)
add(92.87, hit(38, 1.6), -19, -0.2, 0.35)                  # someone in the back seat
add(93.95, vibrate(1.3), -23, 0.15, 0.03); add(94.0, ping(1175), -25, 0.15, 0.1)
add(97.1, ping(1318) * 0.7, -29, 0.15, 0.1)
add(95.6, drone(5.6, 30.9, swell=1.5), -26, 0, 0.05)
add(98.7, heartbeat(3, 96), -22, 0, 0.02)
add(100.75, hit(36, 0.9), -15, 0, 0.4)

st = mix.render(wet=0.7, peak=0.9)
write_wav(sys.argv[1] if len(sys.argv) > 1 else "sfx_taxi2.wav", st)
print("ok", st.shape)
