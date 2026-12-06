# Build timeline.ts from the real voice's SRT (phrase timings) + script.txt (the words shown as captions).
import re, json, difflib, sys
END = float(sys.argv[1]) if len(sys.argv) > 1 else 75.0
def ts(s): h, m, r = s.split(':'); sec, ms = r.split(','); return int(h)*3600+int(m)*60+int(sec)+int(ms)/1000
cues = []
for blk in open('voice.srt', encoding='utf-8').read().strip().split('\n\n'):
    l = blk.split('\n'); a, b = l[1].split(' --> '); txt = ' '.join(l[2:]); txt = re.sub(r'\(Disalin oleh TurboScribe[^)]*\)', '', txt).strip(); cues.append((ts(a), ts(b), txt))
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower()).replace('rudy', 'rudi')
stoks = []   # (token, start, end) from the SRT, words spread inside a cue by character length
for a, b, txt in cues:
    ws = []
    for w in txt.split():
        if norm(w) == 'busari': ws += ['Bu', 'Sari']
        else: ws.append(w)
    tot = sum(len(norm(w)) + 1 for w in ws); t = a
    for w in ws:
        d = (b - a) * (len(norm(w)) + 1) / tot; stoks.append((norm(w), t, t + d * 0.9)); t += d
shots = [l.strip() for l in open('script.txt', encoding='utf-8') if l.strip()]
names = ['hook', 'ejek', 'makin', 'balik', 'hasil', 'tutup']
words, first_idx = [], {}
for n, txt in zip(names, shots):
    first_idx[n] = len(words)
    for w in txt.split(): words.append(w)
sm = difflib.SequenceMatcher(None, [norm(w) for w in words], [s[0] for s in stoks], autojunk=False)
tm = [None] * len(words)
for blk in sm.get_matching_blocks():
    for k in range(blk.size): tm[blk.a + k] = stoks[blk.b + k][1:]
# fill gaps by interpolation
for i in range(len(words)):
    if tm[i] is None:
        j = i
        while j < len(words) and tm[j] is None: j += 1
        lo = next((tm[k][1] for k in range(i - 1, -1, -1) if tm[k]), 0.2); hi = tm[j][0] if j < len(words) else END - 0.5
        n = j - i
        for k in range(n): a = lo + (hi - lo) * k / n; tm[i + k] = (a, a + (hi - lo) / n * 0.9)
out = [[w, round(tm[i][0], 2), round(tm[i][1], 2)] for i, w in enumerate(words)]
for i in range(1, len(out)):   # strictly increasing starts
    if out[i][1] <= out[i - 1][1]: out[i][1] = round(out[i - 1][1] + 0.02, 2); out[i][2] = max(out[i][2], out[i][1] + 0.05)
shot_real = {n: (0.0 if n == 'hook' else round(out[first_idx[n]][1], 2)) for n in names}
caps = []; i = 0
while i < len(out):
    n = len(re.sub(r'[^A-Za-z]', '', out[i][0]))
    if n <= 3 and i + 1 < len(out) and out[i][0][-1] not in '.,!?' and i + 1 not in first_idx.values(): caps.append([i, i + 1]); i += 2
    else: caps.append([i, i]); i += 1
SS = {k: int(round(v * 30)) for k, v in shot_real.items()}
open('timeline.ts', 'w').write(f"""// Pak Rudi Mancing - v3 timeline from the REAL voice (voice.srt phrase timings; words spread inside each phrase by length).
//   Rebuild: python3 build_timeline.py [end_seconds]
export const FPS = 30;
export const OLD_TOTAL = {int(END * 30)};
export const WORDS: [string, number, number][] = {json.dumps(out, ensure_ascii=False)};
export const CAPS: [number, number][] = {json.dumps(caps)};
export const SHOT_START: Record<string, number> = {json.dumps(SS)};
export const SHOT_REAL: Record<string, number> = {json.dumps(shot_real)};
export const WORDS_REAL = WORDS;
export const END_REAL = {END};
export const VOICE_END = {END};
export const WARP: [number, number][] = [[0, 0], [{END}, {END}]];
export const warp = (t: number) => t;
""")
unm = sum(1 for blk in [0] for _ in [])
print('words', len(out), 'shots', shot_real, 'END', END)
for w in ['tepi', 'kail', 'umpan']: print(w, [x for x in out[:first_idx['ejek']] if norm(x[0]) == w][:1])
