# Synthesises the music bed + ambience + SFX for Pak Rudi Mancing -> ../../../public/02_pak_rudi/bed.wav (44.1 kHz stereo).
# Event times come from timeline.ts words, so rebuild after re-timing:  python3 make_audio.py
import re, json, numpy as np, wave
SR = 44100; END = float(re.search(r'END_REAL = ([0-9.]+)', open('timeline.ts').read()).group(1)); N = int(SR * END)
tl = open('timeline.ts').read()
WORDS = json.loads(re.search(r'WORDS: \[string, number, number\]\[\] = (\[.*?\]);\n', tl, re.S).group(1))
SHOT = json.loads(re.search(r'SHOT_REAL: Record<string, number> = (\{.*?\});', tl).group(1))
names = list(SHOT); norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
def T(shot, word, n=1):
    a = SHOT[shot]; b = SHOT[names[names.index(shot) + 1]] if names.index(shot) + 1 < len(names) else 1e9
    hits = [w[1] for w in WORDS if a - 1e-6 <= w[1] < b and norm(w[0]) == word]; return hits[n - 1]
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)
def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); 
    if i >= N or i < 0: return
    sig = sig[:N - i]; L[i:i + len(sig)] += sig * gain * (1 - max(pan, 0)); R[i:i + len(sig)] += sig * gain * (1 + min(pan, 0))
def env(n, a=0.005, d=0.5):
    t = np.arange(n) / SR; e = np.exp(-t / d); k = int(a * SR); e[:k] *= np.linspace(0, 1, k); return e
def pluck(f, dur=1.2, bright=1.0):          # soft kalimba/ukulele-like pluck from decaying harmonics
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for h, a in enumerate([1, .5, .28, .14, .08, .04], 1): s += a * np.sin(2 * np.pi * f * h * t) * np.exp(-t * (3.0 + h * 2.2 / bright))
    return s * env(n, 0.003, dur)
def bell(f, dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR; s = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * d) for m, a, d in [(1, 1, 2.2), (2.76, .5, 3.5), (5.4, .25, 5), (8.9, .1, 7)])
    return s * env(n, 0.002, dur)
def pad(freqs, dur, a=1.2, r=1.5):
    n = int(dur * SR); t = np.arange(n) / SR; s = sum(np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.004 * t) + 0.25 * np.sin(2 * np.pi * f * 2 * t) for f in freqs) / len(freqs)
    e = np.minimum(1, t / a) * np.minimum(1, (dur - t) / r); return s * np.clip(e, 0, 1)
def noise(n): return rng.standard_normal(n)
def lp(x, fc):   # one-pole lowpass
    from scipy.signal import lfilter; a = np.exp(-2 * np.pi * fc / SR); return lfilter([1 - a], [1, -a], x)
def bp(x, lo, hi):
    from scipy.signal import butter, lfilter; b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
# ---------------- music: 84 bpm, one chord per bar ----------------
BPM = 84; beat = 60 / BPM; bar = 4 * beat
chords = {'C': [48, 55, 60, 64, 67], 'Am': [45, 52, 57, 60, 64], 'F': [41, 53, 57, 60, 65], 'G': [43, 50, 55, 59, 62], 'Dm': [50, 53, 57, 62, 65], 'Em': [52, 55, 59, 64, 67], 'E7': [52, 56, 59, 62, 64]}
sec = [('hook', 0), ('ejek', SHOT['ejek']), ('makin', SHOT['makin']), ('balik', SHOT['balik']), ('hasil', SHOT['hasil']), ('tutup', SHOT['tutup']), ('end', END)]
def section(t):
    for i in range(len(sec) - 1):
        if sec[i][1] <= t < sec[i + 1][1]: return sec[i][0]
    return 'tutup'
prog = {'hook': ['C', 'Am', 'F', 'G'], 'ejek': ['C', 'G', 'Am', 'F'], 'makin': ['C', 'G', 'Am', 'F'], 'balik': ['Am', 'Dm', 'E7', 'Am'], 'hasil': ['C', 'G', 'Am', 'F'], 'tutup': ['F', 'G', 'C', 'C']}
k = 0; t = 0.0
while t < END - 0.5:
    s = section(t); ch = chords[prog[s][k % 4]]; k += 1
    vol = {'hook': .55, 'ejek': .8, 'makin': .85, 'balik': .6, 'hasil': 1.0, 'tutup': .8}[s]
    add(pluck(midi(ch[0]), bar * 0.95, .6), t, .55 * vol, -.1)                       # bass on beat 1
    steps = 8 if s in ('ejek', 'makin', 'hasil', 'tutup') else 4
    for j in range(steps):
        note = ch[1 + (j * 2 + (j // 4)) % 4] + (12 if s == 'hasil' and j % 2 else 0)
        if s == 'balik' and j % 2: continue
        add(pluck(midi(note + 12), 1.0, 1.1), t + j * (bar / steps), .32 * vol, .15 if j % 2 else -.15)
    if s in ('ejek', 'makin'):   # off-beat "mocking" pizzicato
        for j in (1, 3, 5, 7): add(pluck(midi(ch[3] + 24), .25, 2), t + j * bar / 8 + 0.02, .12 * vol, .3)
    if s == 'balik': add(pad([midi(n) for n in ch[1:4]], bar * 1.05, 1.2, .6), t, .16 + 0.04 * min(k, 4))      # tension pad
    if s == 'hasil': add(pad([midi(n) for n in ch[1:4]], bar * 1.05, .4, .6), t, .14); add(bell(midi(ch[4] + 24), 1.2), t + beat, .12)
    t += bar
# final cadence: one warm chord + comedic plink
tend = END - 2.6
for n in chords['C'][1:]: add(pluck(midi(n + 12), 2.2, .8), tend, .22)
add(bell(midi(96), 1.8), END - 1.5, .14)
# ---------------- ambience ----------------
amb = lp(noise(N), 500) * 0.55; amb *= (0.6 + 0.4 * np.sin(np.arange(N) / SR * 2 * np.pi * 0.12)); L += amb * .05; R += amb[::-1] * .05
for tt in list(np.arange(1.0, 11.0, 2.6)) + list(np.arange(65.0, 74.0, 3.1)):      # birds
    for q in range(rng.integers(2, 4)):
        n = int(.09 * SR); u = np.arange(n) / SR; f = 3200 + 700 * np.sin(2 * np.pi * 14 * u) + rng.uniform(-300, 300)
        add(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .005, .04), tt + q * .14, .035, rng.uniform(-.6, .6))
# ---------------- sfx on words ----------------
def whoosh(t0, dur=.45, g=.28):
    n = int(dur * SR); x = bp(noise(n), 300, 2800); e = np.sin(np.pi * np.arange(n) / n) ** 2; add(x * e, t0, g)
def splash(t0, g=.3, dur=.5):
    n = int(dur * SR); u = np.arange(n) / SR; x = lp(noise(n), 2500) * np.exp(-u * 8) + np.sin(2 * np.pi * np.cumsum(700 * np.exp(-u * 9) + 140) / SR) * np.exp(-u * 12) * .6; add(x, t0, g)
def clink(t0, g=.3):
    n = int(.9 * SR); u = np.arange(n) / SR; x = sum(a * np.sin(2 * np.pi * f * u) * np.exp(-u * d) for f, a, d in [(2100, 1, 5), (3350, .6, 7), (4700, .4, 9), (6100, .2, 12)]); add(x, t0, g)
def creak(t0, dur=1.0, g=.22):
    n = int(dur * SR); u = np.arange(n) / SR; f = 170 + 140 * (u / dur) + 12 * np.sin(2 * np.pi * 9 * u); ph = np.cumsum(f) / SR; x = (2 * (ph % 1) - 1) * .6; x = bp(x, 250, 1800) * np.sin(np.pi * u / dur); add(x, t0, g)
def zing(t0, dur=.35, g=.18):
    n = int(dur * SR); u = np.arange(n) / SR; f = 500 + 1100 * (u / dur) ** 2; add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u / dur), t0, g)
def crickets(t0, g=.12):
    for q in range(6):
        n = int(.05 * SR); u = np.arange(n) / SR; add(np.sin(2 * np.pi * 4300 * u) * np.sin(np.pi * u / .05), t0 + q * .09, g, -.3)
        add(np.sin(2 * np.pi * 4300 * u) * np.sin(np.pi * u / .05), t0 + .7 + q * .09, g, .3)
whoosh(T('ejek', 'ikannya') - .12); whoosh(T('balik', 'balai') - .1); whoosh(T('balik', 'besok') - .12); whoosh(T('hasil', 'pintu') - .1)
splash(T('makin', 'air') + .05, .25); zing(T('hasil', 'tarikan') + .05)
add(np.zeros(1), 0); clink(T('hasil', 'terangkat') + .05, .32); splash(T('hasil', 'terangkat') + .02, .25)
creak(T('hasil', 'terbuka') - .1); crickets(T('hasil', 'terdiam') + .55)
add(bell(midi(88), 1.5), T('tutup', 'tersenyum') + .1, .10)
# ---------------- out ----------------
pk = max(np.abs(L).max(), np.abs(R).max()); sc = 0.35 / pk
st = (np.stack([L, R], 1) * sc * 32767).astype(np.int16)
with wave.open('../../../public/02_pak_rudi/bed_raw.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
print('bed_raw.wav', round(N / SR, 1), 's; events: splash', round(T('makin', 'air'), 2), 'angkat', round(T('hasil', 'terangkat'), 2), 'terbuka', round(T('hasil', 'terbuka'), 2))
