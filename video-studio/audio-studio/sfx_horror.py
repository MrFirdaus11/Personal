"""SFX for "Bawah Ranjang" part 1 (horror short). Sparse, studio-grade, keyed to horrorAnim.js timings.
usage: python3 sfx_horror.py out.wav
"""
import sys
import numpy as np
from sfxlib import Mix, write_wav, lp
from horror_voices import *

D = 67.2
mix = Mix(D, rt60=1.1)
def add(t, x, db, pan=0.0, send=0.12): mix.add(t, x, db, pan, send)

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
