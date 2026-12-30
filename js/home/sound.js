// Small things in the air, speech words, and sound.
/* ───────── small things in the air, and words ───────── */
const bits=[],rings=[];
const KIND={kib:0,steam:0,drop:0,grass:1,crumb:0,heart:2,star:3,z:4},HUES={kib:[.70,.45,.25],steam:[1,1,1],drop:[.93,.98,1],grass:[.62,.76,.25],crumb:[.62,.38,.2],heart:[.92,.29,.22],star:[1,.85,.42],z:[.1,.2,.06]};
const puff=(kind,p,n,o={})=>{for(let i=0;i<n&&bits.length<110;i++){const a=rand(TAU),s=rand(.2,1)*(o.s||60)*S;bits.push({kind,x:p[0]+rand(-1,1)*(o.w||4)*S,y:p[1],z:p[2]+rand(-1,1)*(o.w||4)*S,vx:cos(a)*s+(o.vx||0),vz:sin(a)*s+(o.vz||0),vy:rand(.4,1)*(o.up||120)*S,a:kind==='heart'||kind==='z'?rand(-.2,.2):rand(TAU),va:kind==='heart'||kind==='z'?0:rand(-8,8),t:0,life:rand(.7,1.1)*(o.life||.6),r:rand(.8,1.2)*(o.r||1),wait:o.dly?i*o.dly:0})}};
const ring=(x,z,r=6,g=46,l=1.1)=>{if(rings.length<24)rings.push({x,z,r:r*S,g:g*S,t:0,l})};
/* ───────── sound: recordings (CC0, from BigSoundBank and OpenGameArt) in one small file, fetched only if someone turns it on ───────── */
const CLIP={                                                   // [where it starts, how long, how loud, whose voice]
  quack:[21.25,.4,.4,'duck'],quack2:[21.9,.82,.4,'duck'],mutter:[22.97,.55,.35,'duck'],mutter2:[23.77,.4,.35,'duck'],excited:[24.42,1.5,.4,'duck'],
  // Nori's voice: a, b, c picked by the owner (Myinstants, Pixabay); k and s are the petting mews (CC0)
  a:[26.17,0.628,0.5,'cat'],b:[27.048,0.691,0.5,'cat'],c:[27.989,1.679,0.55,'cat'],k1:[29.918,0.47,0.4,'cat'],k3:[30.638,0.63,0.4,'cat'],s1:[31.518,0.894,0.45,'cat'],s2:[32.662,0.46,0.5,'cat'],purr:[33.372,3.6,.7,'purr']},
  VOICES={hello:['k1','a','s1','b','k3','c','s2'],meow:['a','c'],call:['c','a'],mew:['b','a'],trill:['b','a'],chirp:['b','c'],ask:['c','b']},used={},   // never the same one twice running
  HUSH={duck:.5,cat:1,purr:2,touch:.1},WORDS={'meow':'meow','!':'mew','?':'ask','boo':'chirp'},heard={},SND={on:false};   // HUSH: quiet after each voice; WORDS: what a speech word sounds like
const live=()=>SND.on&&SND.buf&&SND.ctx.state==='running';
function snd(name,odds=1){                                     // one voice per animal, never on top of itself
  if(!live()||Math.random()>odds)return;const touch=name==='hello';if(touch){if(SND.ctx.currentTime<(heard.touch||0))return;name=VOICES.hello[(used.n=(used.n??-1)+1)%VOICES.hello.length]}else if(VOICES[name]){const l=VOICES[name].filter(v=>v!==used.cat);name=l[Math.floor(Math.random()*l.length)]}
  const[at,len,vol,own,rate=1]=CLIP[name],who=touch?'touch':own,t=SND.ctx.currentTime;if(t<(heard[who]||0))return;if(own==='cat'&&!touch&&Math.random()<.2)return;   // of his own accord he says a fifth less
  heard[who]=t+len+HUSH[who];if(own==='cat')used.cat=name;
  const n=SND.ctx.createBufferSource(),g=SND.ctx.createGain();n.buffer=SND.buf;n.playbackRate.value=rate*(.97+Math.random()*.06);g.gain.value=touch?vol*.75:vol;n.connect(g).connect(SND.ctx.destination);n.start(0,at,len);
  if(own==='cat'){let peak=0;for(let k=0;k<len;k+=.025)peak=Math.max(peak,loud(at+k));SND.voice={t,at,len,rate:n.playbackRate.value,peak}}}
const loud=from=>{const d=SND.buf.getChannelData(0),r=SND.buf.sampleRate,i=from*r|0,w=r*.025|0;let q=0;for(let j=i;j<i+w;j++)q+=(d[j]||0)**2;return Math.sqrt(q/w)};
function meowing(){                                            // how far the meow playing right now holds his mouth open
  const v=SND.voice;if(!v||!live())return 0;const k=(SND.ctx.currentTime-v.t)*v.rate;if(k<0||k>v.len)return 0;const l=loud(v.at+k)/(v.peak||1);return l<.08?0:.9*Math.min(1,l)**.6}
/* wings, feet, water and the ball are made on the spot: a breath of filtered noise, or one low knock */
function rustle(type,from,to,len,vol){if(!live())return;const c=SND.ctx,t=c.currentTime,g=c.createGain(),f=c.createBiquadFilter(),n=c.createBufferSource();
  if(!SND.noise){SND.noise=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=SND.noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  n.buffer=SND.noise;f.type=type;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+len*.25);g.gain.exponentialRampToValueAtTime(.0001,t+len);n.connect(f).connect(g).connect(c.destination);n.start(t,Math.random()*.5,len+.02)}
function knockSnd(vol){if(!live())return;const c=SND.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(70,t+.09);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+.12);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.13)}
const beat={wing:0,step:0,paddle:0,purr:0,talk:4,chat:5,wet:false};
function sndTick(dt){                                          // what the bodies are doing, heard
  if(!live())return;const sp=Math.hypot(duck.vx,duck.vz)/S,wet=duck.water>.5;for(const k in beat)if(k!=='wet')beat[k]-=dt;
  if(wet!==beat.wet){beat.wet=wet;rustle('bandpass',2600,600,.45,.22)}                                   // in, or out
  if(DV.wing>.35&&beat.wing<=0){beat.wing=.19;rustle('lowpass',1500,350,.14,.3*Math.min(1,DV.wing))}
  if(!duck.air&&sp>30){if(wet){if(beat.paddle<=0){beat.paddle=.6;rustle('bandpass',1400,700,.22,.07)}}else if(beat.step<=0){beat.step=Math.max(.17,.42-sp/900);rustle('lowpass',900,260,.07,sp>110?.2:.11)}}
  if(beat.talk<=0){beat.talk=rand(7,13);if(['graze','preen','nest','follow','bob','snuggle','swim'].includes(duck.state))snd(Math.random()<.5?'mutter':'mutter2')}
  if(beat.chat<=0){beat.chat=rand(8,14);if(['sit','groom','off','rest','stroll','greet','perch','stump','skate','ride'].includes(cat.state))snd(['mew','trill','chirp','meow'][Math.floor(Math.random()*4)])}   // now and then he just says something
  if(beat.purr<=0&&(cat.state==='nap'||cat.state==='rest'&&cat.d.long||cat.state==='perch'&&cat.d.up)&&cat.t>2){beat.purr=rand(8,12);snd('purr')}}
const wordEls=[0,1,2,3].map(()=>$('#words').appendChild(document.createElement('span'))),words=[];
const say=(who,s,t=1)=>{for(const w of words)if(w.who===who)w.t=0;let el=wordEls.find(e=>!words.some(w=>w.el===e&&w.t>0))||wordEls[0];el.textContent=s;if(who==='cat'&&WORDS[s])snd(WORDS[s]);el.classList.toggle('tip',who==='ball');words.push({who,el,t,a:0,big:s.length<2})};

