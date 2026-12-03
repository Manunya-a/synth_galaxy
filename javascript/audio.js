const initial=['1010101110101011','1111111111111111','1000100010001000','0000100000001000','1010101010101010'].map(s=>[...s].map(c=>c==='1'));
let engine=null;
const melody=[['C4','G4','E4','G4','C5','G4','E5','D5','C5','G4','A4','C5','D5','E5','G5','E5'],['F4','C5','A4','C5','F5','E5','D5','C5','A4','C5','D5','F5','E5','D5','C5','A4'],['Ab4','Eb5','C5','Eb5','Ab5','G5','F5','Eb5','C5','Bb4','C5','Eb5','F5','Eb5','C5','Bb4'],['G4','D5','B4','D5','G5','F5','E5','D5','B4','D5','F5','A5','G5','F5','D5','B4']];
const bass=[['C2','G2','C3','G2'],['F2','C3','F3','C3'],['Ab2','Eb3','Ab3','Eb3'],['G2','D3','G3','D3']];
function makeChain(){let d=new Tone.Distortion({distortion:.28,wet:.06}),delay=new Tone.FeedbackDelay({delayTime:'8n.',feedback:.23,wet:.13}),rev=new Tone.Reverb({decay:2.6,wet:.24}),gl=new Tone.Tremolo({frequency:'16n',depth:.85,wet:0}).start(),ch=new Tone.Channel({volume:-8,pan:0});
d.chain(delay,rev,gl,ch,engine.master);
return {d,delay,rev,gl,ch,input:d}}

function build(){engine={master:new Tone.Gain(.65).connect(new Tone.Limiter(-2).toDestination())};
engine.c=[makeChain(),makeChain(),makeChain()];
engine.s=[new Tone.PolySynth(Tone.MonoSynth,{oscillator:{type:'sawtooth'},filter:{type:'lowpass',Q:1,rolloff:-24},filterEnvelope:{attack:.035,decay:.3,sustain:.5,release:.25,baseFrequency:450,octaves:3.2},envelope:{attack:.025,decay:.22,sustain:.65,release:.25},volume:-15}),new Tone.PolySynth(Tone.Synth,{oscillator:{type:'triangle'},envelope:{attack:.015,decay:.16,sustain:.3,release:.18},volume:-8})];
engine.s.forEach((s,i)=>s.connect(engine.c[i].input));
engine.k=new Tone.MembraneSynth({pitchDecay:.04,octaves:5,volume:-5}).connect(engine.c[2].input);
engine.sn=new Tone.NoiseSynth({noise:{type:'white'},envelope:{attack:.001,decay:.15,sustain:0},volume:-16}).connect(engine.c[2].input);
engine.hat=new Tone.MetalSynth({envelope:{attack:.001,decay:.055,release:.03},harmonicity:5.1,modulationIndex:32,resonance:3500,volume:-27}).connect(engine.c[2].input);
return engine}