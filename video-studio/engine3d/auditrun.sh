#!/usr/bin/env bash
# usage: bash auditrun.sh [step=3] [totalFrames=1890] [workers=4]  (run from anywhere)
cd "$(dirname "$0")"; mkdir -p out
[ -z "$CHROMIUM_PATH" ] && [ -x /opt/pw-browsers/chromium ] && export CHROMIUM_PATH=/opt/pw-browsers/chromium
STEP=${1:-3}; NF=${2:-1890}; W=${3:-4}; per=$(( (NF + W - 1) / W ))
for i in $(seq 0 $((W-1))); do a=$((i*per)); b=$((a+per-1)); [ $b -ge $NF ] && b=$((NF-1)); node audit.mjs $a-$b $STEP $((8300+i)) > out/au$i.log 2>&1 & done; wait
echo "audit done: $(ls out/audit_*.json | wc -l) parts"
