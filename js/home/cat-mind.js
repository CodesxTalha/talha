// The guy's hands, and how Nori makes up his mind.
/* ───────── the guy's side of things ───────── */
const mood=a=>{guy.state=a;guy.t=0};
function bump(k){guy.jv+=5*k;mood('look');if(Math.random()<.5)say('guy',pick(['oof','hey!','haha']),.9)}
/* His hands do three things: type, lift the cup, or wait while somebody sits on the keys. */
function handGoal(i,ty){                                       // → [what, wrist, pointing, elbow, how fast]
  const g=guy,k=i?-1:1,near=i===1,elb=norm(gDir(-.3,-.7,k*.8));
  if(g.state==='sip'&&near){const s=norm(gDir(-.45,0,.9)),q=add([mug.x,mug.h+6.4*SG,mug.z],s,10.6*SG),d=norm(gDir(.75,.05,-.45));return['sip',add(q,d,-4*SG),d,norm(gDir(-.2,-.6,-.8)),9]}
  if(cat.state==='keys'&&cat.d.sat&&cat.t<5)return['wait',gAt(97,5,k*27),null,elb,7];
  return['type',gAt(101+sin(now*16+i*2)*.7*ty,6.4+max(0,sin(now*18+i*3))*1.5*ty,k*8+sin(now*7+i)*1.1*ty),null,elb,9];
}
function sip(){const g=guy,t=g.t,a=smooth(.7,1.5,t)*(1-smooth(2.9,3.8,t)),m=mug,A=gAt(...[m.home[0],0,m.home[1]]),q=m.grab||(m.grab=[m.x,0,m.z]),p=mix3(t<2.4?[q[0],0,q[2]]:A,gAt(104,19,-11),a);p[1]+=sin(min(1,a)*PI)*3*SG;if(t<.7||t>3.8){m.by=null;m.h=0;return}m.by=guy;m.x=p[0];m.h=p[1];m.z=p[2];m.lift=smooth(1.6,2,t)*(1-smooth(2.5,2.9,t))}
function hands(h,ty){const g=guy;g.hand||=[0,1].map(i=>({k:'',p:null,o:[0,0,0],d:[0,0,1],w:0,pole:norm(gDir(-.3,-.7,(i?-1:1)*.8))}));
  g.hand.forEach((H,i)=>{const[k,t,d,pole,sp]=handGoal(i,ty);if(k!==H.k){H.o=H.p?sub(H.p,t):[0,0,0];H.k=k}const f=exp(-h*sp);H.o=H.o.map(n=>n*f);H.p=add(t,H.o);H.w+=((d?1:0)-H.w)*(1-exp(-h*8));if(d)H.d=norm(mix3(H.d,d,1-exp(-h*14)));H.pole=norm(mix3(H.pole,pole,1-exp(-h*5)));g.hp[i]=H.p})}
const HUE=['#7fd1ff','#ffd479','#ff9e8a','#b7f08c','#d5b8ff','#e9edf5'];
function type(h){                                              // the little code on his screen
  const g=guy;g.key=(g.key||0)-h;if(g.key>0)return;const paws=cat.state==='keys'&&cat.d.sat&&cat.t<2.8;if(!paws&&(g.state!=='type'||g.phi>.3))return;g.key=paws?.05:rand(.1,.22);let l=g.lines.at(-1);const len=l?l.w.reduce((a,b)=>a+b[0]+3,0)+l.in:999;
  if(!l||len>(paws?100:l.max)){g.lines.push(l={in:paws?0:pick([0,8,8,16]),w:[],max:rand(34,92)});if(g.lines.length>8)g.lines.shift()}if(paws){const f=l.w[0];f?f[0]+=5:l.w.push([5,'#ff9e8a'])}else{const w=l.w.at(-1);w&&w[0]<w[2]?w[0]+=3:l.w.push([3,pick(HUE),rand(8,26)])}drawScreen()}
function drawScreen(to=screen){const c=to.getContext('2d');c.fillStyle='#e2e6e5';c.fillRect(0,0,128,96);c.fillStyle='#565e6b';for(let r=0;r<4;r++)for(let i=0;i<12;i++){if(r===3&&i>2&&i<9){if(i===3)c.fillRect(8+27.9,8+r*11.4,53,9);continue}c.fillRect(8+i*9.3,8+r*11.4,7.6,9)}c.fillStyle='#cdd3d3';c.fillRect(42,62,44,26);
  c.fillStyle='#262b38';c.fillRect(128,0,128,96);c.fillStyle='#1b2238';c.fillRect(133,5,118,86);c.fillStyle='#2b3452';c.fillRect(133,5,118,9);guy.lines.forEach((l,i)=>{let x=139+l.in;for(const[w,k]of l.w){c.fillStyle=k;c.fillRect(x,19+i*8.6,w,4.4);x+=w+3}});to.dirty=true}
function guyStep(h){                                           // he works. Now and then he looks up, or drinks his coffee
  const g=guy;g.t+=h;g.calls-=h;[g.jolt,g.jv]=spring(g.jolt,g.jv,0,170,.22,h);const[cu,cw]=gLocal(cat.x,cat.z),near=cu>20&&cu<125&&abs(cw)<62,aboard=cat.y>8*SG&&!cat.air&&!cat.up;let look=null;
  if(g.state==='type'){
    if(g.t>4&&!ball.gone&&ball.speed>200*S&&hypot(ball.x-g.head[0],ball.z-g.head[2])<120*S)mood('look');else if((g.dry=(g.dry??rand(9,16))-h)<0){g.dry=rand(26,48);const A=reachOf(1);if(hypot(mug.x-A[0],mug.z-A[2])<45*SG&&dist(cat,mug)>95*S&&dist(duck,mug)>70*S&&(ball.gone||dist(ball,mug)>70*S)){mug.grab=null;mood('sip')}}else if(g.calls<0){g.calls=rand(40,70);if(!near&&cat.mind.focus<.4&&cat.y<4){say('guy','psps',1.1);cat.mind.love=min(1,cat.mind.love+.35);mood('look')}}}
  else if(g.state==='look'){look=near||aboard?cat.head:!ball.gone&&hypot(ball.x-g.head[0],ball.z-g.head[2])<240*S?[ball.x,ball.h,ball.z]:cat.head;if(g.t>1.9)mood('type')}
  else if(g.state==='sip'){look=[mug.x,mug.h+10*SG,mug.z];sip();if(g.t>4.3){mug.grab=null;mug.lift=0;mood('type')}}
  g.kick+=((g.state==='type'?1:.3)-g.kick)*min(1,h*2);const ty=g.state==='type'?1:0;hands(h,ty);
  /* head: always on the neck, never past what a neck can do */
  const F0=norm(gDir(.9,-.43,0));let t=F0;if(look){t=norm(sub(look,g.head));const a=Math.acos(clamp(dot(t,F0),-1,1));if(a>1.05)t=norm(mix3(F0,t,1.05/a))}else if(ty)t=norm(add(F0,[0,sin(now*4.2)*.03,0]));g.F=norm(mix3(g.F,t,1-exp(-h*5.5)));type(h);
}

/* ───────── what Nori feels, and how he makes up his mind ─────────
   Needs drift on their own and shift with what happens. A few times a second every idea is scored against them,
   recent ideas count for less, and he takes one of the best few. Nothing here is a script. */
const idle=(s=2.2)=>ptr.still>s||fine&&!mine,nope={};              // nobody is holding the ball just now
const mind=cat.mind={energy:.85,play:.75,love:.35,hunger:.3,thirst:.25,itch:.2,curious:.6,social:.5,focus:.5,fun:1,over:0,bored:0,frus:0,why:''},seen={};
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),angTo=(a,b)=>atan2(b.z-a.z,b.x-a.x),duckFree=()=>duck.water<.4&&['graze','follow','preen','bob','march','flutter'].includes(duck.state)&&!duck.in&&!duck.air;
const WANT={
  chase:m=>ball.gone?0:(.15+.85*m.play)*m.focus*(.5+.5*m.energy)*.8*(now<(cat.wet||0)&&pondD(ball.x,ball.z)<1.04?.15:1)*(now<m.over?.12:1),   // not going in after it twice
  ambush:m=>ball.gone||m.focus<.3?0:.45*m.play*m.focus+.4*min(1,m.frus),
  sulk:m=>m.frus>1?.95:0,
  beg:m=>bowl.level<=0&&m.hunger>.72?m.hunger*.95:0,
  drink:m=>m.thirst>.5?m.thirst*.85:0,
  greet:m=>duckFree()?.62*m.social:0,
  tag:m=>duckFree()?.62*m.play*m.energy:0,
  nap:m=>m.energy<.5?1.35*(1-m.energy):.22*(1-m.energy),
  perch:m=>.14+.42*m.love,
  yarn:m=>yarn.cool>now?0:.34+.5*m.play+(duckFree()?.16:0),
  cup:m=>mug.cool<0&&cat.y<4&&!mug.by?.25+.4*m.curious:0,
  box:m=>box.duck?0:.3+.42*m.curious,
  stroll:m=>duckFree()&&cat.y<4?.2+.5*m.social:0,
  keys:m=>.12+.36*m.curious,
  race:m=>m.energy>.55?.5*m.play*m.energy+.12:0,
  groom:m=>.1+.85*m.itch,
  butterfly:m=>hypot(bf.x-cat.x,bf.z-cat.z)<420*S?.2+.6*m.curious:.1,
  gift:m=>fl.grow>=1?.16+.3*m.love:0,
  watchDuck:m=>duck.water>.5?.2+.35*m.curious:0,
  soccer:m=>ball.gone||!idle(5)||pondD(ball.x,ball.z)<1.05?0:now<m.over?0:.12+.3*m.play,
  skate:m=>board.cool>now||board.goal||cat.y>4?0:.26+.42*m.play*m.energy+.12*m.curious,
  heave:m=>(box.cool||0)>now||cat.y>4||drag?0:.2+.34*m.play+.12*m.curious,
  stump:m=>duck.up===stump?0:.22+.5*m.itch+.2*m.curious,
  sit:()=>.12,
};
/* games tire him; and the two things a visitor should see (a cuddle on Talha, the push at the cup) are booked, not left to luck */
const PLAY=new Set(['chase','kick','hug','snatch','soccer','ambush','pounce','wiggle','skate','yarn','yarnHug','box','heave','race','tag','butterfly','stump','tease','keys']);
const shows={n:0,in:1+floor(Math.random()*2)};let games=0,longAt=1+floor(Math.random()*3);
const booked=k=>{if((shows.n%2?'cup':'perch')===k){shows.n++;shows.in=shows.n<2?1+floor(rand(2)):5+floor(rand(4))}};   // it counts once it has really happened
function decide(){
  if(shows.in<=0){const k=shows.n%2?'cup':'perch';if(k==='perch'||mug.cool<0&&!mug.by){seen[k]=now;mind.why='booked '+k;return k}}
  shows.in--;
  const c=Object.keys(WANT).map(k=>[k,(nope[k]>now?0:1)*WANT[k](mind)*(k==='chase'?1:1-.8*exp(-(now-(seen[k]??-99))/26))*rand(.85,1.15)]).sort((a,b)=>b[1]-a[1]).slice(0,3),w=c.map(q=>q[1]**3);let r=rand(w[0]+w[1]+w[2]),i=0;while(i<2&&(r-=w[i])>0)i++;
  seen[c[i][0]]=now;mind.why=c.map(q=>q[0]+' '+q[1].toFixed(2)).join(' · ');return c[i][0];
}
const HOLD={off:.3,heave:.9,cup:.85,skate:.95,stump:.66,tease:.9,beg:.8,yarn:.72,yarnHug:.8,box:.72,stroll:.6,butterfly:.5,gift:.7,race:.6,dip:1.4,shore:1.4,nap:.8,perch:1.2,rest:1.6,keys:.6,sulk:1.2,groom:.45,yum:.6,shadow:.7,tag:.6,fleeDuck:2,lost:.2,sit:.15,greet:.55,drink:.7,watchDuck:.35};   // how much it takes to pull him away
const FREE=new Set(['rest','sit','off','heave','groom','stretch','race','greet','tag','wiggle','nap','perch','keys','lost','shore','dip','daze','shadow','nibbled','boop','pet','beg','drink','butterfly','gift','yarn','yarnHug','cup','tiptoe','box','stroll','watchDuck','sulk','ambush','fleeDuck','chase','skate','stump','tease']);
const HEARD={greet:['trill'],gift:['trill'],tag:['trill',.8],chase:['trill',.85],bring:['trill'],nab:['chirp'],wiggle:['chirp',.5],pounce:['mew',.6],beg:['call'],sniff:['meow'],sulk:['ask'],lost:['ask'],butterfly:['chirp'],shadow:['chirp'],watchDuck:['ask',.6],
  keys:['purr'],yarnHug:['purr',.7],box:['trill',.7],stretch:['mew',.7],nibbled:['mew'],boop:['trill'],daze:['mew'],fleeDuck:['call'],yum:['trill']},
  DHEARD={flee:['excited'],charge:['excited',.7],fetch:['quack',.8],nudge:['quack',.5],ballrun:['quack',.6],booped:['quack'],press:['quack2',.7],ride:['quack2',.7],podium:['quack2'],peekbox:['mutter'],yarn:['mutter',.6],parade:['quack2',.6]};
const go=(s,d={})=>{if(s!==cat.state&&HEARD[s])snd(...HEARD[s]);if(PLAY.has(s))cat.tired=true;if(ball.caught&&s!=='hug')ball.caught=false;if(yarn.caught&&s!=='yarnHug')yarn.caught=false;cat.state=s;cat.t=0;cat.d=d},next=()=>{if(onWords(cat))return go('off');if(!cat.tired)return go(decide());cat.tired=false;const long=++games>=longAt;if(long){games=0;longAt=1+floor(Math.random()*3)}go('rest',{long,T:long?rand(14,22):rand(4,7)})};
function feel(dt){
  const m=mind,s=cat.state,sp=hypot(cat.vx,cat.vz)/S,rest=['nap','perch'].includes(s)&&cat.t>2||cat.d.sleep,b=ball,up=(k,v)=>m[k]=clamp(m[k]+v*dt,0,1);
  up('energy',rest?.042:s==='sit'||s==='sulk'?.01:-.006-.017*min(1.3,sp/300));if(['chase','kick','hug','snatch','soccer'].includes(s)){m.fun-=dt/9;if(m.fun<0){m.fun=1;m.over=now+rand(35,60)}}else m.fun=min(1,m.fun+dt/40);if(ptr.shake>.9)m.over=0;   // shake it at him and he's back
  up('play',rest?.02:.011);up('love',rest||s==='pet'?-.05:.0085);up('hunger',.0062);up('thirst',.0055);up('itch',.0085);up('curious',.012);up('social',s==='greet'||s==='nap'?-.08:.009);
  if(b.gone||b.caught&&m.fun>.1){m.focus*=exp(-dt*(b.gone?1.2:0));m.bored*=exp(-dt*.1);return}
  const mv=min(1,b.speed/(380*S)),close=exp(-dist(cat,b)/(420*S)),pull=mv*.95+ptr.shake*.5+close*.22;m.focus=clamp(m.focus+(pull*1.7*(1-m.focus)*(1-m.bored*.7)-(mv<.05?.17:.035)*m.focus-m.bored*.06)*dt,0,1);
  m.bored=clamp(m.bored+(s==='chase'?.02:-.045)*dt,0,1);if(s==='chase'&&b.held&&b.speed>150*S&&dist(cat,b)>90*S)m.frus+=dt*.085;else m.frus=max(0,m.frus-dt*.05);
}
const done=k=>{yarn.cool=now+rand(12,20);next()};
function batYarn(e,to){                                        // roll it: to somebody, or just away
  const y=yarn,f=angTo(e,y);let a=f+clamp(wrap((to?angTo(y,to):f+rand(-1,1))-f),-1.35,1.35),l=to?max(60*S,dist(y,to)-34*S):rand(150,320)*S;
  for(let i=0;i<9;i++){const b=a+(i%2?1:-1)*Math.ceil(i/2)*.35,k=max(70*S,l*(1-i*.06));if(abs(wrap(b-f))<1.7&&clear(y.x+cos(b)*k,y.z+sin(b)*k,20)){a=b;l=k;break}}const v=l*1.9;y.vx=cos(a)*v;y.vz=sin(a)*v;y.vh=60*S;puff('grass',[y.x,2,y.z],2,{s:40,up:50})}
const RUN=430,TROT=190,WALK=84;
function boot(tx,tz,pw=1){knockSnd(.3);const b=ball,dx=tx-b.x,dz=tz-b.z,d=hypot(dx,dz)||1,t=clamp(d/(760*S),.42,.95)/pw,v=d/(t*1.75);b.held=false;b.caught=false;b.grace=.8;b.vx=dx/d*v;b.vz=dz/d*v;b.vh=t*760*S*.74;b.h+=1;b.on=null;b.loose=now+.3;b.sq=.8;ptr.tug=0;puff('grass',[b.x,b.h,b.z],6,{s:90,up:120,vx:dx/d*70*S,vz:dz/d*70*S})}
const open=(x,z)=>x>46*S&&x<W-46*S&&z>ZT+24*S&&z<ZB-22*S&&OBS.every(o=>sdf(o,x,z)>28*S);
const aim=(e,w=2)=>{                                            // somewhere far, but never back through whoever is hitting it
  if(ball.x<90*S||ball.x>W-90*S||ball.z>ZB-70*S)return[W*rand(.35,.65),lerp(ZT,ZB,rand(.35,.65))];   // out of the corner
  let b=null,m=-1e9;for(let i=0;i<30;i++){const a=e.yaw+rand(-w,w),r=rand(220,950)*S,x=ball.x+cos(a)*r,z=ball.z+sin(a)*r;if(!open(x,z))continue;const s=r/S*.5+(ball.x<W*.5===x>W*.5?260:0)-abs(wrap(a-e.yaw))*70+rand(140);if(s>m){m=s;b=[x,z]}}return b||[clamp(ball.x+cos(e.yaw)*160*S,40*S,W-40*S),clamp(ball.z+sin(e.yaw)*160*S,ZT,ZB)]};
const short=(o,k)=>{const a=angTo(ball,o);return[o.x-cos(a)*k*S,o.z-sin(a)*k*S]};
const farSide=()=>{for(let i=0;i<30;i++){const x=(ball.x<W*.5?rand(.55,.95):rand(.05,.45))*W,z=rand(ZT,ZB);if(open(x,z))return[x,z]}return[W*.5,ZB-60*S]};
const offWords=(x,z)=>open(x,z)&&(x>HX+20*S||z*K>HY+30*S);               // not across the headline
const spot=(e,r)=>{for(let i=0;i<30;i++){const a=rand(TAU),x=e.x+cos(a)*r,z=e.z+sin(a)*r;if(offWords(x,z))return{x,z}}return{x:W*.5,z:ZB*.72}};
const stop=()=>{cat.wx=cat.wz=0},headUp=(y,k=0)=>add(cat.head,[k*S,y*S,0]),hearts=(n,o)=>puff('heart',headUp(20),n,{s:14,up:42,life:1.6,...o});
const toward=a=>{cat.fy+=wrap(a-cat.fy)*.12};
const onWords=e=>e.x<HX+16*S&&e.z*K<HY+18*S;                     // nobody settles down on top of the text
const keepPaws=(b,t)=>{const r=b.r/S,q=t%1.5;stop();cat.back=true;toward(clamp(wrap(cat.yaw),.45,PI-.45));pose('sit',{pup:1,cx:5,cy:39,px:-15,hx:9,hy:20,smile:t>1.1?1:0,hroll:sin(t*2.2)*.09,tL:.1});cat.swish=1.7;const lift=q>.9&&q<1.3?sin((q-.9)/.4*PI)*7:0;for(const i of[0,1])paw(i,GRIP(r)-3,r*2.33+1.7+(i===floor(t/1.5)%2?lift:0),i?-5.5:5.5,smooth(0,.14,t));t%3<1.7?lookMe():lookAt(b.x,b.r,b.z);spin(0,0,sin(t*3)*.012,b)};
const asleep=(d,k)=>{if(!d.cs)cat.cs=d.cs=cos(cat.yaw)>0?1:-1;const s=d.cs;cat.back=true;toward(s>0?.06:PI-.06);pose('curl',{lid:k>.8?0:1,hroll:-.1*s});cat.swish=.1;cat.fix=[PI/2+.42*s,.36+(k<.8?.3:0)]};   // round he goes, nose under tail
const A={
  /* ─ the ball ─ */
  chase(t){
    lookBall();const d=dist(cat,ball),a=angTo(cat,ball);T.pup=.85;T.earB=-.05;T.tA=.7;if(ball.gone)return next();if(t>1&&(mind.focus<.13||now<mind.over))return next();
    if(ball.h>8*SG&&ball.on===guy){                // it is on him, so up he goes
      const[u]=gLocal(ball.x,ball.z);if(cat.y<8*SG||cat.hop)return void travel(...gSpot(clamp(u,-40,60),0),RUN);const[cu]=gLocal(cat.x,cat.z);goTo(cat,...gSpot(clamp(u+(cu<u?-1:1)*30,-16,62),0),170,7);if(d<66*S){cat.fy=a;if(cat.cool<=0)go('kick',{i:floor(rand(2))})}return}
    if(inQuiet(ball.x,ball.z)&&!ball.on){const w=gSpot(clamp(gLocal(ball.x,ball.z)[0],100,140),-94);if(travel(w[0],w[1],TROT,16)){stop();cat.fy=a;pose('crouch',{pup:1,tilt:.2,wob:sin(t*20)*2});cat.swish=1.5}return}
    if(pondD(ball.x,ball.z)<1.02&&ball.h<20*S)return go('shore');const lead=clamp(d/900,0,.24),x=ball.x+ball.vx*lead,z=ball.z+ball.vz*lead,gap=44*S;
    if(d>56*S||ball.h>34*S||cat.y>8*SG)travel(x-cos(a)*gap,z-sin(a)*gap,d>200*S?RUN:d>105*S?300:TROT,7);
    else{stop();cat.fy=a;if(d<26*S){cat.back=true;cat.wx=-cos(a)*90*S;cat.wz=-sin(a)*90*S}if(cat.cool<=0&&abs(wrap(a-cat.yaw))<.7&&hypot(cat.vx,cat.vz)<230*S&&ball.h<30*S)return go(ball.speed<230*S&&Math.random()<.3&&cat.kicks>0?'hug':'kick',{i:floor(rand(2))})}
    if(cat.hop)return;if(d>115*S&&d<215*S&&ball.speed<24*S&&t>.35&&cat.cool<=0&&cat.y<4&&Math.random()<.035)return go('wiggle');if(ball.h>40*S&&ball.h<120*S&&d<95*S&&cat.cool<=0&&cat.y<4)go('snatch');
  },
  kick(t){
    const d=cat.d,s=d.i?-1:1;stop();cat.fy=angTo(cat,ball);lookBall();T.pup=1;T.tilt=.45;
    if(t<.13){const k=smooth(0,.11,t);paw(d.i,lerp(24,6,k),lerp(0,20,k),s*13,k);Object.assign(T,{px:-29,cx:18,cy:43,py:32,hx:11,hy:21,tA:1.2})}
    else if(t<.24){const k=(t-.13)/.11;paw(d.i,lerp(6,60,k),lerp(20,10,sin(k*PI))+k*8,s*lerp(13,-3,k),1);Object.assign(T,{px:-21,cx:28,cy:40,py:40,hx:9,hy:21});
      if(k>.5&&!d.hit&&!ball.gone&&dist(cat,ball)<78*S){d.hit=1;cat.kicks++;mind.play=max(0,mind.play-.035);mind.bored=min(1,mind.bored+.07);mind.frus=0;const pass=idle()&&duckFree()&&dist(duck,ball)>140*S&&abs(wrap(angTo(ball,duck)-cat.yaw))<2&&Math.random()<.75,[x,z]=pass?short(duck,56):aim(cat);if(pass)dgo('ballrun');boot(x,z,pass?.8:1)}}
    else if(t<.46){const k=smooth(.24,.46,t);paw(d.i,lerp(50,26,k),lerp(26,0,k),s*lerp(-3,9,k),1-k*k);T.cy=43;T.hx=12;T.hy=21;T.tA=1.15}
    else{cat.cool=.35;mind.focus=max(mind.focus,.5);WANT.chase(mind)>.3?go('chase'):next()}
  },
  wiggle(t){const o=cat.d.duck?duck:cat.d.bf?bf:cat.d.yn?yarn:ball;stop();lookAt(o.x,o===bf?bf.y:8*S,o.z);cat.fy=angTo(cat,o);pose('crouch',{pup:1,tilt:.35,py:27,wob:sin(t*24)*4.4*smooth(.2,.5,t)});cat.swish=1.9;if(o===ball&&(ball.gone||dist(cat,o)>270*S))return next();if(t>(cat.d.T||(cat.d.T=rand(.75,1.2))))go('pounce',{...cat.d,x:o.x-cos(cat.fy)*24*S,z:o.z-sin(cat.fy)*24*S})},
  pounce(t){
    const d=cat.d,o=d.duck?duck:d.bf?bf:d.yn?yarn:ball;if(!d.up){d.up=1;[d.x,d.z]=reach(cat,d.x,d.z);cat.fy=atan2(d.z-cat.z,d.x-cat.x);leap(cat,d.x,d.z,clamp(hypot(d.x-cat.x,d.z-cat.z)/S*.27,20,d.bf?74:56))}lookAt(o.x,o===bf?bf.y:8*S,o.z);const up=cat.vy>0;pose(up?'air':'tuck',{pitch:up?.32:-.34,pup:1,tilt:.3,tA:up?.05:1.1});if(d.bf&&up){pose('rear',{pup:1,pitch:.2});cat.feet[0].t=[30,56,5];cat.feet[1].t=[30,56,-5]}
    if(d.duck&&t>.12&&duck.state!=='flee')dgo('flee');if(d.bf&&t>.1&&bf.near!==1){bf.near=1;bfFlee(cat,bf)}if(!cat.air&&t>.1){if(d.duck)go('tag',{run:1});else if(d.yn)dist(cat,yarn)<80*S?go('yarnHug',d):next();else if(d.bf)d.n&&Math.random()<.45?(mind.curious=.2,next()):go('butterfly',{n:(d.n||0)+1});else if(dist(cat,ball)<74*S&&!ball.gone)go(Math.random()<.6?'hug':'kick',{i:0});else next()}
  },
  snatch(t){lookBall();stop();cat.fy=angTo(cat,ball);if(!cat.d.up){cat.d.up=1;leap(cat,lerp(cat.x,ball.x,.6),lerp(cat.z,ball.z,.6),44)}pose('rear',{pup:1,mouth:.1});cat.feet[0].t=[30,60,7];cat.feet[1].t=[30,56,-7];if(!cat.d.hit&&!ball.gone&&!ball.caught&&dist(cat,ball)<58*S&&abs(ball.h-cat.y-36*S)<44*S){cat.d.hit=1;cat.kicks++;boot(...aim(cat),.9)}if(!cat.air&&t>.15){cat.cool=.4;go('chase')}},
  hug(t){                                                      // got it: he sits down behind it with both paws on top
    const d=cat.d;if(!d.on){d.on=1;ball.caught=true;ball.held=false;ptr.tug=0;d.T=onWords(cat)?.35:rand(1.8,3);mind.play=max(0,mind.play-.08);mind.frus=0}keepPaws(ball,t);
    if(ptr.tug>190){ball.caught=false;grab();cat.cool=.5;mind.focus=1;return go('chase')}if(t>d.T){ball.caught=false;boot(...aim(cat,1.6),.9);cat.cool=.4;mind.fun>.3?go('chase'):next()}},   // you can pull it free
  shore(t){if(ball.gone||pondD(ball.x,ball.z)>1.04)return go('chase');lookBall();const a=atan2((ball.z-pond.z)/pond.rz,(ball.x-pond.x)/pond.rx),q=pondR(a)*1.19,x=pond.x+cos(a)*pond.rx*q,z=pond.z+sin(a)*pond.rz*q;T.pup=.9;const there=travel(x,z,dist(cat,{x,z})>150*S?RUN*.8:TROT,16);if(duck.state!=='fetch'&&t>.5)dgo('fetch');if(there){cat.fy=angTo(cat,ball);go('dip')}},
  dip(t){                                                      // one careful paw, then regret
    if(ball.gone||pondD(ball.x,ball.z)>1.04)return go('chase');stop();cat.fy=angTo(cat,ball);lookBall();const p=t%3.4;
    if(p<1.5){pose('crouch',{py:26,cy:22,hx:21,hy:12,pup:.8});paw(0,40+sin(p*7)*5,4+max(0,sin(p*7))*7,5,smooth(.1,.4,p)*(1-smooth(1.3,1.5,p)));if(p>.5&&!cat.d.r){cat.d.r=1;const q=place(cat,48,0,5);if(pondD(q[0],q[2])<1.05){ring(q[0],q[2],3,34);puff('drop',[q[0],2,q[2]],3,{s:26,up:50})}}}
    else if(p<2.2){cat.d.r=0;mind.itch=1;pose('stand',{lid:0,earB:.5});paw(0,28,17+sin(p*60)*3,10,1);lookMe();T.nod=-.3;if(Math.random()<.3)puff('drop',[cat.feet[0].x,12*S,cat.feet[0].z],1,{s:60,up:40})}else{pose('sit');cat.swish=1.8;if(p>2.7&&p<3.1)T.mouth=.6}if(t>5){cat.wet=now+rand(6,11);mind.focus*=.4;return next()}if(dist(cat,ball)>230*S)go('shore');
  },
  ambush(t){                                                   // hides behind the guy until you come close
    const d=cat.d;if(ball.gone)return next();lookBall();T.pup=1;if(!d.p){const w=gLocal(ball.x,ball.z)[1]>0?-1:1,q=gSpot(rand(4,44),w*(wide(20)+20));d.p={x:q[0],z:q[1]}}if(!d.on){T.earB=.2;if(travel(d.p.x,d.p.z,RUN*.9,10))d.on=t;if(t>6)next();return}
    stop();cat.fy=angTo(cat,ball);const k=t-d.on,near=dist(cat,ball)<270*S;pose('crouch',{pup:1,earB:.35,hy:near?15:9,py:26,wob:near?sin(t*24)*4:0});cat.swish=near?1.8:.3;if(k>.7&&near&&ball.speed>20*S||k>4){mind.focus=1;mind.frus=0;go('chase')}},
  sulk(t){stop();toward(-PI/2-.3);pose('sit',{earB:.3});cat.swish=2.4;lookAt(cat.x-60*S,30*S,cat.z-300*S);if(t>2&&t<2.7)lookBall();mind.frus=max(0,mind.frus-.004);if(t>4.2){mind.frus=.5;go(ball.gone?decide():'ambush')}},   // fine, keep your ball
  /* ─ Mochi ─ */
  greet(t){                                                    // nose to bill, slow blink, cheek rub
    const d=cat.d;if(duck.water>.4||t>13)return next();if(!d.near){if(duck.state!=='bob')dgo('bob');lookAt(...duck.head);T.tA=1.45;const q=d.q||(d.q=cat.x<duck.x?-1:1);if(travel(duck.x+q*72*S,duck.z+5*S,WALK*1.6,8)){d.near=1;cat.t=0}return}
    stop();cat.fy=angTo(cat,duck);lookAt(...duck.head);T.tA=1.45;T.tC=.09;if(duck.state!=='bob')dgo('bob');
    if(t<1)T.hx=15+smooth(.2,.7,t)*5;else if(t<2.4)T.lid=t>1.2&&t<2?0:1;else if(t<4.6){const k=t-2.4;T.hx=22;T.hroll=sin(k*4.4)*.4;T.smile=1;T.hz=sin(k*4.4)*6;T.hy=16;cat.look=[lerp(cat.x,duck.x,.6),30*S,cat.z+60*S];if(!d.h&&k>.5){d.h=1;hearts(3,{dly:.22})}}
    else{duck.mind.love=1;dgo('follow');mind.energy<.5?go('nap'):next()}},
  tag(t){                                                      // a joke hunt: stalk, pounce, chase, and then she turns round
    const d=dist(cat,duck),a=angTo(cat,duck);lookAt(...duck.head);if(!cat.d.run){if(duck.water>.4||t>6)return next();pose('crouch',{pup:1,tilt:.35});cat.swish=1;if(d>150*S)travel(duck.x-cos(a)*120*S,duck.z-sin(a)*120*S,d>300*S?TROT:WALK*1.2,6);else{stop();go('wiggle',{duck:1})}return}
    T.pup=.9;if(duck.state!=='flee'&&duck.state!=='charge')dgo('flee');travel(duck.x-cos(a)*64*S,duck.z-sin(a)*64*S,215,10);if(t>2.4||d<60*S&&t>1.1){dgo('charge');go('fleeDuck')}},
  fleeDuck(t){                                                 // small duck, big opinions: the guy's back is the safe place
    const d=cat.d;if(t<.3){stop();cat.fy=angTo(cat,duck);lookAt(...duck.head);pose('crouch',{cy:26,hx:10,hy:17,pup:1,earB:.7,puff:.8});return}T.earB=.55;T.pup=1;if(!d.p){const[x,z]=gSpot(30,0),near=dist(cat,{x,z})<600*S;d.p=near?{x,z,g:1}:spot(cat,240*S)}lookAt(d.p.x,20*S,d.p.z);
    const r=travel(d.p.x,d.p.z,340,26);if(d.p.g&&cat.y>8*SG&&!cat.air&&!cat.hop){dgo('scold');return go('perch',{up:1,look:1})}if(r||t>5){dgo('scold');go('sit',{look:1})}},
  nibbled(t){stop();pose(cat.y>4?'loaf':'sit',{earB:.45*smooth(0,.1,t),tL:.05});if(t<.5)lookMe();else lookAt(...duck.head);cat.swish=2.4;if(t>1.2){const r=Math.random();if(r<.4){dgo('flee');go('tag',{run:1})}else if(r<.75){cat.fy=angTo(cat,duck);go('boop')}else{dgo('graze');next()}}},
  boop(t){stop();cat.fy=angTo(cat,duck);lookAt(...duck.head);pose('sit',{pup:.9});if(t>.4&&t<.85){paw(0,44,38,2,smooth(.4,.55,t)*(1-smooth(.7,.85,t)));if(t>.52&&!cat.d.b){cat.d.b=1;dgo('booped')}}if(t>1.7)next()},
  watchDuck(t){if(duck.water<.4||t>9)return next();const a=atan2((duck.z-pond.z)/pond.rz,(duck.x-pond.x)/pond.rx),q=pondR(a)*1.2,p={x:pond.x+cos(a)*pond.rx*q,z:pond.z+sin(a)*pond.rz*q};lookAt(...duck.head);if(!cat.d.on){if(travel(p.x,p.z,TROT,18))cat.d.on=1;return}stop();cat.fy=angTo(cat,duck);pose('sit',{pup:.8});cat.swish=1.2},
  nap(t){                                                      // turns round once, curls up, and is gone. Mochi usually turns up
    const d=cat.d;if(!d.p){const q=Math.random();d.p=q<.35?(p=>({x:p[0],z:p[1]}))(gSpot(12,-50)):q<.6&&duckFree()?{x:cat.x,z:cat.z}:spot(cat,140*S)}if(!d.on){lookAt(d.p.x,0,d.p.z);T.lid=.9;T.hy=14;if(cat.y>8*SG?travel(...gSpot(12,-50),WALK,10):travel(d.p.x,d.p.z,WALK,10)||t>7){d.on=t;d.y=cat.yaw}return}const k=t-d.on;stop();
    if(k<1.3){cat.fy=d.y+k*2.6;pose('crouch',{tL:.2,tA:.1});return}asleep(d,k-1.3);if(k>2.4)d.sleep=1;if(k>2&&!d.s&&duckFree()&&cat.y<4){d.s=1;dgo('snuggle')}if(k>3&&k%1.8<.02)puff('z',headUp(16,8),1,{s:4,up:30,life:2.4,w:1,r:1.3});if(k>13&&mind.energy>.86||k>26){if(duck.state==='snuggle')dgo('bob');go('stretch')}},
  /* ─ the guy ─ */
  perch(t){                                                    // up on his back for a knead and a loaf
    const d=cat.d;if(!d.up){const[x,z]=gSpot(32,0);lookAt(...guy.head);T.tA=1.4;T.tC=.08;travel(x,z,WALK*2,8);if(cat.y>8*SG&&!cat.air&&!cat.hop){d.up=1;cat.t=0;booked('perch');snd('purr')}else if(t>12)next();return}
    const[x,z]=gSpot(34,3);cat.back=true;cat.wx=(x-cat.x)*3;cat.wz=(z-cat.z)*3;toward(1.15);cat.quick=.16;if(d.look&&t<3){pose('loaf',{pup:.9,hy:18});lookAt(...duck.head);return}
    if(t<4.5){pose('stand',{py:28,cy:26,hy:17,smile:t>.7?1:0});const k=t*6.2;paw(0,24,max(0,sin(k))*8,8,1);paw(1,24,max(0,-sin(k))*8,-8,1);lookMe();T.nod=sin(k)*.05;if(t>1.2&&t%1.4<.02)hearts(1);if(t%.5<.02)guy.jv+=.5}
    else{pose('loaf',{lid:t>7?0:1});lookMe();cat.swish=.4;if(mind.love<.12||t>16)next()}},
  keys(t){                                                     // the laptop is warm and in use, so it is his
    const d=cat.d;if(!d.on){lookAt(...gAt(112,8,0));if(travel(...gSpot(112,68),TROT,9)){d.on=1;cat.t=0;cat.hop={t:0,to:gSpot(112,31),up:14}}else if(t>12)next();return}
    if(cat.hop||cat.air)return;const[x,z]=gSpot(112,31);if(t<8){d.sat=1;cat.back=true;cat.wx=(x-cat.x)*4;cat.wz=(z-cat.z)*4;toward(atan2(-cos(guy.yaw),sin(guy.yaw)));pose('sit',{tL:.12,sw:4,hw:6,smile:t>3&&t<6?1:0});const k=t*7,ty=t>.7&&t<2.6;for(const i of[0,1])paw(i,19,3+(ty?max(0,sin(k+i*PI))*7:0),i?-6:6,1);t%5<3.4?lookMe():lookAt(...guy.head);if(t>.9&&!d.s2){d.s2=1;say('cat','jjjjjj',1.1)}if(t>2.8&&!d.h){d.h=1;hearts(3,{dly:.3})}}else if(!d.off){d.off=1;d.sat=0;mind.curious=.2;cat.hop={t:0,to:gSpot(112,74),up:12}}else next()},
  gift(t){                                                     // picks a flower and brings it to a friend
    const d=cat.d;if(!d.got){lookAt(fl.x,6*S,fl.z);const a=angTo(cat,fl);if(travel(fl.x-cos(a)*44*S,fl.z-sin(a)*44*S,TROT*.8,6)){stop();cat.fy=a;d.k=(d.k||0)+1;pose('eat');if(d.k>32){d.got=1;fl.held=true;d.to=Math.random()<.5&&duckFree()?'duck':'guy';cat.t=0}}if(t>10)next();return}
    T.tA=1.5;T.tC=.09;T.hy=22;const p=d.to==='duck'?{x:duck.x+(cat.x<duck.x?-1:1)*70*S,z:duck.z+4*S}:(()=>{const q=gSpot(84,(gLocal(cat.x,cat.z)[1]<0?-1:1)*40);return{x:q[0],z:q[1]}})(),h=d.to==='duck'?duck.head:guy.head;lookAt(...h);if(!d.dn){if(d.to==='duck'&&duck.state!=='bob')dgo('bob');if(travel(p.x,p.z,WALK*1.7,9)||t>12)d.dn=t;return}
    stop();cat.fy=atan2(h[2]-cat.z,h[0]-cat.x);const k=t-d.dn;if(k<.5)pose('eat');else{if(fl.held){fl.held=false;fl.give=5}pose('sit',{smile:k>.9?1:0});lookMe();if(!d.h){d.h=1;hearts(4,{dly:.15});if(d.to==='guy')mood('look');mind.love=max(0,mind.love-.2)}}if(k>2.6)next()},
  /* ─ the cup: on tiptoe, one paw, and a look at Talha before every push ─ */
  cup(t){
    const d=cat.d,U=mug.home[0],W0=mug.home[1];cat.gentle=true;const[mu,mw]=gLocal(mug.x,mug.z);if(mug.by)return next();
    if(!d.on){if(!d.s)d.s=hypot(mu-U,mw-W0)>8?1:-1;lookAt(mug.x,8*SG,mug.z);T.tA=1.1;T.pup=.85;T.earB=-.05;const far=!inQuiet(cat.x,cat.z,8);if(travel(...gSpot(mu+31,mw+d.s*-6),far?WALK*1.2:46,7)){d.on=1;cat.t=0;d.n=0}else if(t>16)next();return}   // d.s: +1 brings it home, −1 moves it aside
    cat.back=true;const[x,z]=gSpot(mu+31,mw+d.s*-6);if(d.n===0||d.k>1.5){cat.wx=(x-cat.x)*3;cat.wz=(z-cat.z)*3}else stop();toward(guy.yaw+PI);pose('sit',{pup:.8,cy:34,hx:11});cat.swish=.5;d.k=(d.k||0)+cat.dt;
    if(d.n===0){d.k<.9?lookAt(mug.x,8*SG,mug.z):lookAt(...guy.head);if(d.k>1.8){d.n=1;d.k=0;booked('cup')}return}
    if(d.n<=3){const k=d.k,a=smooth(0,.45,k),b=smooth(.55,1.35,k),c=smooth(1.4,1.75,k),q=gDir(0,0,1),reach=gLocal(cat.x,cat.z);lookAt(mug.x,8*SG,mug.z);T.hroll=sin(k*2)*.08;
      if(!d.p)d.p=[mu,mw];const w=d.p[1]-d.s*(11.5-9*b),f=gAt(d.p[0]-1.5,7,w),L=[(f[0]-cat.x)/S,f[1]/S,(f[2]-cat.z)/S],cy=cos(cat.yaw),sy=sin(cat.yaw);paw(0,(L[0]*cy+L[2]*sy)/cat.kx,lerp(8,L[1]/cat.ky,a),(-L[0]*sy+L[2]*cy)/cat.kz,a*(1-c));
      if(k>1.9){d.p=null;d.k=0;d.n++;if(d.n===3&&d.s<0){mood('look');say('guy',pick(['Nori...','hey','I saw that']),1.1)}}else if(k>1.5)lookAt(...guy.head);return}
    lookMe();T.smile=d.k<1.4?1:0;if(!d.said){d.said=1;snd('hello')}T.hroll=.12;if(d.k>2){mug.cool=rand(40,70);mind.curious=.1;const p=gSpot(136,-100);go('tiptoe',{p})}},
  tiptoe(t){cat.gentle=true;T.tA=1.3;lookAt(cat.d.p[0],20*S,cat.d.p[1]);if(travel(...cat.d.p,56,10)||t>9)next()},
  /* ─ yarn, a box, and company ─ */
  yarn(t){                                                     // rolls it to Mochi, Mochi rolls it back; or he plays alone; it usually ends with the string
    const d=cat.d,y=yarn;if(!d.n){d.n=1;d.max=floor(rand(3,7));d.duo=duckFree()&&Math.random()<.85;y.turn='cat';if(d.duo)dgo('yarn')}if(d.duo&&!['yarn','string'].includes(duck.state))d.duo=false;lookAt(y.x,y.h+y.r,y.z);T.pup=.95;T.tA=.75;
    if(t>34)return done('yarn');const c=dist(cat,y),mine=!d.duo||y.turn==='cat';
    if(d.hit){const k=t-d.hit;stop();cat.fy=angTo(cat,y);if(k<.1)paw(d.i,lerp(24,8,k*10),lerp(0,16,k*10),(d.i?-1:1)*12,k*10);else if(k<.2){const q=(k-.1)*10;paw(d.i,lerp(8,54,q),lerp(16,9,q),(d.i?-1:1)*lerp(12,-2,q),1);if(q>.5&&!d.b){d.b=1;batYarn(cat,d.duo?duck:null)}}else if(k>.42){d.hit=0;d.b=0;d.n++;y.turn='duck';if(d.n>d.max)return d.duo&&Math.random()<.85?(dgo('string'),go('yarnHug',{chase:1})):go('wiggle',{yn:1,T:.7})}return}
    if(!mine){stop();cat.fy=angTo(cat,y);pose(c<150*S?'crouch':'sit',{pup:1,tilt:.2,wob:c<150*S?sin(t*22)*3:0});cat.swish=1.5;return}
    const[gx,gz]=beside(d,y,d.duo?angTo(duck,y):angTo(y,cat),43),sp=hypot(y.vx,y.vz)/S;if(sp>150&&c>90*S&&d.duo){stop();cat.fy=angTo(cat,y);pose('crouch',{pup:1,tilt:.3});return}
    if(travel(gx,gz,d.duo?240:300,9)||c<54*S&&abs(wrap(angTo(cat,y)-cat.yaw))<.8){stop();cat.fy=angTo(cat,y);if(abs(wrap(cat.fy-cat.yaw))<.6){d.hit=t;d.i=floor(rand(2))}}},
  yarnHug(t){                                                  // she runs off with the string, he runs after the ball, and it ends in a tug of war
    const d=cat.d,y=yarn;lookAt(y.x,y.h+y.r,y.z);T.pup=1;if(d.chase&&!d.on){if(t>16||duck.state!=='string')d.chase=0;
      else if(!duck.d.got){stop();cat.fy=angTo(cat,y);pose('crouch',{pup:1,tilt:.3,wob:sin(t*22)*3});return}      // she gets to pick it up first
      else{d.go??=t+rand(4.5,7);const a=angTo(cat,y),late=t>d.go,r=late?44:105;                                  // then he runs behind her for a while, and only then catches up
        if(dist(cat,y)>(late?60:r+10)*S){travel(y.x-cos(a)*r*S,y.z-sin(a)*r*S,late?280:175,8);return}if(!late){stop();cat.fy=a;return}}}
    if(!d.on){if(dist(cat,y)>92*S)return next();d.on=t;y.caught=true;d.T=rand(3,4.6)}const k=t-d.on;keepPaws(y,k);T.smile=k%2>1.4?1:0;
    if(k>d.T){y.caught=false;if(duck.state==='string'){dgo('flee');hearts(2)}yarn.cool=now+rand(14,24);mind.play=max(0,mind.play-.2);go('stretch')}},
  box(t){                                                      // if it fits, he sits. Then he hides in it, or sleeps in it
    const d=cat.d;if(!d.m){d.m=mind.energy<.45?'sleep':pick(['sit','hide','hide']);if(d.m==='sleep')d.sleep=0}lookAt(box.x,24*S,box.z);if(!cat.in){if(d.was||box.duck||t>12)return next();if(cat.hop||cat.air)return;const a=atan2(cat.z-box.z,cat.x-box.x);T.pup=.9;if(dist(cat,box)<104*S||travel(box.x+cos(a)*92*S,box.z+sin(a)*92*S,TROT,10)){stop();cat.fy=angTo(cat,box);if((d.w=(d.w||0)+cat.dt)>.45)cat.hop={t:0,to:[box.x,box.z],up:56}}return}
    if(cat.hop||cat.air)return;if(!d.was){d.was=t;d.T=d.m==='sleep'?rand(12,20):rand(6,10);if(duckFree()&&d.m!=='sleep')dgo('peekbox')}const k=t-d.was;cat.back=true;cat.wx=(box.x-cat.x)*2;cat.wz=(box.z-cat.z)*2;if(d.m!=='sleep')toward(PI/2-.35);cat.swish=.6;
    if(d.m==='sleep'){asleep(d,k-.6);if(k>2){d.sleep=1;if(k%1.8<.02)puff('z',headUp(14,8),1,{s:4,up:30,life:2.4,w:1,r:1.3})}}
    else if(d.m==='hide'){const q=dist(duck,box)<110*S&&duck.state==='peekbox';if(!d.pop){pose('peek',{pup:1,hy:16+sin(k*1.3)*2.5,earB:.1});lookAt(...(q||duckFree()?duck.head:[ball.x,20*S,ball.z]));if(q&&(d.q=(d.q||0)+cat.dt)>1.1||k>5.5)d.pop=k}else{pose('sit',{pup:1,py:20,cy:40,hx:8,hy:21,tA:1.35,t0:0,tL:.02});lookAt(...duck.head);if(!d.boo){d.boo=1;Q.hy+=150;Q.cy+=120;if(q){say('cat','boo',.8);dgo('flee')}}if(k-d.pop>1.6){d.m='sit';d.T=k+rand(2,4)}}}
    else{pose('sit',{pup:.6,smile:k%5>3.4?1:0,hroll:sin(k*.9)*.08,tA:1.35,t0:0,tL:.02});k%4<2.2?lookMe():lookAt(...duck.head)}
    if(k>d.T){mind.curious=.1;const a=pick([.6,1.6,2.4]);d.T+=2;hopOut(box.x+cos(a)*90*S,box.z+sin(a)*90*S)}},
  stroll(t){                                                   // a walk round the garden, one behind the other
    const d=cat.d;if(!d.p){d.p=[spot(cat,220*S)];d.p.push(spot(d.p[0],200*S),spot(d.p[0],260*S));d.i=0;dgo('parade')}if(duck.state!=='parade'&&t>1)return next();const p=d.p[d.i];T.tA=1.45;T.tC=.08;t%5<1.2&&t>2?lookAt(...duck.head):lookAt(p.x,24*S,p.z);if(dist(cat,duck)>210*S&&t>1){stop();cat.fy=angTo(cat,duck);lookAt(...duck.head);return}
    if(travel(p.x,p.z,WALK*1.05,12)&&++d.i>2||t>24){mind.social=max(0,mind.social-.4);dgo('bob');Math.random()<.5?go('greet'):mind.energy<.6?go('nap'):next()}},
  off(t){                                                      // not on the text: he finds a free bit of lawn first
    const d=cat.d;if(!d.p){const x=clamp(cat.x,60*S,W-60*S),z=HY/K+58*S,r=HX+58*S;d.p=r<W-60*S&&r-cat.x<z-cat.z?[r,max(cat.z,ZT+10*S)]:[x,z]}T.tA=1.2;lookAt(d.p[0],20*S,d.p[1]);if(travel(...d.p,TROT*.8,14)||t>5)go(decide())},
  soccer(){mind.focus=max(mind.focus,.72);go('chase')},
  tease(t){                                                    // somebody is dragging the yarn past his nose
    const d=cat.d,y=yarn,q=dist(cat,y),a=angTo(cat,y);lookAt(y.x,y.h+y.r,y.z);T.pup=1;T.tA=.6;if(!y.held){if(t<.4)return;y.cool=0;return q<90*S?go('yarnHug'):go('yarn')}if(t>16)return next();
    if(d.p){const k=(t-d.p)/.36;stop();cat.fy=a;pose('rear',{pup:1,cy:48});paw(d.i,lerp(26,46,smooth(.2,.6,k)),lerp(44,8,smooth(.2,.7,k)),d.i?3:-3,1);if(k>1){d.p=0;d.i=1-d.i;d.n=(d.n||0)+1}return}
    if(q>52*S)travel(y.x-cos(a)*42*S,y.z-sin(a)*42*S,q>150*S?RUN*.9:260,7);else{stop();cat.fy=a;if((d.w=(d.w||0)+cat.dt)>.12){d.w=0;d.i??=0;if((d.n||0)>3&&Math.random()<.4)return go('wiggle',{yn:1,T:.35});d.p=t}}},
  stump(t){                                                    // claws first, then the view
    const d=cat.d,s=stump;if(!d.m){d.m=mind.itch>.35||Math.random()<.4?'scratch':'sit';d.T=rand(6,10)}
    if(cat.up!==s||cat.hop||cat.air){if(d.on||t>14)return d.on&&(cat.hop||cat.air)?undefined:next();if(cat.hop||cat.air)return;lookAt(s.x,s.h*S,s.z);const[x,z]=beside(d,s,clamp(angTo(s,cat),.2,2.9),56);if(!d.at){if(travel(x,z,TROT,7))d.at=t;return}
      stop();cat.fy=angTo(cat,s);const k=t-d.at;if(d.m==='scratch'&&k<3.4){const q=k*8.5;pose('rear',{py:31,cy:45,px:-15,cx:9,hx:13,hy:15,pitch:0,earB:.35,pup:.35,lid:.75,tA:-.15,tC:.05,tL:.05,smile:k>2.6?1:0});for(const i of[0,1]){const w=(q/TAU+i*.5)%1;paw(i,lerp(39,31,w<.65?w/.65:1-(w-.65)/.35),lerp(27,15,w<.65?w/.65:1-(w-.65)/.35)+(w>.65?5:0),i?-6:6,1)}if(Math.random()<cat.dt*14)puff('crumb',[lerp(cat.x,s.x,.62),20*S,lerp(cat.z,s.z,.62)],1,{s:50,up:70});mind.itch=max(0,mind.itch-cat.dt*.25);return}
      if(k>(d.m==='scratch'?3.6:.4)){d.on=1;cat.hop={t:0,to:[s.x,s.z],up:26,on:s}}return}
    d.on||=1;d.s??=t;const k=t-d.s;stop();cat.back=true;toward(PI/2-.55);pose('sit',{pup:.7,smile:k%6>4.6?1:0});cat.swish=.8;k%5<2?lookMe():k%5<3.4?lookAt(...duck.head):lookAt(cat.x+300*S,40*S,cat.z+60*S);if(k>d.T){mind.curious=max(0,mind.curious-.4);next()}},
  heave(t){                                                    // the box would be better over there
    const d=cat.d,b=box;lookAt(b.x,24*S,b.z);T.pup=.8;const fin=()=>{b.cool=now+rand(28,55);mind.play=max(0,mind.play-.15);layRoads();keep();next()};if(d.a===undefined){const g=boxGoal();if(!g){b.cool=now+20;return next()}[d.a,d.l]=g;d.w=0}if(drag?.o===b)return fin();
    const c=cos(d.a),s=sin(d.a),r=(abs(cos(d.a-b.yaw))*34+abs(sin(d.a-b.yaw))*26+34)*S,x=b.x-c*r,z=b.z-s*r;if(d.on===undefined){if(t>12)return fin();if(travel(x,z,TROT,7)){d.on=t;stop()}return}
    const k=t-d.on;cat.back=true;cat.fy=d.a;if(k<.3){stop();pose('crouch',{pup:1});return}const p=(k-.3)%1.05,f=p<.75?sin(p/.75*PI):0,v=k<.55?0:f*70*S,q=v*cat.dt;   // lean, heave, breathe
    if(d.w>d.l||k>9||!roomy(b.x+c*(q+8*S),b.z+s*(q+8*S))){if(!d.e){d.e=t;hearts(1)}stop();pose('sit',{smile:1});lookMe();if(t-d.e>1)fin();return}
    d.w+=q;b.yaw+=sin(d.w/S*.021+d.a)*.0011*v/S*cat.dt*6;moveBox(c*q,s*q);cat.wx=(x+c*q-cat.x)*9+c*v;cat.wz=(z+s*q-cat.z)*9+s*v;pose('stand',{py:29-f*2,cy:47-f*3,px:-23+f*2,cx:7+f*2,hx:9,hy:17,nod:-.12*f,earB:.12+.3*f,lid:1-.45*f,tilt:.25,tA:1.15});cat.quick=.1;for(const i of[0,1])paw(i,36,30,i?-7:7,smooth(.3,.5,k));if(f>.6&&Math.random()<cat.dt*9)puff('grass',[b.x+c*30*S,1,b.z+s*30*S],1,{s:40,up:50})},
  skate(t){                                                    // he rides it, or he gives her a push
    const d=cat.d,b=board;if(!d.m){d.g=rideTo();if(!d.g){b.cool=now+20;return next()}d.m=duckFree()&&Math.random()<.5?'push':'ride';if(d.m==='push')dgo('ride')}lookAt(b.x,12*S,b.z);T.pup=.9;const fin=()=>{b.cool=now+rand(16,28);mind.play=max(0,mind.play-.25);next()};
    if(d.m==='push'){if(duck.state!=='ride')return t>.4?fin():undefined;const f=atan2(d.g[1]-b.z,d.g[0]-b.x),s=cos(f-b.yaw)>=0?1:-1,a=b.yaw+(s>0?PI:0);
      if(!d.go){const[x,z]=beside(d,b,a,63);if(t>16)return fin();if(!d.at){if(travel(x,z,TROT,8))d.at=t;return}stop();cat.fy=angTo(cat,b);const on=duck.up===b&&!duck.air;pose('crouch',{pup:1,wob:on?sin(t*22)*3:0,tilt:.2});cat.swish=1.5;d.w=on?(d.w||0)+cat.dt:0;if(d.w>.7)d.go=t;return}
      const k=t-d.go;if(k<.42){stop();cat.fy=angTo(cat,b);const q=smooth(.05,.2,k)-smooth(.28,.42,k);pose('stand',{cx:23+q*9,px:-25+q*7,py:34,cy:33,pup:1});paw(0,lerp(26,46,q),14,7,q);paw(1,lerp(26,46,q),14,-7,q);if(k>.17&&!d.hit){d.hit=1;roll(d.g,300)}return}
      if(b.goal||abs(b.v)>40*S){const c=ridingYaw();travel(b.x-cos(c)*78*S,b.z-sin(c)*78*S,290,12);lookAt(...duck.head);return}hearts(2);return fin()}
    if(cat.up!==b||cat.hop||cat.air){if(cat.hop||cat.air)return;if(d.on||t>13)return fin();const s=sg(-(cat.x-b.x)*sin(b.yaw)+(cat.z-b.z)*cos(b.yaw)),[x,z]=beside(d,b,b.yaw+s*PI/2,42);if(d.at&&dist(cat,b)>58*S)d.at=0;if(!d.at){if(travel(x,z,TROT,7))d.at=t;return}stop();cat.fy=angTo(cat,b);pose('crouch',{pup:1});if(t-d.at>.3){d.on=1;cat.hop={t:0,to:[b.x,b.z],up:17,on:b}}return}
    d.s??=t;const k=t-d.s;stop();cat.back=cat.loose=true;cat.fy=ridingYaw();if(k>.25&&!d.go){d.go=1;d.g=rideTo()||d.g;d.g?roll(d.g,265):d.nog=1}if(d.nog)return void hopDown(b.x+50*S,b.z+50*S);const v=min(1,abs(b.v)/(200*S));pose('ride',{pup:1,smile:k>1.8&&b.goal?1:0,hy:16+v*3,earB:v*.25,tA:lerp(1.2,.45,v),roll:b.lean*1.1,wob:b.lean*-8});
    if(k>.3&&k<2.1){const q=((k-.3)/.6)%1,i=2,on=smooth(0,.2,q)-smooth(.75,1,q);paw(i,lerp(-8,-36,smooth(.15,.7,q)),-10*on+(q>.7?sin((q-.7)/.3*PI)*5:0),lerp(6,16,on),1)}   // three kicks to get going
    const c=ridingYaw();lookAt(b.x+cos(c)*200*S,26*S,b.z+sin(c)*200*S);if(d.go&&!b.goal&&abs(b.v)<70*S&&k>1){hopDown(b.x+cos(c)*50*S,b.z+sin(c)*50*S)}},
  /* ─ himself ─ */
  butterfly(t){                                                // never once caught it
    const d=cat.d,b=bf;lookAt(b.x,b.y,b.z);if(t<.8&&d.n){pose('sit',{pup:.9});stop();return}if(d.n>2||t>9)return(mind.curious=.15,next());const q=dist(cat,b),a=angTo(cat,b);b.near=0;if(q>105*S){if(b.rest){pose('crouch',{pup:1});cat.swish=.6}travel(b.x-cos(a)*85*S,b.z-sin(a)*85*S,b.rest?WALK*1.3:260,8)}else{stop();cat.fy=a;if(b.rest||Math.random()<.04)go('wiggle',{bf:1,n:d.n,T:b.rest?.8:.15});else{pose('rear',{pup:1});cat.feet[0].t[1]=50+sin(t*15)*10;cat.feet[1].t[1]=50-sin(t*15)*10}}},
  race(t){                                                     // laps of the blanket, for no reason
    const d=cat.d,P=[[-126,-78],[-126,78],[150,78],[150,-78]];if(d.i===undefined){let m=1e9;P.forEach((p,i)=>{const q=gSpot(...p),k=hypot(q[0]-cat.x,q[1]-cat.z);if(k<m){m=k;d.i=i}});d.dir=Math.random()<.5?1:3;d.n=0;if(duckFree())dgo('race')}const q=gSpot(...P[d.i]);T.pup=1;T.earB=.2;T.tA=1.1;lookAt(q[0],20*S,q[1]);if(goTo(cat,clamp(q[0],50*S,W-50*S),clamp(q[1],ZT+20*S,ZB-20*S),RUN*1.1,46)){d.i=(d.i+d.dir)%4;d.n++}if(d.n>6||t>9){mind.play=max(0,mind.play-.25);next()}},
  daze(t){stop();lookMe();pose(cat.y>4?'loaf':'sit',{pup:.05,earB:.3,hroll:sin(t*7)*.3*(1-t/3),hx:9+cos(t*7)*4});cat.stars=1;if(t>1.8)next()},
  groom(t){stop();toward(cos(cat.fy)>=0?.95:PI-.95);if(cat.y>4){cat.fy=1.15}pose('sit',{lid:.05});lookMe();const w=t%2.2<1.2;if(w){paw(0,27,40+sin(t*13)*2.5,4,smooth(0,.25,t));T.nod=-.42+sin(t*13)*.1;T.tongue=.9;T.hy=18}else{const k=(t%2.2-1.2)*6;paw(0,25+sin(k)*3,54+cos(k)*8,11,1);T.nod=-.36;T.hroll=.22;T.earB=.25}mind.itch=max(0,mind.itch-.004);if(t>3&&mind.itch<=0||t>6)next()},
  rest(t){stop();const d=cat.d;if(d.long){pose('loaf',{lid:t>3&&t<d.T-1.5?1:0});cat.swish=.25;if(t<3)lookMe()}else{pose('sit',{pup:.6});cat.swish=.5;t%4<2?lookMe():lookAt(...duck.head)}if(t>d.T)next()},   // a breather; every few games a proper lie down
  sit(t){stop();pose(cat.y>4?'loaf':'sit',{pup:.6});if(cat.d.look&&t<2.4)lookAt(...duck.head);else if(t<1.4)lookMe();else if(!ball.gone)lookBall();else lookAt(...duck.head);if(!cat.d.look)toward(cat.d.f??=cos(cat.yaw)>0?.95:PI-.95);if(t>2.8)next()},
  stretch(t){stop();lookMe();if(t<1.4){pose('bow',{cy:14,hy:12,lid:.06,mouth:smooth(.25,.6,t)*.95*(1-smooth(1.05,1.3,t)),earB:.35});cat.swish=0}if(t>1.8)next()},
  shadow(t){if(!plane.on||t>6)return next();const z=plane.y/K,d=hypot(plane.x-cat.x,z-cat.z);lookAt(plane.x,0,z);T.pup=1;if(d>340*S&&!cat.d.r){stop();cat.fy=atan2(z-cat.z,plane.x-cat.x);pose('crouch',{cy:26,hy:17,pup:1});return}cat.d.r=1;if(plane.x<20||plane.x>W-20)return go('sit');travel(plane.x-cos(plane.a)*70*S,z,RUN,20)},
  drink(t){const d=cat.d;if(!d.p){const a=rand(-.7,.9),q=pondR(a)*1.17;d.p={x:pond.x+cos(a)*pond.rx*q,z:pond.z+sin(a)*pond.rz*q};d.a=a}lookAt(pond.x+cos(d.a)*pond.rx*.8,0,pond.z+sin(d.a)*pond.rz*.8);if(!d.on){if(travel(d.p.x,d.p.z,TROT*.7,9)||t>12){d.on=1;cat.t=0}return}stop();cat.fy=angTo(cat,pond);pose('eat',{tongue:.9,lid:0,hy:3+sin(t*20)});if(Math.random()<.05){const q=on(cat.head,cat.m,16,-10,0);ring(q[0],q[2],2,20,.8)}if(t>3){mind.thirst=0;next()}},
  /* ─ food ─ */
  beg(t){const d=cat.d;if(!d.on){lookAt(bowl.x,4*S,bowl.z);if(travel(bowl.x+56*S,bowl.z+2*S,TROT,8)){d.on=1;cat.t=0}else if(t>12)next();return}stop();toward(PI/2+.5);pose('sit',{hy:21});t%2<1?lookAt(bowl.x,0,bowl.z):lookMe();if(t%2.4>1.1&&t%2.4<1.6)T.mouth=.65;if(t%2.4>1.1&&t%2.4<1.12)say('cat','meow',.8);if(t>2.6&&!d.asked){d.asked=1;if(duckFree()||duck.state==='swim')dgo('press');else d.self=1}if(d.self||t>11&&duck.state!=='press'){d.self=1;if(travel(pad.x-46*S,pad.z+4*S,TROT,8)){stop();cat.fy=angTo(cat,pad);d.q=(d.q||0)+cat.dt;pose('stand');lookAt(pad.x,4*S,pad.z);const k=d.q;if(k>.4&&k<1){paw(0,46,lerp(26,6,smooth(.45,.7,k)),2,1);if(k>.72&&!d.hit){d.hit=1;feed()}}if(k>1.2)next()}}if(t>18)next()},
  sniff(t){stop();lookAt(bowl.x,8*S,bowl.z);T.earB=-.1;T.pup=.9;T.hy=23;T.nod=sin(t*20)*.05;if(t>.4)go('toBowl')},
  toBowl(t){lookAt(bowl.x,6*S,bowl.z);T.pup=.9;if(travel(bowl.x+55*S,bowl.z+2*S,dist(cat,bowl)>150*S?RUN*.9:TROT,6)){cat.fy=PI;go('eat')}if(t>11)go('sit')},
  eat(t){                                                      // nothing else exists until the bowl is empty
    stop();cat.fy=PI;lookAt(bowl.x,0,bowl.z);const up=t%2.5>2;pose('eat',{lid:up?1:0,pup:.6});if(up){T.hy=13;T.mouth=max(0,sin(t*22))*.3}else{T.hy=4+sin(t*15)*1.6;T.nod=-.22+sin(t*15)*.06;bowl.level=max(0,bowl.level-cat.dt/6);if(Math.random()<.06)puff('crumb',[bowl.x+6*S,8*S,bowl.z],1,{s:30,up:50,life:.5})}cat.swish=.5;if(duck.state!=='share'&&t>.6&&duck.water<.4)dgo('share');if(bowl.level<=.01&&t>1){bowl.level=0;mind.hunger=0;mind.itch=max(mind.itch,.6);if(duck.state==='share')dgo('graze');go('yum')}},
  yum(t){stop();toward(PI/2+.4);lookMe();pose('sit',{smile:t>.8?1:0,tongue:t<1?1:0});if(t>1&&!cat.d.h){cat.d.h=1;hearts(3,{dly:.2})}if(t>2.2)go('groom')},
  /* ─ the ball left the window ─ */
  lost(t){const d=cat.d;stop();const p=cat.y>4?'loaf':'sit';if(t<1.1){cat.fy=atan2(d.z-cat.z,d.x-cat.x);lookAt(d.x,10*S,d.z);T.hy=25;T.cy=42;T.pup=1;T.earB=-.1;T.tA=1.3;if(!d.q){d.q=1;say('cat','!',.8)}}
    else if(t<1.9){pose(p,{hy:22,pup:.8,hroll:.2});lookAt(cat.x-400,cat.head[1],cat.z);if(d.q<2){d.q=2;say('cat','?',1.5)}}else if(t<2.6){pose(p,{hy:22,pup:.8,hroll:-.2});lookAt(cat.x+400,cat.head[1],cat.z-60)}else if(t<3.7){pose(p,{hroll:.22,mouth:t>2.8&&t<3.2?.6:0});toward(PI/2);lookMe();if(t>2.8&&d.q<3){d.q=3;say('cat','meow',.9)}}else next()},
  perk(t){lookBall();T.pup=1;T.earB=-.15;T.hy=23;T.cy=42;stop();cat.fy=angTo(cat,ball);if(!cat.d.s){cat.d.s=1;say('cat','!',.6);if(cat.y<2&&cat.d.hop){cat.vy=(cat.d.hop===2?300:170)*S;cat.air=true;cat.vx=cat.vz=0}}if(cat.d.hop===2)pose(cat.air?'tuck':'crouch',{puff:1,pup:1,earB:.5,my:8});if(t>(cat.d.hop===2?.6:.26))go('chase')},
  bring(t){                                                    // "click this one": he takes Say hi in his mouth and drags it to your cursor, later back
    const d=cat.d,[bx,by]=hiAt(),hw=hiEl.offsetWidth/2;d.ph||=(d.home?'fetch':'go');if(t>70)return next();
    const home=d.ph==='fetch'||d.ph==='back',[hx,hy]=hiHome();
    const wx=home?hx:clamp(ptr.x+(d.miss??=rand(-22,22)),hw+12,W-hw-12),wy=home?hy:clamp(ptr.y+44,100,H-40);          // where the button should end up
    const paws=d.paws=!home,hgt=paws?7:14;                                                  // bringing it: lying on it. Taking it back: in his teeth
    if(d.via&&hypot(d.via[0]-bx,d.via[1]-by)<60*S){d.via=0;d.bh=0}
    const[ax,ay]=home&&d.via?d.via:[wx,wy],u=atan2(ay-by,ax-bx),L=paws?hw*.68+34*S:hw*.85+22*S;                                                                        // the way it has to go, and how far his nose is from its middle
    if(d.ph==='go'||d.ph==='fetch'){const side=paws?-1:1,gx=bx+side*cos(u)*L,gz=(by+side*sin(u)*L*.6+hgt*S*CU)/K;   // behind it to push it along; beyond it to pull it in his teethT.pup=1;T.tA=1.4;
      if(!d.near){lookAt(bx,8*S,by/K);if(travel(gx,gz,270,11)||hypot(gx-cat.x,gz-cat.z)<20*S)d.near=t;else if(t-(d.s||0)>16)next();return}
      stop();cat.fy=angTo(cat,{x:bx,z:by/K});if(paws){d.reach=39;pawsOn(d,0)}else pose('crouch',{pup:1,hy:11,mouth:.5});
      if(t-d.near>.45){d.ph=d.ph==='go'?'drag':'back';d.held=t;d.from=[bx,by];if(d.ph==='drag')snd('meow')}return}
    if(d.ph==='drag'||d.ph==='back'){
      const beat=((t-d.held)%.8)/.8,f=beat<.7?sin(beat/.7*PI):0;                                                      // tug, breathe, tug
      const there=hypot(wx-bx,wy-by)<(home?24:40)||!home&&hi.over&&t-d.held>.35;      // under your hand: delivered
      if(!there&&t-d.held>.35){if(paws){const r=90*S-L;travel(bx+cos(u)*r,(by+sin(u)*r*.6+hgt*S*CU)/K,140+240*f,6)}   // bringing it, he only ever goes forwards
        else{travel(bx+cos(u)*(L+60*S),(by+sin(u)*(L+60*S)*.6+hgt*S*CU)/K,(70+170*f)*1.25,6);cat.back=true;if(hypot(cat.wx,cat.wz)>4)cat.fy=atan2(-cat.wz,-cat.wx)}}
      else{stop();cat.back=!paws}
      if(paws){d.reach=39-f*5;pawsOn(d,f)}else pose('stand',{py:40+f*2,cy:31-f*3,px:-25-f*3,cx:21,hx:13,hy:12+f*2,nod:-.12,earB:.3+.2*f,lid:1-.3*f,mouth:.3,pup:.8,tilt:.25,tA:1.2});cat.swish=1.2;
      const left=hypot(wx-bx,wy-by);if(d.bh!==d.held||left<d.best-6){d.bh=d.held;d.best=left;d.bt=t}const stuck=!hi.over&&t-d.bt>2.2;   // the pond, say, is in the way
      if(!there&&home&&stuck&&d.via===undefined){d.via=[max(bx,pond.x+pond.rx)+130*S,max(hy+40,(pond.z-pond.rz)*K-90*S)];d.bh=0;return}      // something in the way home: go round
      if(!there&&home&&(stuck||t-d.held>30))return next();
      if(there||stuck||t-d.held>18){if(home){d.ph='done';hi.x=hi.y=0}else{d.ph='wait';d.w=t}d.held=0}return}
    if(d.ph==='wait'){const k=t-d.w;d.off??=[cat.x-cos(cat.yaw)*80*S,cat.z-sin(cat.yaw)*80*S];
      if(k<1.1){travel(...d.off,140,8);cat.back=true;cat.fy=angTo(cat,{x:bx,z:by/K});return}                        // he gets off it, so it is all yours
      stop();cat.fy=angTo(cat,{x:ptr.x,z:ptr.y/K});lookMe();pose('sit',{pup:1,smile:k%3>2.2?1:0,hroll:sin(t*2.4)*.14});if(k%2.6>2.1)paw(0,40,20,6,1);
      if(k>.6&&k-cat.dt<=.6)snd('ask');if(hi.over){if(k>6)return next()}                                                // still under your hand: he leaves it with you
      else if(k>1.2&&!d.again&&hypot(ptr.x-bx,ptr.y-by)>240){d.again=1;d.ph='go';d.near=0;d.s=t;d.off=null}                           // you moved: one more try
      else if(k>5){d.ph='fetch';d.near=0;d.s=t}return}                                                                     // no takers: he puts it back
    next()},
  nab(t){                                                      // one hard swat, and your cursor slides across the grass onto Say hi
    const d=cat.d,[bx,by]=hiAt();
    if(!d.held){if(t>10||ptr.ui||!ptr.seen||mine)return next();const u=atan2(by-ptr.y,bx-ptr.x),L=44*S,gx=ptr.x-cos(u)*L,gz=(ptr.y-sin(u)*L*.6+8*S*CU)/K;     // he lines up behind it
      T.pup=1;T.tA=1.4;lookAt(ptr.x,8*S,ptr.y/K);if(!d.near){if(travel(gx,gz,300,11)||hypot(gx-cat.x,gz-cat.z)<20*S)d.near=t;return}
      stop();cat.fy=angTo(cat,{x:ptr.x,z:ptr.y/K});const k=t-d.near;
      if(k<.65){const w=smooth(.3,.6,k);pose('crouch',{pup:1,tilt:.35,wob:sin(t*24)*4*smooth(.05,.3,k)});paw(0,lerp(28,8,w),lerp(0,24,w),10,w);return}      // wiggle, paw up
      const q=min(1,(k-.65)/.09);pose('stand',{cx:28,py:34,cy:32,px:-22,pup:1,earB:.4});paw(0,lerp(8,54,q),lerp(24,7,q),lerp(10,0,q));                        // and down it comes
      if(q===1){if(hypot(ptr.x-cat.x,ptr.y-cat.z*K)>110*S){d.near=0;return}d.held=t;d.from=d.tip=[ptr.x,ptr.y];d.turn=0;knockSnd(.3);snd('chirp');puff('grass',[ptr.x,2,ptr.y/K],6,{s:90,up:110})}
      return}
    if(!d.drop){const k=min(1,(t-d.held)/.85),e=1-(1-k)**3;d.tip=[lerp(d.from[0],bx+24,e),lerp(d.from[1],by+2,e)-sin(e*PI)*16];d.turn=sin(e*PI)*1.3;       // off it goes, and settles dead centre
      stop();lookAt(d.tip[0],8*S,d.tip[1]/K);pose('crouch',{pup:1,tilt:.2});if(k<.3)paw(0,54,7,0,1-k/.3);if(k===1){d.drop=t;hearts(1)}return}
    const k=t-d.drop;stop();lookMe();pose('sit',{pup:1,smile:1,hroll:sin(t*2.4)*.14});if(k>.4&&k-cat.dt<=.4)snd('ask');if(k>3.5)next()},
  pet(t){stop();toward(PI/2);lookMe();pose(cat.y>4?'loaf':'sit',{smile:1,hroll:sin(t*2.6)*.18});T.hy+=sin(t*3)*1.2;if(floor(t*2.2)>(cat.d.n||0)){cat.d.n=floor(t*2.2);hearts(1)}if(t>1.9)next()},
};
