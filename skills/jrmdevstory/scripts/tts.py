#!/usr/bin/env python3
"""Gumawa ng voiceover + timeline mula sa story.json.
Usage: python3 tts.py story.json public/voice.mp3 [--provider elevenlabs|fish]
Keys: ELEVENLABS_API_KEY / FISH_API_KEY (env o .env)
Optional: ELEVENLABS_VOICE_ID, FISH_REFERENCE_ID
"""
import base64, json, os, subprocess, sys, tempfile, urllib.request

FPS = 30
GAP = 0.25  # segundo na pahinga sa pagitan ng shots


def load_env():
    for p in ('.env', '../.env'):
        if os.path.exists(p):
            for line in open(p, encoding='utf-8'):
                if '=' in line and not line.strip().startswith('#'):
                    k, v = line.strip().split('=', 1)
                    os.environ.setdefault(k.strip(), v.strip().strip('"\''))


def post(url, headers, body):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers=headers, method='POST')
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


# Default na ElevenLabs premade voices ayon sa uri (palitan sa cast[id].voice kung may gusto kang iba)
EL_DEFAULT = {'narratorF': 'EXAVITQu4vr4xnSDxMaL', 'narratorM': 'pNInz6obpgDQGcFmaJgB', 'woman': '21m00Tcm4TlvDq8ikWAM', 'man': 'TxGEqnHWrfWFTfGW9XjX',
              'oldWoman': 'MF3mGyEYCl7XYWbV9V6O', 'oldMan': 'VR6AewLTigWG4xSOukaG', 'girl': 'AZnzlk1XvdvUeBnXmlld', 'boy': 'yoZ06aMxZJJ28mfd3POQ', 'teen': 'ErXwobaYiN019PkySvjV'}

def guess_type(c):
    if not c: return None
    if c.get('voiceType'): return c['voiceType']
    female = c.get('hair') in ('bun', 'bob', 'braids', 'ponytail', 'pigtails', 'long') or c.get('outfit') in ('dress', 'schoolGirl', 'polkaRed')
    old = c.get('age') == 'old' or c.get('hair') == 'oldSide' or str(c.get('hairColor', '')).upper() in ('#BDBDBD', '#9A9A9A')
    kid = c.get('age') == 'kid'
    if old: return 'oldWoman' if female else 'oldMan'
    if kid: return 'girl' if female else 'boy'
    return 'woman' if female else 'man'

def pick_voice(story, shot, provider):
    """Narrator o boses ng character na nagsasalita (shot.speaker)."""
    sp = shot.get('speaker')
    c = story.get('cast', {}).get(sp) if sp and sp != 'narrator' else None
    if provider == 'elevenlabs':
        if c and c.get('voice'): return c['voice']
        if c: return EL_DEFAULT.get(guess_type(c), EL_DEFAULT['man'])
        return story.get('narratorVoice') or os.environ.get('ELEVENLABS_VOICE_ID') or EL_DEFAULT['narratorM' if story.get('voice') == 'male' else 'narratorF']
    else:
        if c and c.get('fishVoice'): return c['fishVoice']
        return story.get('narratorFishVoice') or os.environ.get('FISH_REFERENCE_ID')

def eleven(text, vid):
    raw = post(f'https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128',
               {'xi-api-key': os.environ['ELEVENLABS_API_KEY'], 'Content-Type': 'application/json'},
               {'text': text, 'model_id': 'eleven_multilingual_v2',
                'voice_settings': {'stability': 0.45, 'similarity_boost': 0.8, 'style': 0.35}})
    d = json.loads(raw)
    audio = base64.b64decode(d['audio_base64'])
    a = d.get('alignment') or {}
    words, cur, start = [], '', None
    for ch, s, e in zip(a.get('characters', []), a.get('character_start_times_seconds', []), a.get('character_end_times_seconds', [])):
        if ch.isspace():
            if cur: words.append((cur, start, e)); cur = ''
        else:
            if not cur: start = s
            cur += ch; last_e = e
    if cur: words.append((cur, start, last_e))
    return audio, words


def fish(text, ref):
    body = {'text': text, 'format': 'mp3', 'mp3_bitrate': 128}
    if ref: body['reference_id'] = ref
    audio = post('https://api.fish.audio/v1/tts',
                 {'Authorization': 'Bearer ' + os.environ['FISH_API_KEY'], 'Content-Type': 'application/json', 'model': 's1'},
                 body)
    return audio, None  # walang timestamps: tantiyahin


def duration(path):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]))


def estimate_words(text, dur):
    ws = text.split()
    total = sum(len(w) + 2 for w in ws) or 1
    t, out = 0.0, []
    for w in ws:
        d = dur * (len(w) + 2) / total
        out.append((w, t, t + d)); t += d
    return out


def main():
    load_env()
    story_path, out_mp3 = sys.argv[1], sys.argv[2]
    prov = None
    if '--provider' in sys.argv: prov = sys.argv[sys.argv.index('--provider') + 1]
    if not prov:
        prov = 'elevenlabs' if os.environ.get('ELEVENLABS_API_KEY') else 'fish' if os.environ.get('FISH_API_KEY') else None
    if not prov:
        sys.exit('NO_KEY: Kailangan ng ELEVENLABS_API_KEY o FISH_API_KEY sa env o .env')
    story = json.load(open(story_path, encoding='utf-8'))
    tmp = tempfile.mkdtemp()
    parts, timeline, t = [], [], 0.0
    for i, shot in enumerate(story['shots']):
        if not shot.get('text', '').strip():   # card na walang salita: tahimik na 1.5s
            n = 45; timeline.append({'i': i, 'from': round(t * FPS), 'dur': n, 'words': []}); t += n / FPS
            sil2 = os.path.join(tmp, f'{i:04d}.mp3'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', str(n / FPS - GAP), '-q:a', '9', sil2], check=True); parts.append(sil2); continue
        audio, words = (eleven if prov == 'elevenlabs' else fish)(shot['text'], pick_voice(story, shot, prov))
        p = os.path.join(tmp, f'{i:04d}.mp3'); open(p, 'wb').write(audio)
        d = duration(p)
        words = words or estimate_words(shot['text'], d)
        timeline.append({'i': i, 'from': round(t * FPS), 'dur': max(30, round((d + GAP) * FPS)),
                         'words': [{'w': w, 's': round((t + s) * FPS), 'e': round((t + e) * FPS)} for w, s, e in words]})
        parts.append(p); t += d + GAP
        print(f'[{i+1}/{len(story["shots"])}] {d:.1f}s', flush=True)
    # concat na may silence gap
    sil = os.path.join(tmp, 'sil.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', str(GAP), '-q:a', '9', sil], check=True)
    lst = os.path.join(tmp, 'list.txt')
    with open(lst, 'w') as f:
        for p in parts: f.write(f"file '{p}'\nfile '{sil}'\n")
    os.makedirs(os.path.dirname(out_mp3) or '.', exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-ar', '44100', '-ac', '1', '-b:a', '160k', out_mp3], check=True)
    tl_path = os.path.join(os.path.dirname(out_mp3) or '.', 'timeline.json')
    json.dump({'fps': FPS, 'totalFrames': round(t * FPS) + 15, 'provider': prov, 'shots': timeline}, open(tl_path, 'w'), ensure_ascii=False)
    print('OK', out_mp3, tl_path)


if __name__ == '__main__':
    main()
