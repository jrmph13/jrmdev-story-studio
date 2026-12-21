#!/usr/bin/env python3
"""Para sa sariling voice file ng user: hatiin ang haba ayon sa dami ng letra bawat shot.
Usage: python3 align.py voice.mp3 story.json public/timeline.json
Ang shot na walang text (card) ay may 1.5s at hindi kinukuha sa boses. (Para mas eksakto, gumamit ng Whisper word timestamps.)"""
import json, subprocess, sys
FPS = 30
CARD = 1.5
audio, story_p, out = sys.argv[1], sys.argv[2], sys.argv[3]
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audio]))
story = json.load(open(story_p, encoding='utf-8'))
shots_in = story['shots']
n_cards = sum(1 for s in shots_in if not s.get('text', '').strip())
speech = max(1.0, dur - 0)  # ang boses ay para sa mga may text lang
lens = [len(s.get('text', '')) + 8 if s.get('text', '').strip() else 0 for s in shots_in]
tot = sum(lens) or 1
t = 0.0; shots = []
for i, (s, L) in enumerate(zip(shots_in, lens)):
    if L == 0:
        d = CARD; words = []
    else:
        d = speech * L / tot
        ws = s['text'].split(); wt = sum(len(w) + 2 for w in ws) or 1; c = t; words = []
        for w in ws:
            wd = d * 0.92 * (len(w) + 2) / wt
            words.append({'w': w, 's': round(c * FPS), 'e': round((c + wd) * FPS)}); c += wd
    f0 = round(t * FPS); f1 = round((t + d) * FPS)
    shots.append({'i': i, 'from': f0, 'dur': max(1, f1 - f0), 'words': words}); t += d
json.dump({'fps': FPS, 'totalFrames': round(t * FPS) + 15, 'provider': 'user', 'shots': shots}, open(out, 'w'), ensure_ascii=False)
print('OK', out, f'(+{n_cards} card)')
