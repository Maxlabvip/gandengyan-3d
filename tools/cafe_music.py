# 原创咖啡厅爵士背景音乐（干瞪眼 3D 的 music.mp3）：电钢琴 + 低音提琴 walking bass + 刷子鼓 + 颤音琴，全部用代码合成，不含任何采样或第三方素材。
# 用法：python3 tools/cafe_music.py cafe.wav && ffmpeg -i cafe.wav -b:a 128k music.mp3   （需要 numpy）
import numpy as np, sys
SR=44100; BPM=92; BEAT=60/BPM; BAR=4*BEAT
rng=np.random.default_rng(7)
def hz(m): return 440*2**((m-69)/12)
# chord: (root midi, voicing intervals above root for the EP, chord tones for bass/melody)
C={'Fmaj9':(53,[4,7,11,14],[0,4,7,11]),'Dm9':(50,[3,7,10,14],[0,3,7,10]),'Gm9':(55,[3,7,10,14],[0,3,7,10]),'C13':(48,[4,10,14,21],[0,4,7,10]),
   'Am7':(57,[3,7,10,14],[0,3,7,10]),'D7b9':(50,[4,10,13,16],[0,4,7,10]),'C9':(48,[4,10,14,16],[0,4,7,10]),'Bbmaj7':(58,[4,7,11,14],[0,4,7,11]),
   'Bbm6':(58,[3,7,9,14],[0,3,7,9]),'D7':(50,[4,10,14,18],[0,4,7,10]),'C7sus':(48,[5,10,14,17],[0,5,7,10]),'Ebmaj7':(51,[4,7,11,14],[0,4,7,11])}
A=['Fmaj9','Dm9','Gm9','C13','Am7','D7b9','Gm9','C9']
B=['Bbmaj7','Bbm6','Am7','D7','Gm9','C13','Fmaj9','C7sus']
prog=A+B+A+['Bbmaj7','Ebmaj7','Am7','D7b9','Gm9','C13','Fmaj9','C7sus']
N=len(prog); total=N*BAR; TAIL=3.0
L=int((total+TAIL)*SR); out=np.zeros((2,L))
def swing(beat_pos):  # beat_pos in eighths -> seconds, triplet swing
    q,r=divmod(beat_pos,2); return q*BEAT+(BEAT*2/3 if r else 0)
def add(sig,t,pan=0.0,gain=1.0):
    i=int(t*SR); n=min(len(sig),L-i)
    if n<=0: return
    l=np.cos((pan+1)*np.pi/4); r=np.sin((pan+1)*np.pi/4)
    out[0,i:i+n]+=sig[:n]*gain*l; out[1,i:i+n]+=sig[:n]*gain*r
def onepole(x,a):  # simple low-pass
    y=np.empty_like(x); s=0.0
    for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
    return y
def ep(m,dur,vel):  # rhodes-ish FM tine
    n=int((dur+1.2)*SR); t=np.arange(n)/SR; f=hz(m)
    idx=(1.6*np.exp(-t*5)+0.35)*(0.6+vel*2.5)
    env=np.exp(-t*(1.1+f/900))*(1-np.exp(-t*400)); rel=np.clip(1-(t-dur)/0.25,0,1); env*=rel
    s=np.sin(2*np.pi*f*t+idx*np.sin(2*np.pi*f*t))+0.15*np.sin(2*np.pi*2*f*t)*np.exp(-t*8)
    return s*env*vel
def bass(m,dur,vel):
    n=int((dur+0.3)*SR); t=np.arange(n)/SR; f=hz(m)
    env=np.exp(-t*2.2)*(1-np.exp(-t*300)); env*=np.clip(1-(t-dur*0.92)/0.12,0,1)
    s=np.sin(2*np.pi*f*t)+0.35*np.sin(2*np.pi*2*f*t)*np.exp(-t*5)+0.12*np.sin(2*np.pi*3*f*t)*np.exp(-t*9)
    thump=np.sin(2*np.pi*f*t)*np.exp(-t*40)*0.6
    return (s+thump)*env*vel
def vib(m,dur,vel):
    n=int((dur+1.6)*SR); t=np.arange(n)/SR; f=hz(m)
    env=np.exp(-t*1.6)*(1-np.exp(-t*600))*(1+0.25*np.sin(2*np.pi*5.2*t))
    s=np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*4*f*t)*np.exp(-t*7)
    return s*env*vel
noise=rng.standard_normal(int(SR*1.0))
def brush(dur,vel,bright=0.35):
    n=int(dur*SR); x=noise[:n].copy(); x=x-onepole(x,0.08); x=onepole(x,bright)
    t=np.arange(n)/SR; env=(1-np.exp(-t*60))*np.exp(-t*9)
    return x*env*vel
def hat(vel):
    n=int(0.12*SR); x=noise[5000:5000+n].copy(); x=x-onepole(x,0.5); t=np.arange(n)/SR
    return x*np.exp(-t*45)*vel
def kick(vel):
    n=int(0.35*SR); t=np.arange(n)/SR; f=55+60*np.exp(-t*30)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*9)*vel
# ---- render ----
prev_mel=72
for b,name in enumerate(prog):
    t0=b*BAR; root,voice,tones=C[name]; nxt=C[prog[(b+1)%N]][0]
    # EP comping: charleston-ish, varied by bar
    pat=[(0,1.5),(3,2.5)] if b%4!=3 else [(0,1.0),(2,1.0),(5,2.0)]
    for pos,d in pat:
        vel=0.16+0.03*rng.random()
        for k,iv in enumerate(voice):
            m=root+iv
            while m>74: m-=12
            while m<53: m+=12
            add(ep(m,d*BEAT,vel),t0+swing(pos)+k*0.008,pan=-0.25+0.12*k,gain=1)
    # walking bass
    r=root-24 if root-24>=28 else root-12
    walk=[r,r+tones[1],r+tones[2],(nxt-24 if nxt-24>=28 else nxt-12)+(1 if rng.random()<.5 else -1)]
    if b%2==1: walk[1]=r+12 if r+12<48 else r+tones[3]
    for q,m in enumerate(walk):
        add(bass(m,BEAT*0.95,0.40),t0+q*BEAT,pan=0.05)
    # drums: brush swish on each beat, hat 2&4 with swung skip note, soft kick
    for q in range(4):
        add(brush(BEAT*0.9,0.10 if q%2==0 else 0.13,0.55),t0+q*BEAT,pan=0.15)
        add(hat(0.11),t0+swing(q*2),pan=0.35)
        if q in (1,3): add(hat(0.075),t0+swing(q*2+1),pan=0.35)
        if q in (0,2): add(kick(0.10),t0+q*BEAT)
    # melody: sparse vibraphone line from chord tones, silent in first 2 bars and every 4th bar breathes
    if b>=2 and b%4!=1:
        nnotes=rng.integers(2,5); poss=sorted(rng.choice(range(0,8),nnotes,replace=False))
        for j,pos in enumerate(poss):
            cands=[root+iv+12*o for iv in tones+[14] for o in (1,2) if 66<=root+iv+12*o<=84]
            m=min(cands,key=lambda c:abs(c-prev_mel)+(rng.random()*4))
            prev_mel=m; d=(poss[j+1]-pos)*BEAT/2 if j+1<len(poss) else BEAT*1.5
            add(vib(m,d,0.12+0.03*rng.random()),t0+swing(pos),pan=0.3)
# ---- room reverb via FFT convolution with a synthetic decaying IR ----
irn=int(1.8*SR); t=np.arange(irn)/SR
ir=np.stack([rng.standard_normal(irn),rng.standard_normal(irn)])*np.exp(-t*3.2)
ir[:, :int(0.012*SR)]=0; ir=np.array([onepole(ir[0],0.35),onepole(ir[1],0.35)])
ir/=np.sqrt((ir**2).sum(axis=1,keepdims=True))
nfft=1<<int(np.ceil(np.log2(L+irn)))
wet=np.stack([np.fft.irfft(np.fft.rfft(out[c],nfft)*np.fft.rfft(ir[c],nfft),nfft)[:L] for c in range(2)])
mix=out+0.32*wet
# wrap the tail over the start so the loop is seamless
loopN=int(total*SR); mix[:, :L-loopN]+=mix[:, loopN:]; mix=mix[:, :loopN]
# high shelf, applied circularly on the loop (+9 dB above ~2 kHz) so brushes and tine attack sit like a real recording
F=np.fft.rfftfreq(mix.shape[1],1/SR);shelf=1+(10**(9/20)-1)/(1+(2000/np.maximum(F,1))**2)
mix=np.stack([np.fft.irfft(np.fft.rfft(mix[c])*shelf,mix.shape[1]) for c in range(2)])
# gentle warmth: soft saturation + normalise
mix/=np.abs(mix).max();mix=np.tanh(mix*1.2)/np.tanh(1.2)
mix/=np.abs(mix).max()/0.89
pcm=(mix.T*32767).astype('<i2')
import wave
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
print('seconds',round(total,2))
