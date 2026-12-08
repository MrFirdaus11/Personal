"""Prepare a USER-RECORDED voiceover (any language, e.g. Indonesian) for the engine.

usage:
  python3 prep_user_vo.py <recording.(mp3|m4a|wav|ogg|opus)> <script.txt> <outdir> [scribe_words.json]

Writes into <outdir>:
  voice.wav    44.1 kHz mono, 30 Hz high-pass, loudness-normalised to -15 LUFS (master.sh does the final -14)
  script.txt   copy of the script (captions use the script words exactly)
  words.json   [{word,start,end}] one entry per script word, seconds

Timing source:
  * with scribe_words.json (ElevenLabs Scribe / any ASR list of {text|word, start, end}):
    ASR words are matched to the script with difflib, unmatched script words are interpolated.
  * without it (offline fallback): speech regions from ffmpeg silencedetect, script words spread
    over them by syllable weight. Good enough for 2-word captions; check the contact sheet.
"""
import sys, os, re, json, shutil, subprocess, difflib
TH = os.environ.get("VO_SIL_DB", "-32"); MIN_SIL = os.environ.get("VO_SIL_MIN", "0.12")

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)

def norm(w):
    return re.sub(r"[^0-9a-zà-ÿ]", "", w.lower())

def syl(w):
    n = max(1, len(re.findall(r"[aiueoy]+", w.lower())))
    letters = len(re.sub(r"[^a-zà-ÿ]", "", w.lower()))
    return 0.5 * n + 0.5 * letters / 2.4 + 0.15

def duration(wav):
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav])
    return float(r.stdout.strip())

def speech_regions(wav, dur):
    r = run(["ffmpeg", "-hide_banner", "-i", wav, "-af", "silencedetect=noise=%sdB:d=%s" % (TH, MIN_SIL) + "", "-f", "null", "-"])
    sil, s0 = [], None
    for line in r.stderr.splitlines():
        m = re.search(r"silence_start: ([\d.]+)", line)
        if m: s0 = float(m.group(1))
        m = re.search(r"silence_end: ([\d.]+)", line)
        if m and s0 is not None: sil.append((s0, float(m.group(1)))); s0 = None
    if s0 is not None: sil.append((s0, dur))
    regs, t = [], 0.0
    for a, b in sil:
        if a - t > 0.05: regs.append([t, a])
        t = b
    if dur - t > 0.05: regs.append([t, dur])
    return regs or [[0.0, dur]]

def offline_align(words, regs):
    """DP: split the script into contiguous word groups, one per speech region (a region may get
    no words = breath/noise, at a cost). Cost = squared mismatch between region length and the
    group's syllable weight * global rate, minus a bonus when a group ends on punctuation."""
    w = [syl(x) for x in words]
    N, R = len(words), len(regs)
    rate = sum(b - a for a, b in regs) / sum(w)
    pre = [0.0]
    for x in w: pre.append(pre[-1] + x)
    punct = [bool(re.search(r"[.,!?;:…]$", x)) for x in words]
    INF = float("inf")
    D = [[INF] * (N + 1) for _ in range(R + 1)]; P = [[0] * (N + 1) for _ in range(R + 1)]
    D[0][0] = 0.0
    for r in range(1, R + 1):
        dr = regs[r - 1][1] - regs[r - 1][0]
        for n in range(N + 1):
            best, arg = D[r - 1][n] + 2.0 * dr * dr + 0.3, n          # empty region
            for m in range(max(0, n - 40), n):
                if D[r - 1][m] == INF: continue
                c = D[r - 1][m] + (dr - (pre[n] - pre[m]) * rate) ** 2 - (0.35 if punct[n - 1] else 0) + (0.25 if not punct[n - 1] and n < N else 0)
                if c < best: best, arg = c, m
            D[r][n], P[r][n] = best, arg
    groups, n = [], N
    for r in range(R, 0, -1):
        m = P[r][n]; groups.append((r - 1, m, n)); n = m
    out = []
    for ri, m, n in reversed(groups):
        if m == n: continue
        a, b = regs[ri]; t = a; gw = pre[n] - pre[m]
        for j in range(m, n):
            d = (b - a) * w[j] / gw
            out.append({"word": words[j], "start": round(t, 3), "end": round(t + d, 3)}); t += d
    return out

def asr_align(words, asr, dur):
    aw = [x for x in asr if x.get("type", "word") == "word"]
    at = [norm(x.get("text", x.get("word", ""))) for x in aw]
    st = [norm(x) for x in words]
    res = [None] * len(words)
    sm = difflib.SequenceMatcher(a=st, b=at, autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            x = aw[blk.b + k]; res[blk.a + k] = (float(x["start"]), float(x["end"]))
    # fuzzy pass for near-misses inside replace opcodes
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "replace" and i2 - i1 == j2 - j1:
            for k in range(i2 - i1):
                x = aw[j1 + k]; res[i1 + k] = (float(x["start"]), float(x["end"]))
    # interpolate gaps
    known = [i for i, r in enumerate(res) if r]
    matched = len(known)
    for i in range(len(res)):
        if res[i]: continue
        p = max([k for k in known if k < i], default=None); n = min([k for k in known if k > i], default=None)
        t0 = res[p][1] if p is not None else 0.0
        t1 = res[n][0] if n is not None else dur
        cnt = (n if n is not None else len(res)) - (p if p is not None else -1) - 1
        pos = i - (p if p is not None else -1) - 1
        step = max(0.01, (t1 - t0) / max(1, cnt))
        res[i] = (t0 + pos * step, t0 + (pos + 1) * step)
    print(f"ASR matched {matched}/{len(words)} script words")
    return [{"word": w, "start": round(a, 3), "end": round(b, 3)} for w, (a, b) in zip(words, res)]

def main():
    if len(sys.argv) < 4: print(__doc__); sys.exit(1)
    rec, scr, out = sys.argv[1:4]
    asr = sys.argv[4] if len(sys.argv) > 4 else None
    os.makedirs(out, exist_ok=True)
    wav = os.path.join(out, "voice.wav")
    r = run(["ffmpeg", "-v", "error", "-y", "-i", rec, "-ac", "1", "-ar", "44100",
             "-af", "highpass=f=30,loudnorm=I=-15:TP=-1.5:LRA=7", wav])
    if r.returncode: print(r.stderr); sys.exit(1)
    shutil.copy(scr, os.path.join(out, "script.txt")) if os.path.abspath(scr) != os.path.abspath(os.path.join(out, "script.txt")) else None
    words = open(scr, encoding="utf-8").read().split()
    dur = duration(wav)
    if asr:
        data = json.load(open(asr, encoding="utf-8"))
        if isinstance(data, dict): data = data.get("words", data.get("transcripts", [{}])[0].get("words", []))
        res = asr_align(words, data, dur)
    else:
        # primary: acoustic forced alignment with Indonesian G2P (align_id.py); fallback: pause DP
        aj = os.path.join(out, "_align_id.json")
        r = run([sys.executable, "-I", os.path.join(os.path.dirname(os.path.abspath(__file__)), "align_id.py"), wav, scr, aj])
        if r.returncode == 0:
            print("pocketsphinx (id G2P):", r.stdout.strip())
            res = json.load(open(aj, encoding="utf-8")); os.remove(aj)
            json.dump(res, open(os.path.join(out, "words.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
            print(f"{len(res)} words, voice {dur:.2f}s, last word ends {res[-1]['end']}s -> {out}")
            print(f"frames at 30 fps: {int(round((dur + 1.0) * 30))} (VO + 1 s tail)")
            return
        print("forced alignment failed, falling back to pause DP:", r.stdout[-300:], r.stderr[-300:])
        regs = speech_regions(wav, dur)
        print(f"offline: {len(regs)} speech regions")
        res = offline_align(words, regs)
    json.dump(res, open(os.path.join(out, "words.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"{len(res)} words, voice {dur:.2f}s, last word ends {res[-1]['end']}s -> {out}")
    print(f"frames at 30 fps: {int(round((dur + 1.0) * 30))} (VO + 1 s tail)")

if __name__ == "__main__":
    main()
