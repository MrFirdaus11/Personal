#!/usr/bin/env bash
# usage: preview.sh <outDir> <step> [a] [b] [dpr]  -> renders every <step> frame in 4 workers (run from anywhere)
cd "$(dirname "$0")/../engine3d"; export CHROMIUM_PATH=${CHROMIUM_PATH:-/opt/pw-browsers/chromium}; export PAGE=${PAGE:-horror.html}
OUT=$1; ST=$2; A=${3:-0}; B=${4:-2015}; DPR=${5:-0.5}; mkdir -p "$OUT"; rm -f "$OUT"/f*.png
N=$(( (B - A) / ST + 1 )); per=$(( (N + 3) / 4 ))
for i in 0 1 2 3; do a=$(( A + i*per*ST )); b=$(( a + (per-1)*ST )); [ $b -gt $B ] && b=$B; [ $a -gt $B ] && continue; node hrshot.mjs "$OUT" $DPR $a-$b:$ST $((8500+i)) > "$OUT/w$i.log" 2>&1 & done; wait
grep -h "pageerror\|\[err\]" "$OUT"/w*.log | sort | uniq -c | head -5; echo "frames: $(ls "$OUT"/f*.png | wc -l)"
