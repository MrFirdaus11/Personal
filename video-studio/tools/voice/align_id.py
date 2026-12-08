#!/usr/bin/env python3
"""Indonesian forced alignment with pocketsphinx (offline).
usage: align_id.py <voice.wav> <script.txt> <out.json>
Each script word (split on whitespace, so captions keep punctuation exactly) gets an ARPAbet
pronunciation from rule-based Indonesian G2P (spelling is phonemic), then the en-us acoustic
model aligns the known word sequence to the audio. Output: [{word,start,end}] seconds."""
import sys, os, re, json, wave, subprocess, tempfile
from pocketsphinx import Decoder, get_model_path

V = {"a": "AA", "i": "IY", "u": "UW", "e": "AH", "o": "AO", "é": "EH"}
DIPH = {"ai": "AY", "au": "AW", "oi": "OY"}
DI = {"ng": ["NG"], "ny": ["N", "Y"], "sy": ["SH"], "kh": ["HH"]}
C = {"b": "B", "c": "CH", "d": "D", "f": "F", "g": "G", "h": "HH", "j": "JH", "k": "K", "l": "L",
     "m": "M", "n": "N", "p": "P", "q": "K", "r": "R", "s": "S", "t": "T", "v": "V", "w": "W",
     "y": "Y", "z": "Z"}

def g2p(w):
    w = re.sub(r"[^a-zé]", "", w.lower())
    out, i = [], 0
    while i < len(w):
        two = w[i:i + 2]
        if two in DIPH and i + 2 == len(w): out.append(DIPH[two]); i += 2; continue  # final diphthong only
        if two in DI: out += DI[two]; i += 2; continue
        ch = w[i]
        if ch == "x": out += ["K", "S"]
        elif ch in V: out.append(V[ch])
        elif ch in C:
            if ch == "h" and out and out[-1] in V.values() and i + 1 < len(w) and w[i + 1] in V:
                out.append("HH")
            else: out.append(C[ch])
        i += 1
    return out or ["AH"]

def main():
    wav, scr, out = sys.argv[1:4]
    disp = open(scr, encoding="utf-8").read().split()
    keys = [f"w{i}" for i in range(len(disp))]           # unique dictionary entries per position
    tmpd = tempfile.mkdtemp()
    dic = os.path.join(tmpd, "id.dict")
    with open(dic, "w") as f:
        for k, w in zip(keys, disp): f.write(f"{k} {' '.join(g2p(w))}\n")
    mp = get_model_path()
    d = Decoder(hmm=os.path.join(mp, "en-us/en-us"), dict=dic, samprate=16000, loglevel="FATAL")
    t16 = os.path.join(tmpd, "a16.wav")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", wav, "-ar", "16000", "-ac", "1", t16], check=True)
    raw = wave.open(t16).readframes(10 ** 9)
    d.set_align_text(" ".join(keys))
    d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
    segs = [(s.word, s.start_frame, s.end_frame) for s in d.seg() if s.word.startswith("w")]
    if len(segs) != len(keys):
        print("MISMATCH", len(segs), len(keys)); sys.exit(2)
    res = [{"word": disp[int(w[1:])], "start": round(a / 100, 3), "end": round((b + 1) / 100, 3)} for w, a, b in segs]
    json.dump(res, open(out, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"{len(res)} words aligned, last end {res[-1]['end']}s")

if __name__ == "__main__":
    main()
