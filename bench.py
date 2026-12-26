import json,sys,os,io,wave,numpy as np,pyworld as pw,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,stft,istft
S=json.load(open('sentences.json'));sh,n=int(sys.argv[1]),int(sys.argv[2]);R=16000
from piper import PiperVoice
from piper.config import SynthesisConfig
V=PiperVoice.load('v.onnx');NS=V.config.num_speakers
db=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-12)
def act(x):   # level of the speaking parts only
    f=x[:len(x)//320*320].reshape(-1,320);e=np.sqrt((f**2).mean(1));return 20*np.log10(np.sqrt((e[e>e.max()*.1]**2).mean())+1e-12)
def tts(t,k):
    a=np.concatenate([c.audio_float_array for c in V.synthesize(t,SynthesisConfig(speaker_id=(k*37+11)%NS,length_scale=1.05))]).astype(float);a=resample_poly(a,R,V.config.sample_rate);return a
def whisper(x):   # no pitch at all: noise through the same mouth shape, lows removed, highs kept, first resonance a little higher
    f0,t=pw.harvest(x,R);sp=pw.cheaptrick(x,f0,t,R);F=np.linspace(0,R/2,sp.shape[1]);v=f0>0
    src=np.interp(F/1.08,F,np.arange(len(F)));i0=np.floor(src).astype(int);w=src-i0;i1=np.minimum(i0+1,len(F)-1);lo=F<1500;sw=sp[:,i0]*(1-w)+sp[:,i1]*w;s2=np.where(lo,sw,sp)
    tilt=10**((np.interp(F,[0,300,800,2000,4000,8000],[-28,-18,-8,0,4,4]))/10);s2=np.where(v[:,None],s2*tilt,s2*10**(-3/10))
    y=pw.synthesize(np.zeros_like(f0),s2,np.ones_like(sp),R);return y
rng=np.random.default_rng(100+sh)
def pink(m):
    X=np.fft.rfft(rng.standard_normal(m));f=np.maximum(np.fft.rfftfreq(m,1/R),40);return np.fft.irfft(X/np.sqrt(f),m)
def noise(kind,m):
    if kind=='fan':a=sosfilt(butter(2,[80,900],'band',fs=R,output='sos'),rng.standard_normal(m))+.25*rng.standard_normal(m)*.3;return a*(1+.1*np.sin(np.arange(m)/R*2*np.pi*.7))
    return pink(m)+.0
C={'normal':('v',-30,'room',-66),'soft':('v',-46,'room',-66),'w45':('w',-45,'room',-66),'w52':('w',-52,'room',-66),'w57':('w',-57,'room',-66),'w61':('w',-61,'room',-66),'wfan':('w',-52,'fan',-60)}
def scene(x,lv,nk,nl):
    x=x*10**((lv-act(x))/20);y=np.concatenate([np.zeros(int(R*1.2)),x,np.zeros(int(R*2.5))]);k=noise(nk,len(y));y=y+k*10**((nl-db(k))/20);return np.round(np.clip(y,-1,1)*32767)/32768
def hp(x,f=100):return sosfilt(butter(2,f,'high',fs=R,output='sos'),x)
def lift(x):
    x=x/ (10**((act(x)+20)/20));return np.tanh(x*1.0)
def p0(x):return x*min(40,.9/np.abs(x).max())
def p1(x):return lift(hp(x))
def p2(x):   # quieten the steady room, never to zero
    f,t,Z=stft(hp(x),R,nperseg=512,noverlap=384);P=np.abs(Z)**2;N=P[:,5:int(.8*R/128)].mean(1,keepdims=True);G=np.sqrt(np.maximum(1-1.5*N/np.maximum(P,1e-20),.06));k=np.ones(3)/3;G=np.apply_along_axis(lambda r:np.convolve(r,k,'same'),1,G);_,y=istft(Z*G,R,nperseg=512,noverlap=384);return lift(y[:len(x)])
from faster_whisper import WhisperModel
M=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=4)
HINT='FansaChat, Floran, Live Wall, workflow, Gmail, Google Sheets, Slack, microphone.'
def hear(x,vad,hint=HINT):
    g,_=M.transcribe(x.astype(np.float32),language='en',vad_filter=vad,initial_prompt=hint,condition_on_previous_text=False,no_speech_threshold=.75,beam_size=5);return ' '.join(s.text.strip() for s in g)
OLD=HINT
NEW='FansaChat, Floran, Live Wall, workflow, templates, connections, runs, analytics, results, notifications, settings, billing, team, API keys, builder, Gmail, Google Sheets, Slack, microphone.'
os.makedirs('out',exist_ok=True);res=[];H=json.load(open('held.json'));VO=3
def hw(x,hint):
    g,_=M.transcribe(x.astype(np.float32),language='en',vad_filter=True,initial_prompt=hint,condition_on_previous_text=False,no_speech_threshold=.75,beam_size=5);return ' '.join(z.text.strip() for z in g)
def tts2(t,sp):
    a=np.concatenate([c.audio_float_array for c in V.synthesize(t,SynthesisConfig(speaker_id=sp,length_scale=1.05))]).astype(float);return resample_poly(a,R,V.config.sample_rate)
for j in range(len(H)*VO):
    if j%n!=sh:continue
    k,v=divmod(j,VO);t=H[k][0];sp=(k*53+v*211+401)%NS;a=tts2(t,sp);w=whisper(a)
    for c,(kind,lv,nk,nl) in C.items():
        y=scene(a if kind=='v' else w,lv,nk,nl);sf.write(f'out/{j:03d}_{c}.wav',y,R,subtype='PCM_16')
        cut=y[int(R*.3):-int(R*1.2)];r={'j':j,'k':k,'v':v,'c':c,'say':t,'old':hw(p0(cut),OLD),'new':hw(p0(cut),NEW)};res.append(r);print(json.dumps(r),flush=True)
for z,(nk,nl) in enumerate([('room',-66),('fan',-60),('fan',-50)]):   # nobody speaks: nothing may be understood
    q=noise(nk,R*3);q=q*10**((nl-db(q))/20);q=np.round(np.clip(q,-1,1)*32767)/32768;res.append({'j':1000+sh*3+z,'c':'noise','say':'','old':hw(p0(q),OLD),'new':hw(p0(q),NEW)});print(json.dumps(res[-1]),flush=True)
json.dump(res,open(f'out/res_{sh}.json','w'))
