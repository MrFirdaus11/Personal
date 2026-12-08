Generic voiceover/SFX/asset tools (style-independent):
- trim.py <in.mp3> <outdir>: shorten only short silent pauses (<0.20s untouched); writes trimmed wav/mp3 + cuts.json
- align.py <wav> <script.txt> <out.json>: forced alignment of the script to audio (offline pocketsphinx; needs `pip install pocketsphinx`). Spell numbers/symbols in script_spoken.txt; per-token overrides in spoken.json
- make_sfx.py <outdir>: synth SFX library (no downloads)
- prep_assets.py: photo resize, circle-crop logo without cropping glyphs, square crop
- prep_user_vo.py <recording> <script.txt> <outdir> [asr_words.json]: user's OWN recording (any language) → voice.wav (-15 LUFS) + script.txt + words.json. Offline DP aligner (speech regions ↔ punctuation, syllable weights), tested on the heist VO: 0.07 s mean / 0.28 s max error. Optional ASR word list (ElevenLabs Scribe) for exact timing.
