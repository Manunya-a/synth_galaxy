const h = React.createElement;

function App(){let [grid,S]=React.useState(initial),[wave,W]=React.useState(['sawtooth','triangle']),[vol,V]=React.useState([.7,.7,.7]),[pan,N]=React.useState([0,0,0]),[fx,F]=React.useState([.08,.16,.25,0]),[bpm,B]=React.useState(118),[master,M]=React.useState(.65),[playing,Q]=React.useState(false),[step,T]=React.useState(-1),[err,E]=React.useState(''),[spin,setSpin]=React.useState(0);
let live=React.useRef({}),counter=React.useRef(0),scheduled=React.useRef(false);
live.current={grid,wave,vol,pan,fx,bpm,master};
function apply(){if(!engine)return;
let a=live.current;
engine.master.gain.rampTo(a.master,.04);
Tone.Transport.bpm.value=a.bpm;
engine.c.forEach((c,i)=>{c.ch.volume.rampTo(a.vol[i]===0?-100:20*Math.log10(a.vol[i])-5,.04);
c.ch.pan.rampTo(a.pan[i],.04);
[c.d,c.delay,c.rev,c.gl].forEach((e,j)=>e.wet.rampTo(a.fx[j],.05))});
engine.s.forEach((s,i)=>s.set({oscillator:{type:a.wave[i]}}))}
React.useEffect(apply,[wave,vol,pan,fx,bpm,master]);
async function toggle(){try{if(playing){Tone.Transport.stop();
counter.current=0;
T(-1);
Q(false);
return}await Tone.start();
if(!engine)build();
apply();
if(!scheduled.current){Tone.Transport.scheduleRepeat(time=>{let n=counter.current++,i=n%16,bar=Math.floor(n/16)%4,g=live.current.grid;
if(g[0][i])engine.s[0].triggerAttackRelease(melody[bar][i],i%4===0?'8n':'16n',time,i%4===0?.95:.72);
if(g[1][i])engine.s[1].triggerAttackRelease(bass[bar][i%4],'16n',time,i%2===0?.8:.5);
if(g[2][i])engine.k.triggerAttackRelease('C1','16n',time);
if(g[3][i])engine.sn.triggerAttackRelease('16n',time);
if(g[4][i])engine.hat.triggerAttackRelease('C5','32n',time,.6);
Tone.Draw.schedule(()=>T(i),time)},'8n');
scheduled.current=true}counter.current=0;
Tone.Transport.start('+0.05');
Q(true)}catch(e){E('Не удалось запустить звук: '+e.message)}}

function reset(){setSpin(n=>n+1);
S(initial.map(r=>r.slice()));
W(['sawtooth','triangle']);
V([.7,.7,.7]);
N([0,0,0]);
F([.08,.16,.25,0]);
B(118);
M(.65)}

function update(set,a,i,v){set(a.map((n,j)=>j===i?v:n))}

function slider(label,value,min,max,change,round=false){let pct=(value-min)/(max-min)*100;
return h('label',{className:'control'},label&&h('span',null,label),h('input',{type:'range',min,max,step:max>2?1:.01,value,onChange:e=>change(+e.target.value),className:round?'round':'',style:{background:`linear-gradient(to right,#FE6601 0%,#FE6601 ${pct}%,#F58A48 ${pct}%,#F58A48 100%)`},'aria-label':label||'Effect amount'}))}

function heading(t){return h('div',{className:'heading'},t)}

function panel(t,children,cl=''){return h('section',{className:'panel '+cl},heading(t),...children)}

function icon(file,alt){return h('img',{src:'assets/'+file,alt})}let names=['SYNTH 1','SYNTH 2','KICK','SNARE','HAT'];
return h('main',{className:'desk'},h('header',{className:'transport'},h('button',{onClick:toggle,'aria-label':playing?'Pause':'Play'},playing?h('span',{className:'pause-icon','aria-hidden':true}):icon('Polygon 2.svg','Play')),icon('Mask group (2).svg','Volume'),slider('',master,0,1,M,true),h('div',{className:'stripes'}),h('strong',null,'BPM'),slider('',bpm,60,180,v=>B(Math.round(v)),true),h('output',null,bpm),h('button',{onClick:reset,'aria-label':'Reset'},h('span',{className:'reset-icon',style:{transform:`rotate(${spin*180}deg)`}},icon('Mask group.svg','Reset')))),h('div',{className:'voices'},...[0,1].map(i=>panel('SYNTH '+(i+1),[h('div',{className:'waves'},...['sine','triangle','square','sawtooth'].map(v=>h('button',{className:wave[i]===v?'selected':'',onClick:()=>update(W,wave,i,v),'aria-pressed':wave[i]===v},v))),slider('VOLUME',vol[i],0,1,v=>update(V,vol,i,v)),slider('PAN',pan[i],-1,1,v=>update(N,pan,i,v))])),panel('DRUMS',[h('div',{className:'drumstrip','aria-hidden':true},...Array.from({length:32},(_,i)=>h('i',{key:i,className:playing&&step>=0&&grid.slice(2).some(r=>r[step])?'pulse':'',style:{height:(playing&&step>=0&&grid.slice(2).some(r=>r[step])?35+((i*17+step*23)%66):85)+'%'}}))),slider('VOLUME',vol[2],0,1,v=>update(V,vol,2,v)),slider('PAN',pan[2],-1,1,v=>update(N,pan,2,v))])),h('div',{className:'effects'},...['DISTORTION','DELAY','REVERB','GLITCH'].map((name,i)=>panel(name,[slider(name+' amount',fx[i],0,1,v=>update(F,fx,i,v))],'effect'))),h('section',{className:'panel sequencer'},h('div',{className:'seqscroll'},...grid.map((r,j)=>h('div',{className:'seqrow'},h('strong',null,names[j]),...r.map((on,i)=>h('button',{className:'step '+(on?'on ':'')+(step===i?'now':''),onClick:()=>S(g=>g.map((row,k)=>k===j?row.map((v,n)=>n===i?!v:v):row)),'aria-label':names[j]+' step '+(i+1),'aria-pressed':on})))))),err&&h('p',{role:'alert'},err))}

if(window.React&&window.Tone)ReactDOM.createRoot(document.getElementById('root')).render(h(App));
else document.getElementById('root').innerHTML='<p style="color:#ffda43">Для загрузки React и Tone.js требуется интернет.</p>';

