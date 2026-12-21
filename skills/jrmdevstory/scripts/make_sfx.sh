#!/usr/bin/env bash
# Gumawa ng SFX gamit lang ang ffmpeg (walang download): whoosh, pop, ding, boom, heartbeat, riser
set -e
OUT="${1:-video/public/sfx}"; mkdir -p "$OUT"
F="ffmpeg -v error -y"
$F -f lavfi -i "anoisesrc=d=0.5:c=pink:a=0.6" -af "highpass=f=300,lowpass=f=4000,afade=t=in:d=0.2,afade=t=out:st=0.25:d=0.25,aecho=0.6:0.4:20:0.3" "$OUT/whoosh.mp3"
$F -f lavfi -i "sine=f=900:d=0.08" -af "afade=t=out:d=0.08,volume=0.8" "$OUT/pop.mp3"
$F -f lavfi -i "sine=f=1320:d=1.2" -f lavfi -i "sine=f=1980:d=1.2" -filter_complex "amix=2,afade=t=out:st=0.05:d=1.1,volume=0.6" "$OUT/ding.mp3"
$F -f lavfi -i "sine=f=55:d=1.2" -f lavfi -i "anoisesrc=d=1.2:c=brown:a=0.5" -filter_complex "amix=2,lowpass=f=200,afade=t=out:st=0.1:d=1.1,volume=2" "$OUT/boom.mp3"
$F -f lavfi -i "sine=f=60:d=0.15" -af "afade=t=out:d=0.15,apad=pad_dur=0.12,volume=2" /tmp/hb1.wav
$F -i /tmp/hb1.wav -i /tmp/hb1.wav -filter_complex "[0][1]concat=n=2:v=0:a=1,apad=pad_dur=0.5" "$OUT/heartbeat.mp3"
$F -f lavfi -i "anoisesrc=d=1.5:c=white:a=0.4" -af "highpass=f=800,afade=t=in:d=1.4,volume=0.8" "$OUT/riser.mp3"
echo "SFX OK: $OUT"

# ---------- ambient loops (12s, ginagawa lang ng ffmpeg) ----------
AMB="$(dirname "$OUT")/amb"; mkdir -p "$AMB"
D=12
$F -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.5" -f lavfi -i "anoisesrc=d=$D:c=white:a=0.15" -filter_complex "[0]lowpass=f=2500,highpass=f=300[a];[1]highpass=f=4000,lowpass=f=9000[b];[a][b]amix=2,volume=1.4" "$AMB/rain.mp3"
$F -f lavfi -i "sine=f=4200:d=$D" -f lavfi -i "anoisesrc=d=$D:c=brown:a=0.08" -filter_complex "[0]volume='0.25*gt(mod(t*9,1),0.55)*gt(mod(t,1.6),0.5)':eval=frame[c];[1]lowpass=f=400[n];[c][n]amix=2,volume=1.5" "$AMB/night.mp3"
$F -f lavfi -i "anoisesrc=d=$D:c=brown:a=0.6" -f lavfi -i "sine=f=440:d=$D" -filter_complex "[0]lowpass=f=700[r];[1]volume='0.25*between(t,4,4.35)+0.25*between(t,4.5,4.8)':eval=frame[h];[r][h]amix=2,volume=1.6" "$AMB/street.mp3"
$F -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.5" -filter_complex "[0]bandpass=f=600:width_type=o:w=1.5,volume='0.7+0.3*sin(t*3.1)*sin(t*1.7)':eval=frame,volume=1.3" "$AMB/classroom.mp3"
cp "$AMB/classroom.mp3" "$AMB/crowd.mp3"
$F -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.6" -f lavfi -i "anoisesrc=d=$D:c=brown:a=0.4" -filter_complex "[0]bandpass=f=900:width_type=o:w=2,volume='0.75+0.25*sin(t*4.3)':eval=frame[a];[1]lowpass=f=300[b];[a][b]amix=2,volume=1.5" "$AMB/market.mp3"
$F -f lavfi -i "anoisesrc=d=$D:c=brown:a=0.6" -af "lowpass=f=900,volume='0.6+0.4*sin(t*0.9)':eval=frame,volume=1.5" "$AMB/wind.mp3"
$F -f lavfi -i "sine=f=118:d=$D" -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.2" -filter_complex "[0]volume=0.15[h];[1]lowpass=f=1200,highpass=f=200[n];[h][n]amix=2,volume=1.2" "$AMB/fan.mp3"
echo "AMBIENT OK: $AMB"
