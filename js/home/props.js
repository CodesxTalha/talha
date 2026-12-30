// Food, skateboard, and remembering where things were left.
/* ───────── the packet of food ─────────
   Press the button and it lifts off the grass, leans over the bowl, opens and pours. Numbers are in cat sizes, measured
   from the bowl, so the packet on the card further down is the same one. */
const SACK={home:[-45,0,-28,0],lift:[-48,74,-14,.12],pour:[-42,84,-3,2.2]},newSack=()=>({p:[...SACK.home],v:[0,0,0,0],sq:0,sv:0,open:0,ov:0,t:99,due:0}),sack=newSack();
const sackAxes=(b,x,z,s)=>{const[X,Y,Zz,a]=b.p,w=s*(1-b.sq*.5),h=s*(1+b.sq),q=.3*(1-clamp(Y/40,0,1)),c=cos(q),n=sin(q);return[[x+X*s,Y*s,z+Zz*s],[cos(a)*c*w,-sin(a)*w,cos(a)*n*w],[sin(a)*c*h,cos(a)*h,sin(a)*n*h],[-n*w,0,c*w]]};
function sackStep(b,h,drop){                                   // drop(where, which way) for every piece that falls out
  b.t+=h;const t=b.t,at=t<.14||t>2.95?'home':t<.62||t>2.5?'lift':'pour',P=SACK[at],on=at==='pour'&&b.p[3]>1.72;
  for(let i=0;i<4;i++)[b.p[i],b.v[i]]=spring(b.p[i],b.v[i],P[i]+(on&&i===3?sin(t*34)*.1:0)+(on&&i===1?sin(t*34+1)*1.8:0),i===3?on?420:90:at==='home'?150:110,on&&i===3?.4:.74,h);
  if(at==='home'&&b.p[1]<0){b.p[1]=0;if(b.v[1]<-50)b.sv-=5;b.v[1]=max(0,-b.v[1]*.2)}[b.sq,b.sv]=spring(b.sq,b.sv,t<.14?-.17:0,520,.34,h);[b.open,b.ov]=spring(b.open,b.ov,at==='pour'?7.5:0,200,.7,h);
  if(on&&t>1&&t<2.4&&(b.due-=h)<0){b.due=.028;const[X,Y,Zz,a]=b.p,k=48;drop([X+sin(a)*k,Y+cos(a)*k,Zz+rand(-5,5)],[sin(a),cos(a)])}
}
const kibble=(b,x,z,s)=>(p,d)=>({kind:'kib',x:x+p[0]*s,y:p[1]*s,z:z+p[2]*s,vx:(d[0]*rand(0,16)+rand(-8,8))*s,vy:d[1]*50*s,vz:rand(-9,9)*s,a:rand(TAU),va:rand(-9,9),t:0,life:1.5,r:rand(1,1.4),wait:0,hop:2});
const topUp=b=>{if(b.t<3.3)return false;b.t=0;b.due=0;return true};

/* ───────── the skateboard ─────────
   It steers itself along the same roads the animals use. Whoever stands on it comes along. */
const aboardIt=()=>[cat,duck].filter(e=>e.up===board&&!e.air&&!e.hop);
function roll(goal,top){const b=board,a=atan2(goal[1]-b.z,goal[0]-b.x);b.goal=goal;b.top=top*S;b.gt=0;b.dir=cos(a-b.yaw)>=0?1:-1;b.wayT=0;layRoads()}
function rideTo(){                                             // somewhere far, roughly straight ahead or straight back
  const b=board,L=OBS.filter(o=>o.tag!=='board');let q=null,m=0;for(let i=0;i<60;i++){const a=rand(TAU),r=rand(200,680)*S,x=b.x+cos(a)*r,z=b.z+sin(a)*r;if(!offWords(x,z)||L.some(o=>cuts(o,24*S,b.x,b.z,x,z)))continue;const k=(r/S)*(.35+abs(cos(a-b.yaw)));if(k>m){m=k;q=[x,z]}}return q}
function boardStep(h){
  const b=board;if(drag?.o===b){dragStep(h);carry(b);return}if(boardIn(box.x,box.z)){offThings(b);layRoads()}if(!b.goal&&!b.v&&!b.lean)return;const was=b.goal||b.v;let lean=0;
  if(b.goal){b.gt+=h;const w=way(b,...b.goal),d=hypot(b.goal[0]-b.x,b.goal[1]-b.z),q=wrap(atan2(w[1]-b.z,w[0]-b.x)+(b.dir<0?PI:0)-b.yaw),v=min(b.top,d*1.5+40*S)*(1-.6*min(1,abs(q)));b.v+=(v*b.dir-b.v)*min(1,h*1.7);b.yaw+=clamp(q,-1,1)*h*2.7*min(1,.3+abs(b.v)/(90*S));lean=clamp(q*.5,-.24,.24)*b.dir;if(d<46*S||b.gt>8)b.goal=null}
  else{b.v*=exp(-h*1.7);if(abs(b.v)<5*S)b.v=0}
  b.x+=cos(b.yaw)*b.v*h;b.z+=sin(b.yaw)*b.v*h;[b.lean,b.lv]=spring(b.lean,b.lv,lean,90,.5,h);if(abs(b.lean)<.002&&abs(b.lv)<.01)b.lean=b.lv=0;
  if(offThings(b)){b.goal=null;b.v*=-.35}
  carry(b);
  if(abs(b.v)>120*S&&Math.random()<h*16)puff('grass',[b.x-cos(b.yaw)*16*S*sg(b.v),1,b.z-sin(b.yaw)*16*S*sg(b.v)],1,{s:40,up:60});
  if(was&&!b.goal&&!b.v){b.free=0;layRoads();keep()}
}
const carry=b=>{for(const e of aboardIt()){const vx=drag?.o===b?drag.vx:cos(b.yaw)*b.v,vz=drag?.o===b?drag.vz:sin(b.yaw)*b.v;e.x=b.x;e.z=b.z;e.vx=e.wx=vx;e.vz=e.wz=vz}};
function offThings(b){                                         // it stops at the edge of the lawn and bumps off whatever stands there
  let hit=0;const x=clamp(b.x,48*S,W-48*S),z=clamp(b.z,ZT+16*S,ZB-20*S);if(x!==b.x||z!==b.z){b.x=x;b.z=z;hit=1}for(const o of OBS){if(o.tag==='board'||o.tag==='quiet')continue;for(const k of[-24,-12,0,12,24]){const px=b.x+cos(b.yaw)*k*S,pz=b.z+sin(b.yaw)*k*S,q=sdf(o,px,pz);if(q<11*S){const g=gradOf(o,px,pz);b.x+=g[0]*(11*S-q);b.z+=g[1]*(11*S-q);hit=1}}}return hit}
const ridingYaw=()=>board.yaw+(board.dir<0?PI:0);

/* ───────── moving things about, and finding them where they were left ───────── */
const ownOBS=tag=>OBS.find(o=>o.tag===tag);
const roomy=(x,z,m=43)=>x>62*S&&x<W-62*S&&z>ZT+38*S&&z<ZB-42*S&&!(x<HX+72*S&&z*K<HY+58*S)&&!boardIn(x,z)&&OBS.every(o=>o.tag==='box'||o.tag==='board'||[-42,-21,0,21,42].every(i=>[-33,-16,0,16,33].every(j=>sdf(o,x+(i*cos(box.yaw)-j*sin(box.yaw))*S,z+(i*sin(box.yaw)+j*cos(box.yaw))*S)>(m-33)*S)));   // is there space for the box here
function moveBox(dx,dz){                                       // whoever is in it comes along
  box.x+=dx;box.z+=dz;const o=ownOBS('box');if(o){o.x=box.x;o.z=box.z;o.c=cos(box.yaw);o.s=sin(box.yaw)}for(const e of[cat,duck])if(e.in){e.x+=dx;e.z+=dz;for(const f of e.feet){f.x+=dx;f.z+=dz;f.fx+=dx;f.fz+=dz}}}
function boxGoal(){for(let i=0;i<40;i++){const a=rand(TAU),l=rand(70,230)*S,r=70*S;if(!clear(box.x-cos(a)*r,box.z-sin(a)*r,8))continue;let k=0;while(k<l&&roomy(box.x+cos(a)*(k+14*S),box.z+sin(a)*(k+14*S)))k+=14*S;if(k>55*S)return[a,k]}return null}
let drag=null;                                                 // what your hand is holding: the skateboard or the box
const solids=()=>{const d=(o,r)=>({x:o.x,z:o.z,r:r*S,kz:1}),q=(o,hx,hz)=>({x:o.x,z:o.z,c:cos(o.yaw),s:sin(o.yaw),hx:hx*S,hz:hz*S});return[q(box,44,34),q(board,29,9),d(stump,25),d(bowl,17),d(jar,18),d(pad,17)]};
const gradOf=(o,x,z)=>{const a=sdf(o,x+1,z)-sdf(o,x-1,z),b=sdf(o,x,z+1)-sdf(o,x,z-1),l=hypot(a,b)||1;return[a/l,b/l]};
function slide(x,z,x1,z1,r){                                   // from here towards there, rolling round whatever is in the way
  const L=solids(),n=clamp(Math.ceil(hypot(x1-x,z1-z)/(8*S)),1,60),push=()=>{let g=null;for(const o of L){const q=sdf(o,x,z)-r;if(q<0){g=gradOf(o,x,z);x-=g[0]*q;z-=g[1]*q}}return g};
  for(let i=0;i<n;i++){const dx=(x1-x)/(n-i),dz=(z1-z)/(n-i);x+=dx;z+=dz;const g=push();if(g){const step=min(8*S,hypot(x1-x,z1-z)),side=sg(-g[1]*(x1-x)+g[0]*(z1-z));x-=g[1]*side*step*.5;z+=g[0]*side*step*.5;push()}}
  return[x,z]}
const boardIn=(x,z)=>{const o={x,z,c:cos(box.yaw),s:sin(box.yaw),hx:40*S,hz:32*S};return[-24,-12,0,12,24].some(k=>sdf(o,board.x+cos(board.yaw)*k*S,board.z+sin(board.yaw)*k*S)<11*S)};
const under=o=>{const h=o===box?15:8,x=ptr.x,z=(ptr.y+h*S*CU)/K,c=cos(o.yaw),s=sin(o.yaw),X=x-o.x,Zz=z-o.z;return[(X*c+Zz*s)/S,(-X*s+Zz*c)/S,x,z]};
const onIt=o=>{const[a,b]=under(o);return o===box?abs(a)<37&&abs(b)<33:abs(a)<34&&abs(b)<15};
function take(o){const u=under(o);drag={o,dx:o.x-u[2],dz:o.z-u[3],vx:0,vz:0,far:0,at:now,u};if(o===board){o.goal=null;o.v=0}layRoads()}
function dragStep(h){
  const d=drag;if(!d)return;const o=d.o,u=under(o),k=1-exp(-h*(o===box?9:16));let x=(u[2]+d.dx-o.x)*k,z=(u[3]+d.dz-o.z)*k;d.far+=hypot(x,z);d.vx=lerp(d.vx,x/h,.35);d.vz=lerp(d.vz,z/h,.35);
  if(o===box){if(roomy(o.x,o.z,34)&&!roomy(o.x+x,o.z+z,34)){if(abs(x)>.2&&roomy(o.x+x,o.z,34))z=0;else if(abs(z)>.2&&roomy(o.x,o.z+z,34))x=0;else x=z=0}moveBox(x,z);shooOut();return}
  o.x+=x;o.z+=z;const v=hypot(d.vx,d.vz);if(v>50*S){let q=wrap(atan2(d.vz,d.vx)-o.yaw);if(abs(q)>PI/2)q=wrap(q+PI);o.yaw+=q*min(1,h*5)}offThings(o)}
function shooOut(){                                           // a box set down on a ball nudges it out of the way
  const o=solids()[0];for(const b of[ball,yarn]){if(b.held||b.caught||b.gone||b.h>30*S)continue;const q=sdf(o,b.x,b.z)-b.r;if(q<0){const g=gradOf(o,b.x,b.z);b.x-=g[0]*q;b.z-=g[1]*q}}}
function letIt(){                                              // let go and it rolls on; a click is a kick
  const d=drag;if(!d)return;drag=null;const o=d.o;if(o===board){const c=cos(o.yaw),s=sin(o.yaw);o.v=clamp(d.far<6*S&&now-d.at<.4?-sg(d.u[0])*330*S:d.vx*c+d.vz*s,-470*S,470*S);o.cool=0;delete nope.skate;mind.play=max(mind.play,.7);if(FREE.has(cat.state)&&!cat.up&&!cat.in&&!['toBowl','eat','nap'].includes(cat.state)&&dist(cat,o)<700*S)go('skate',{m:'ride'})}
  else{mind.curious=1;seen.box=-99;box.cool=now+20}layRoads();keep()}
function knock(){                                              // the football rolls into the skateboard
  const b=ball,o=board;if(b.gone||b.caught||drag)return;const z=b.held?(b.sy+b.r*CU)/K:b.z;if(!b.held&&b.h>12*S)return;const q=sdf({x:o.x,z:o.z,c:cos(o.yaw),s:sin(o.yaw),hx:29*S,hz:9*S},b.x,z);if(q>b.r)return;const c=cos(o.yaw),s=sin(o.yaw),al=b.vx*c+b.vz*s,la=-b.vx*s+b.vz*c,X=((b.x-o.x)*c+(z-o.z)*s)/S;if(hypot(al,la)<70*S)return;
  if(abs(al)>abs(o.v)||al*o.v<0){o.v=clamp(al*.95,-470*S,470*S);o.goal=null}o.yaw+=clamp(la/S*X*.0000032,-.05,.05);const p=clamp(la,-300*S,300*S)*.008;o.x-=s*p;o.z+=c*p;o.cool=min(o.cool,now+2);if(!o.free){o.free=1;layRoads()}}
/* where everything is, kept in this browser as fractions of the lawn, one set for wide screens and one for tall ones */
const shelf=()=>'lawn-'+(upright()?'tall':'wide'),frac=o=>[o.x/W,o.z*K/H].map(v=>+v.toFixed(4));let kept=0;
function keep(){kept=now;if(!playing)return;const m=gLocal(mug.x,mug.z).map(v=>+v.toFixed(1)),d={box:[...frac(box),+box.yaw.toFixed(3)],board:[...frac(board),+wrap(board.yaw).toFixed(3)],yarn:frac(yarn),cat:frac(cat),duck:frac(duck),mug:[...m,...mug.home],level:+bowl.level.toFixed(2)};if(!ball.gone)d.ball=frac(ball);try{localStorage[shelf()]=JSON.stringify(d)}catch{}}
function unpack(all){                                          // anything that no longer fits goes back to its usual place
  let d;try{d=JSON.parse(localStorage[shelf()])}catch{}if(!d||typeof d!=='object')return;const ok=a=>Array.isArray(a)&&a.every(v=>Number.isFinite(v)),P=a=>[a[0]*W,a[1]*H/K];layRoads();
  if(ok(d.box)){const[x,z]=P(d.box);if(roomy(x,z,33)){box.x=x;box.z=z;box.yaw=d.box[2]||.2;layRoads()}}
  if(ok(d.board)){const[x,z]=P(d.board);if(x>50*S&&x<W-50*S&&z>ZT+16*S&&z<ZB-20*S&&OBS.every(o=>o.tag==='board'||sdf(o,x,z)>12*S)){board.x=x;board.z=z;board.yaw=d.board[2]||0;layRoads()}}
  if(!all)return;if(ok(d.mug)&&d.mug.length===4&&d.mug[0]>=88&&d.mug[0]<=122&&d.mug[1]>=-62&&d.mug[1]<=-31){const p=gSpot(d.mug[0],d.mug[1]);mug.x=p[0];mug.z=p[1];mug.home=[d.mug[2],d.mug[3]]}if(d.level>0&&d.level<=.85)bowl.level=d.level;
  for(const[n,o,m]of[['yarn',yarn,14],['ball',ball,14],['cat',cat,14],['duck',duck,14]])if(ok(d[n])){const[x,z]=P(d[n]);if(clear(x,z,m)){o.x=x;o.z=z}}}

