// Mouse, touch and keyboard.
/* ───────── your hand ───────── */
const mq=matchMedia('(prefers-reduced-motion:reduce)');let fine=matchMedia('(pointer:fine)').matches;
const at=e=>{const r=hero.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const grip=$('#grip'),grip2=$('#grip2');let tap=null,mine=false,hintT=0;   // mine: the football is your cursor. It starts on the grass; a click picks it up
/* The other cursor is a picture handed to the browser, so the system moves it, not this page: it can't lag. */
{const draw=(z,c)=>{const k=document.createElement('canvas'),g=k.getContext('2d');k.width=k.height=32*z;g.scale(z,z);g.lineJoin=g.lineCap='round';const p=(dx,dy)=>{g.beginPath();g.moveTo(5+dx,4+dy);g.lineTo(24.5+dx,12.4+dy);g.lineTo(15.6+dx,15.4+dy);g.lineTo(11.6+dx,24+dy);g.closePath()};g.lineWidth=5;p(-1.6,2.4);g.strokeStyle=g.fillStyle='rgba(0,0,0,.2)';g.stroke();p(0,0);g.strokeStyle='#fffef6';g.stroke();g.lineWidth=1.4;g.strokeStyle=g.fillStyle=c;g.fill();g.stroke();return`url(${k.toDataURL()})`},set=(n,c,f)=>{const a=draw(1,c),b=`image-set(${a} 1x,${draw(2,c)} 2x) 4 3,${f}`;document.documentElement.style.setProperty(n,CSS.supports?.('cursor',b)?b:`${a} 4 3,${f}`)};set('--cur','#18310f','auto');set('--hot','#e8462f','pointer')}
const over=(x,y)=>{const L=[];const t=(n,p,r)=>{const q=pr(p),d=hypot(x-q[0],y-q[1]);if(d<r)L.push([d/r,n])};if(!ball.gone)t('ball',[ball.x,ball.h+ball.r-ball.sink,ball.z],ball.r+9*S);t('yarn',[yarn.x,yarn.h+yarn.r,yarn.z],yarn.r+9*S);t('cat',cat.head,25*S);t('duck',duck.head,17*S);return L.sort((a,b)=>a[0]-b[0])[0]?.[1]||(onIt(board)?'board':onIt(box)?'box':undefined)};
const told={},hint=(k,s)=>{try{if(localStorage['told-'+k])return;localStorage['told-'+k]=1}catch{}if(!told[k]){told[k]=1;say('you',s,4)}};   // each of these is said once, ever
const dress=()=>hero.classList.toggle('playing',playing&&fine&&mine);
function letGo(){if(!mine||!fine)return;mine=false;ptr.zip=0;dress();if(ball.gone)appear(ptr.x,ptr.y);if(ball.held){ball.held=false;ball.grace=0;ball.vx*=.4;ball.vz*=.4;ball.vh=170*S;ball.h+=1}hint('back','click the ball to take it back')}
function takeBack(){if(mine||!playing)return;mine=true;dress();if(ball.caught){ball.caught=false;go('chase')}for(const w of words)if(w.who==='you')w.t=min(w.t,.2);grab();ball.vh=0;ptr.zip=1;ptr.still=0;mind.focus=min(1,mind.focus+.4)}
const petHim=()=>{snd('hello');heard.cat=Math.max(heard.cat||0,(SND.ctx?.currentTime||0)+1.5);if(FREE.has(cat.state)&&!cat.air&&!cat.hop&&!(cat.up===board)&&cat.state!=='pet')go('pet')},petHer=()=>{if(duck.water>.4)return quack();if(duck.up||duck.in||duck.air)return;quack();dgo('bob')};
hero.addEventListener('pointermove',e=>{
  if(!playing||(e.pointerType!=='mouse'&&!ptr.down))return;if(e.pointerType==='mouse'&&!fine){fine=true;dress()}
  const[x,y]=at(e),dx=x-ptr.x,d=ptr.seen?hypot(dx,y-ptr.y):0;ptr.x=x;ptr.y=y;ptr.ui=!!e.target.closest?.('button,a');if(d>.5)ptr.still=0;if(yarn.held||drag)return void(ptr.seen=true);
  if(e.pointerType==='mouse'&&!mine){ptr.seen=true;const o=ptr.ui?null:over(x,y);hero.classList.toggle('hot',!!o);if(o==='cat'){ptr.rub=(ptr.rub||0)+d;if(ptr.rub>130){ptr.rub=0;petHim()}}else ptr.rub=0;return}
  if(ball.gone)appear(x,y);else if(ball.caught){ptr.tug+=d;if(ptr.ui){ball.caught=false;grab();go('chase')}ptr.seen=true;return}else if(!ball.held){if(ball.grace>0&&!ptr.ui){ptr.seen=true;return}if(d>1.5||!ptr.seen)grab()}
  ptr.seen=true;if(ball.held&&!ptr.ui){const k=exp(-d/240);ptr.ox*=k;ptr.oy*=k}   // after a kick the ball carries on from where it landed, then eases back under your hand
  if(Math.sign(dx)!==ptr.sx&&abs(dx)>14){ptr.sx=Math.sign(dx);ptr.shake=min(1.3,ptr.shake+.19)}
});
hero.addEventListener('pointerdown',e=>{
  if(e.button>0)return;const[x,y]=at(e);if(playing&&(e.target===grip2||e.pointerType==='mouse'&&!mine&&!e.target.closest('button,a'))){const o=e.target===grip2?'yarn':over(x,y);ptr.x=x;ptr.y=y;ptr.seen=true;ptr.still=0;if(o==='ball')takeBack();else if(o==='yarn'){yarn.held=true;yarn.caught=false;yarn.pull=null;yarn.vx=yarn.vz=yarn.vh=0;if(cat.state==='yarnHug')go('tease');hero.classList.add('hot');try{(e.target===grip2?grip2:hero).setPointerCapture(e.pointerId)}catch{}}else if(o==='cat')petHim();else if(o==='duck')petHer();else if(o){take(o==='box'?box:board);hero.classList.add('hot');try{hero.setPointerCapture(e.pointerId)}catch{}}return}
  tap=e.pointerType!=='mouse'&&e.target!==grip?{x,y,t:performance.now()}:null;if(!playing||e.target.closest('button,a'))return;if(!tap)ptr.down=true;const q=pr(cat.head),p=pr(duck.head);if(hypot(x-q[0],y-q[1])<30*S)petHim();if(hypot(x-p[0],y-p[1])<28*S)petHer();
  if(tap)return;if(e.pointerType!=='mouse'){fine=false;hero.classList.remove('playing');try{e.target.setPointerCapture(e.pointerId)}catch{}ptr.x=x;ptr.y=y;ptr.seen=true;ptr.still=0;ptr.ui=false;if(ball.gone)appear(x,y);if(!ball.caught){ball.grace=0;grab()}}else if(ball.held){ball.held=false;ball.grace=.5;ball.vh=430*S;ball.h+=1}   // click: toss it up
});
const up=e=>{
  if(drag)return letIt();
  if(yarn.held){yarn.held=false;const m=520*S,v=hypot(yarn.vx,yarn.vz);if(v>m){yarn.vx*=m/v;yarn.vz*=m/v}return}
  if(tap&&e.type==='pointerup'){const[x,y]=at(e),q=tap;tap=null;if(playing&&!e.target.closest?.('button,a')&&hypot(x-q.x,y-q.y)<12){ptr.x=x;ptr.y=y;if(onIt(board)&&!cat.up&&!duck.up){take(board);return letIt()}}if(playing&&!e.target.closest?.('button,a')&&hypot(x-q.x,y-q.y)<12&&performance.now()-q.t<400&&FREE.has(cat.state)&&y>HY&&cat.state!=='pet'){if(ball.gone)appear(clamp(x,40,W-40),H+30);ball.caught=false;ptr.still=0;ptr.seen=true;mind.over=0;mind.focus=min(1,mind.focus+.35);boot(x,y/K,.8)}return}   // tap the lawn: the ball goes there
  if(!ptr.down)return;ptr.down=false;if(!playing||!ball.held||e.pointerType==='mouse')return;ball.held=false;ball.grace=.4;const m=1100*S;ball.vx=clamp(ball.vx,-m,m);ball.vz=clamp(ball.vz,-m,m);if(ball.speed>300*S){ball.vh=200*S;ball.h+=1}};
hero.addEventListener('pointerup',up);hero.addEventListener('pointercancel',up);
hero.addEventListener('contextmenu',e=>{if(!fine||!playing||e.target.closest('a,button'))return;e.preventDefault();[ptr.x,ptr.y]=at(e);mine?letGo():takeBack()});   // right click: drop the ball, or pick it up
const gone=e=>{if(!playing||e.pointerType!=='mouse'||!ptr.seen||!mine)return;const[x,y]=at(e);ptr.down=ptr.ui=false;if(ball.caught)go('chase');const l=[x,W-x,y,H-y],i=l.indexOf(min(...l)),o=90;Object.assign(ball,{gone:true,held:false,caught:false,exit:{x:i===0?-o:i===1?W+o:clamp(x,0,W),y:i===2?-o:i===3?H+o:clamp(y,0,H)}})};hero.addEventListener('pointerleave',gone);
/* how to pick the ball up: said on the first visit, then every 5 to 10 loads */
setTimeout(()=>{if(!playing||mine)return;let n=0;try{n=+localStorage['ball-tip']||0}catch{}const due=n<=0;try{localStorage['ball-tip']=due?floor(rand(5,11))-1:n-1}catch{}if(due)say('ball',fine?'click to grab the football':'drag the football',1.5)},1400);
const menu=$('#menu');menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.hidePopover?.()});addEventListener('scroll',()=>{if(menu.matches?.(':popover-open'))menu.hidePopover()},{passive:true});
const sb=$('#snd'),sndNap=()=>{if(SND.ctx)SND.ctx[SND.on&&visible&&!document.hidden?'resume':'suspend']().catch(()=>{})},sndStuck=()=>SND.on&&SND.buf&&SND.ctx.state!=='running';   // stuck: the browser stopped it (another app took the sound)
const sndSet=async on=>{SND.on=on;sb.setAttribute('aria-pressed',on);try{localStorage['lawn-sound']=on?1:''}catch{}
  if(on&&!SND.ctx){SND.ctx=new(window.AudioContext||window.webkitAudioContext)();SND.ctx.resume();
    try{const b=await SND.ctx.decodeAudioData(await(await fetch('media/lawn-sounds.mp3?7')).arrayBuffer()),n=SND.ctx.createBufferSource(),g=SND.ctx.createGain();SND.buf=b;n.buffer=b;n.loop=true;n.loopStart=.5;n.loopEnd=20.5;   // air and birds, round and round
      g.gain.setValueAtTime(0,SND.ctx.currentTime);g.gain.linearRampToValueAtTime(.7,SND.ctx.currentTime+3);n.connect(g).connect(SND.ctx.destination);n.start(0,.5)}catch{SND.ctx.close();SND.ctx=null;SND.on=false;sb.setAttribute('aria-pressed',false);return}}
  sndNap()};
sb.addEventListener('click',()=>sndStuck()?sndNap():sndSet(!SND.on));   // shown as on but silent: one click brings it back
document.addEventListener('visibilitychange',sndNap);for(const e of['focus','pageshow'])addEventListener(e,sndNap);
for(const e of['pointerup','touchend','keydown'])addEventListener(e,v=>{if(sndStuck()&&!sb.contains(v.target))sndNap()},true);   // some browsers only restart sound on a touch
try{if(localStorage['lawn-sound']){const wake=e=>{removeEventListener('pointerup',wake);removeEventListener('keydown',wake);if(!sb.contains(e.target))sndSet(true)};addEventListener('pointerup',wake);addEventListener('keydown',wake)}}catch{}   // left on last time: back on at the first touch
$('#play').addEventListener('click',()=>run(true));const fb=$('#feed'),ask=on=>fb.classList.toggle('ask',on);setTimeout(()=>{if(sack.t<=90)return;let n=0;try{n=+localStorage['feed-tip']||0;localStorage['feed-tip']=n<=0?9:n-1}catch{}if(n<=0){ask(true);setTimeout(ask,1500,false)}},1600);fb.addEventListener('click',feed);for(const[e,v]of[['pointerenter',1],['pointerleave',0],['focus',1],['blur',0]])fb.addEventListener(e,()=>pad.hot=v);

