# 干瞪眼 3D 的另外三首原创咖啡厅背景音乐，全部用代码合成，不含任何采样或第三方素材。
# 用法：python3 tools/cafe_more.py bossa|rain|swing out.wav  再用 ffmpeg -i out.wav -b:a 128k music-xxx.mp3 转成 mp3（需要 numpy）
#   bossa  波萨诺瓦：尼龙吉他 + 长笛，直八分节奏，D 大调，128 BPM
#   rain   雨天慢曲：颤音电钢琴 + 钢琴旋律 + 黑胶底噪，降 E 大调，70 BPM
#   swing  轻快摇摆：钢琴三重奏（钢琴、低音提琴、叮叮镲），降 B 大调，120 BPM
import numpy as np, sys, wave
SR = 44100
style = sys.argv[1]
rng = np.random.default_rng({'bossa': 21, 'rain': 33, 'swing': 45}[style])

def hz(m): return 440 * 2 ** ((m - 69) / 12)

# chord name -> (intervals for comping voicing, chord tones, scale tones for melody)
Q = {
 'maj7': ([4, 7, 11, 14], [0, 4, 7, 11], [0, 2, 4, 7, 9, 11]),
 'maj9': ([4, 11, 14, 19], [0, 4, 7, 11], [0, 2, 4, 7, 9, 11]),
 '6':    ([4, 7, 9, 14], [0, 4, 7, 9], [0, 2, 4, 7, 9]),
 'm7':   ([3, 7, 10, 14], [0, 3, 7, 10], [0, 2, 3, 5, 7, 10]),
 'm9':   ([3, 10, 14, 17], [0, 3, 7, 10], [0, 2, 3, 5, 7, 10]),
 'm6':   ([3, 7, 9, 14], [0, 3, 7, 9], [0, 2, 3, 5, 7, 9]),
 '7':    ([4, 10, 14, 21], [0, 4, 7, 10], [0, 2, 4, 7, 9, 10]),
 '9':    ([4, 10, 14, 19], [0, 4, 7, 10], [0, 2, 4, 7, 9, 10]),
 '7b9':  ([4, 10, 13, 19], [0, 4, 7, 10], [0, 1, 4, 7, 8, 10]),
 '7sus': ([5, 10, 14, 17], [0, 5, 7, 10], [0, 2, 5, 7, 9, 10]),
 'm7b5': ([3, 6, 10, 14], [0, 3, 6, 10], [0, 3, 5, 6, 8, 10]),
}
NOTE = {'C': 48, 'Db': 49, 'D': 50, 'Eb': 51, 'E': 52, 'F': 53, 'Gb': 54, 'G': 55, 'Ab': 56, 'A': 57, 'Bb': 58, 'B': 59}
def ch(s):
    for n in sorted(NOTE, key=len, reverse=True):
        if s.startswith(n): return NOTE[n], Q[s[len(n):]]
    raise ValueError(s)

SONGS = {
 'bossa': dict(bpm=128, swing=False, prog=
    'Dmaj9 Dmaj9 Em9 A7sus Dmaj9 Bm7 Em9 A9 '
    'Gmaj7 Gm6 F#m7 B7b9 Em9 A7 Dmaj9 A7sus '
    'Dmaj9 Dmaj9 Em9 A7sus Dmaj9 Bm7 Em9 A9 '
    'Gmaj7 Gm6 F#m7 B7b9 Em9 A7 D6 A7sus'),
 'rain': dict(bpm=70, swing=True, prog=
    'Ebmaj9 Cm9 Fm9 Bb7sus Ebmaj9 Abmaj7 Gm7 C7b9 '
    'Fm9 Bb9 Gm7 Cm9 Abmaj7 Abm6 Ebmaj9 Bb7sus '
    'Ebmaj9 Cm9 Fm9 Bb7sus Ebmaj9 Abmaj7 Gm7 C7b9 '
    'Fm9 Bb9 Gm7 Cm9 Abmaj7 Abm6 Ebmaj9 Bb7sus'),
 'swing': dict(bpm=120, swing=True, prog=
    'Bbmaj7 G7b9 Cm7 F7 Dm7 G7 Cm7 F7 '
    'Bbmaj7 Bb7 Ebmaj7 Ebm6 Dm7 G7b9 Cm7 F7 '
    'Bbmaj7 G7b9 Cm7 F7 Fm7 Bb7 Ebmaj7 Ab7 '
    'Dm7 G7b9 Cm7 F7 Bb6 G7b9 Cm7 F7sus'),
}
# 'F#' is not in NOTE above; add sharps used by the bossa chart
NOTE['F#'] = 54
S = SONGS[style]; prog = S['prog'].split(); N = len(prog)
BEAT = 60 / S['bpm']; BAR = 4 * BEAT; total = N * BAR; TAIL = 3.5
L = int((total + TAIL) * SR); out = np.zeros((2, L))

def pos_t(e):  # position in eighth notes -> seconds
    q, r = divmod(e, 2)
    return q * BEAT + ((BEAT * 2 / 3 if S['swing'] else BEAT / 2) if r else 0)

def add(sig, t, pan=0.0, gain=1.0):
    i = int(t * SR); n = min(len(sig), L - i)
    if n <= 0 or i < 0: return
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    out[0, i:i + n] += sig[:n] * gain * l; out[1, i:i + n] += sig[:n] * gain * r

def lp(x, fc):  # one-pole low-pass via FFT-free recursion in blocks (scipy-free)
    a = 1 - np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += a * (x[i] - s); y[i] = s
    return y

def tt(dur): return np.arange(int(dur * SR)) / SR

# ---------------- instruments ----------------
def ks_guitar(m, dur, vel, bright=0.5):
    """Karplus-Strong nylon string, vectorised block by block."""
    f = hz(m); P = max(2, int(round(SR / f - 0.5))); n = int((dur + 0.6) * SR)
    y = np.zeros(n + P + 1)
    burst = rng.standard_normal(P); burst = burst - burst.mean()
    burst = lp(burst, 1500 + 4000 * bright)
    y[:P] = burst
    decay = 0.996 - 0.0000 * f
    i = P
    while i < n + P:
        k = min(P, n + P - i)
        y[i:i + k] = decay * 0.5 * (y[i - P:i - P + k] + y[i - P - 1:i - P - 1 + k] if i - P - 1 >= 0 else y[i - P:i - P + k] * 2)
        i += k
    s = y[:n]; t = np.arange(n) / SR
    s *= np.clip(1 - (t - dur) / 0.15, 0, 1)
    body = lp(s, 2500)
    return (0.7 * body + 0.3 * s) * vel

def flute(m, dur, vel):
    t = tt(dur + 0.25); f = hz(m)
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.0 * t) * np.clip((t - 0.25) / 0.3, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    env = np.clip(t / 0.06, 0, 1) * np.clip(1 - (t - dur) / 0.2, 0, 1) * (0.9 + 0.1 * np.exp(-t * 3))
    tone = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph)
    br = rng.standard_normal(len(t)); br = lp(br - lp(br, 800), 3500) * 0.25
    return (tone + br) * env * vel

def ep(m, dur, vel, trem=0.0):
    t = tt(dur + 1.4); f = hz(m)
    idx = (1.6 * np.exp(-t * 5) + 0.35) * (0.6 + vel * 2.5)
    env = np.exp(-t * (1.0 + f / 900)) * (1 - np.exp(-t * 400)) * np.clip(1 - (t - dur) / 0.3, 0, 1)
    s = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t)) + 0.15 * np.sin(4 * np.pi * f * t) * np.exp(-t * 8)
    if trem: s *= 1 - trem * (0.5 + 0.5 * np.sin(2 * np.pi * 4.6 * t))
    return s * env * vel

def piano(m, dur, vel):
    t = tt(dur + 1.6); f = hz(m); s = np.zeros_like(t)
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)
        if fk > 12000: break
        s += (0.6 ** (k - 1)) * (0.6 + 0.4 * vel) ** (k - 1) * np.sin(2 * np.pi * fk * t + rng.random()) * np.exp(-t * (0.8 + 0.5 * k + f / 1500))
    env = (1 - np.exp(-t * 900)) * np.clip(1 - (t - dur) / 0.35, 0, 1)
    ham = np.exp(-t * 80) * rng.standard_normal(len(t)) * 0.02
    return (s * env + ham) * vel

def vib(m, dur, vel):
    t = tt(dur + 1.6); f = hz(m)
    env = np.exp(-t * 1.6) * (1 - np.exp(-t * 600)) * (1 + 0.25 * np.sin(2 * np.pi * 5.2 * t))
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(8 * np.pi * f * t) * np.exp(-t * 7)) * env * vel

def bass(m, dur, vel):
    t = tt(dur + 0.3); f = hz(m)
    env = np.exp(-t * 2.2) * (1 - np.exp(-t * 300)) * np.clip(1 - (t - dur * 0.92) / 0.12, 0, 1)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 5) + 0.12 * np.sin(6 * np.pi * f * t) * np.exp(-t * 9)
    return (s + np.sin(2 * np.pi * f * t) * np.exp(-t * 40) * 0.6) * env * vel

NOISE = rng.standard_normal(SR * 2)
def nz(dur, off=0): n = int(dur * SR); return NOISE[off:off + n].copy()
def brush(dur, vel):
    x = nz(dur); x = lp(x - lp(x, 400), 6000); t = np.arange(len(x)) / SR
    return x * (1 - np.exp(-t * 60)) * np.exp(-t * 9) * vel
def hat(vel):
    x = nz(0.12, 5000); x = x - lp(x, 6000); t = np.arange(len(x)) / SR
    return x * np.exp(-t * 45) * vel
def shaker(vel):
    x = nz(0.09, 9000); x = x - lp(x, 5000); t = np.arange(len(x)) / SR
    return x * np.clip(t / 0.015, 0, 1) * np.exp(-t * 50) * vel
def rim(vel):
    t = tt(0.06); x = np.sin(2 * np.pi * 1700 * t) * np.exp(-t * 90) + 0.5 * NOISE[:len(t)] * np.exp(-t * 200)
    return x * vel
def ride(vel):
    t = tt(1.4); s = np.zeros_like(t)
    for fr, a in ((3150, 1), (4320, .7), (5230, .5), (6890, .4), (8170, .3)):
        s += a * np.sin(2 * np.pi * fr * t + rng.random() * 6)
    x = nz(1.4, 20000); x = x - lp(x, 7000)
    return (s * 0.25 + x * 0.5) * np.exp(-t * 3.2) * (1 - np.exp(-t * 800)) * vel
def kick(vel):
    t = tt(0.35); f = 55 + 60 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * vel

# ---------------- melody: phrases built from a repeated rhythmic motif ----------------
def melody(bar_from, bar_to, inst, lo, hi, gain, pan, dens=0.55, long_end=True):
    prev = (lo + hi) // 2
    motifs = []
    for _ in range(2):
        k = int(rng.integers(2, 5)); motifs.append(sorted(rng.choice(range(8), k, replace=False).tolist()))
    for b in range(bar_from, bar_to):
        if (b - bar_from) % 4 == 3:  # breathe: one long note at the end of each 4-bar phrase
            poss = [0] if long_end else []
        else:
            poss = motifs[((b - bar_from) // 2) % 2] if rng.random() < 0.8 else sorted(rng.choice(range(8), 3, replace=False).tolist())
        if rng.random() > dens + 0.3: continue
        root, (_, tones, scale) = ch(prog[b % N])
        for j, p in enumerate(poss):
            strong = p in (0, 4)
            pool = tones if strong else scale
            cands = [root + iv + 12 * o for iv in pool for o in range(-1, 4) if lo <= root + iv + 12 * o <= hi]
            step = rng.choice([-3, -2, -1, 1, 2, 3, 0], p=[.1, .2, .2, .2, .15, .1, .05])
            target = prev + step
            m = min(cands, key=lambda c: abs(c - target))
            prev = m
            nxt = poss[j + 1] if j + 1 < len(poss) else (8 if (b - bar_from) % 4 != 3 else 14)
            d = (nxt - p) * BEAT / 2 * 0.95
            add(inst(m, d, gain * (1.0 if strong else 0.8) * (0.9 + 0.2 * rng.random())), b * BAR + pos_t(p) + rng.random() * 0.01, pan=pan)

def voicing(root, iv, lo=52, hi=76):
    ms = []
    for x in iv:
        m = root + x
        while m > hi: m -= 12
        while m < lo: m += 12
        ms.append(m)
    return sorted(ms)

# ---------------- arrangements ----------------
if style == 'bossa':
    # guitar: bossa comping pattern on 16ths (thumb on beats 1 and 3, chord stabs syncopated)
    stabs = [0, 3, 6, 10, 12]  # in 16ths across the bar
    for b, name in enumerate(prog):
        root, (iv, tones, sc) = ch(name); t0 = b * BAR; nxt_root = ch(prog[(b + 1) % N])[0]
        six = BEAT / 4
        r = root - 12 if root - 12 >= 40 else root
        add(ks_guitar(r, BEAT * 1.4, 0.38, 0.3), t0, pan=-0.1)
        add(ks_guitar(r + 7 if r + 7 < 52 else r - 5, BEAT * 1.4, 0.34, 0.3), t0 + 2 * BEAT, pan=-0.1)
        pat = stabs if b % 2 == 0 else [0, 3, 6, 9, 12, 14]
        for p in pat:
            for k, m in enumerate(voicing(root, iv, 55, 74)):
                add(ks_guitar(m, six * 2.2, 0.16, 0.55), t0 + p * six + k * 0.006, pan=-0.35 + 0.08 * k)
        # bass: root - fifth bossa pattern (dotted quarter + eighth)
        bb = root - 24 if root - 24 >= 28 else root - 12
        for p, m in ((0, bb), (3, bb + 7), (4, bb + 7), (7, (nxt_root - 24 if nxt_root - 24 >= 28 else nxt_root - 12))):
            add(bass(m, BEAT * (1.4 if p in (0, 4) else 0.45), 0.36), t0 + p * BEAT / 2, pan=0.05)
        # percussion: shaker 16ths with accents, rim on the clave-like spots, soft kick
        for s16 in range(16):
            add(shaker(0.07 if s16 % 4 == 2 else 0.04), t0 + s16 * six + rng.random() * 0.004, pan=0.4)
        for p in ((0, 3, 6, 10, 13) if b % 2 == 0 else (2, 6, 10, 13)):
            add(rim(0.05), t0 + p * six, pan=-0.2)
        add(kick(0.09), t0); add(kick(0.07), t0 + 2 * BEAT + BEAT / 2)
    melody(2, N, flute, 69, 86, 0.16, 0.25, dens=0.6)
    VERB, SHELF = 0.28, 7
elif style == 'rain':
    for b, name in enumerate(prog):
        root, (iv, tones, sc) = ch(name); t0 = b * BAR; nxt_root = ch(prog[(b + 1) % N])[0]
        vo = voicing(root, iv, 53, 74)
        # electric piano: long chord on 1, soft re-strike on the and of 3
        for k, m in enumerate(vo):
            add(ep(m, BEAT * 2.6, 0.15, trem=0.35), t0 + k * 0.012, pan=-0.3 + 0.15 * k)
            if b % 2: add(ep(m, BEAT * 1.4, 0.10, trem=0.35), t0 + pos_t(5) + k * 0.01, pan=-0.3 + 0.15 * k)
        # bass: half notes, root then fifth / approach
        bb = root - 24 if root - 24 >= 28 else root - 12
        add(bass(bb, BEAT * 1.9, 0.34), t0)
        add(bass(bb + 7 if b % 2 == 0 else (nxt_root - 24 if nxt_root - 24 >= 28 else nxt_root - 12) - 1, BEAT * 1.9, 0.3), t0 + 2 * BEAT)
        # brushes: slow sweeps, very soft
        for q in range(4):
            add(brush(BEAT * 0.95, 0.06 if q % 2 == 0 else 0.08), t0 + q * BEAT, pan=0.2)
        add(kick(0.06), t0)
    melody(2, N, piano, 67, 84, 0.2, 0.2, dens=0.5)
    # vinyl crackle and hiss
    hiss = lp(rng.standard_normal(L), 5000) * 0.004
    out += hiss
    for t in rng.uniform(0, total, int(total * 6)):
        i = int(t * SR); k = int(rng.integers(20, 90))
        if i + k < L: out[:, i:i + k] += rng.standard_normal(k) * np.exp(-np.arange(k) / 8) * 0.03 * rng.random()
    VERB, SHELF = 0.38, 5
else:  # swing
    for b, name in enumerate(prog):
        root, (iv, tones, sc) = ch(name); t0 = b * BAR; nxt_root = ch(prog[(b + 1) % N])[0]
        vo = voicing(root, iv, 52, 72)
        # piano left hand comping: Charleston and anticipations
        pat = [(0, 1.0), (3, 1.2)] if b % 4 != 3 else [(1, 0.8), (4, 0.6), (7, 1.0)]
        for p, d in pat:
            for k, m in enumerate(vo):
                add(piano(m, d * BEAT, 0.16), t0 + pos_t(p) + k * 0.005, pan=-0.2 + 0.08 * k)
        # walking bass with chromatic approach
        bb = root - 24 if root - 24 >= 28 else root - 12
        nb = nxt_root - 24 if nxt_root - 24 >= 28 else nxt_root - 12
        walk = [bb, bb + tones[1], bb + tones[2], nb + (1 if rng.random() < .5 else -1)]
        if b % 2: walk[1], walk[2] = bb + 2, bb + tones[1]
        for q, m in enumerate(walk): add(bass(m, BEAT * 0.9, 0.42), t0 + q * BEAT, pan=0.05)
        # ride: ding, ding-a ding, ding-a ; hat on 2 and 4 ; feathered kick
        for e in (0, 2, 3, 4, 6, 7):
            add(ride(0.05 if e in (0, 4) else 0.042 if e in (2, 6) else 0.03), t0 + pos_t(e), pan=0.3)
        for q in (1, 3): add(hat(0.07), t0 + q * BEAT, pan=-0.3)
        for q in range(4): add(kick(0.05), t0 + q * BEAT)
    melody(2, N, piano, 70, 88, 0.26, 0.1, dens=0.7)
    VERB, SHELF = 0.24, 6

# ---------------- room reverb, seamless loop, tone, level ----------------
irn = int(1.8 * SR); t = np.arange(irn) / SR
ir = np.stack([rng.standard_normal(irn), rng.standard_normal(irn)]) * np.exp(-t * 3.2)
ir[:, :int(0.012 * SR)] = 0; ir = np.array([lp(ir[0], 6000), lp(ir[1], 6000)])
ir /= np.sqrt((ir ** 2).sum(axis=1, keepdims=True))
nfft = 1 << int(np.ceil(np.log2(L + irn)))
wet = np.stack([np.fft.irfft(np.fft.rfft(out[c], nfft) * np.fft.rfft(ir[c], nfft), nfft)[:L] for c in range(2)])
mix = out + VERB * wet
loopN = int(total * SR); mix[:, :L - loopN] += mix[:, loopN:]; mix = mix[:, :loopN]
F = np.fft.rfftfreq(loopN, 1 / SR); shelf = 1 + (10 ** (SHELF / 20) - 1) / (1 + (2000 / np.maximum(F, 1)) ** 2)
mix = np.stack([np.fft.irfft(np.fft.rfft(mix[c]) * shelf, loopN) for c in range(2)])
mix /= np.abs(mix).max(); mix = np.tanh(mix * 1.2) / np.tanh(1.2); mix /= np.abs(mix).max() / 0.89
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix.T * 32767).astype('<i2').tobytes()); w.close()
print(style, 'seconds', round(total, 2))
