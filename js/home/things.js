// Things on the lawn: path finding and solid bodies.
/* ───────── things you can knock, push and press ───────── */
const mug={x:0,z:0,h:0,vx:0,vz:0,yaw:2.3,tx:0,tz:0,ux:0,uz:0,sx:0,sz:0,svx:0,svz:0,home:[96,-41],by:null,cool:14};          // Talha's coffee
const jar={x:0,z:0},pad={x:0,z:0,down:0,v:0,hot:0,t:-9};          // where the food stands, and the button for it
const stump={x:0,z:0,r:23,h:20},board={x:0,z:0,yaw:-.22,v:0,h:8.8,dir:1,goal:null,gt:0,top:0,lean:0,lv:0,cool:0};   // something to scratch, something to ride
const mugCap=()=>cap([mug.x,mug.h+3*SG,mug.z],[mug.x,mug.h+8*SG,mug.z],7*SG,7*SG,'m',mug);
/* ───────── finding the way ─────────
   Everything that stands on the lawn is a box or a disc. The corners, moved out by half a body, are the only places a
   shortest path can turn, so a route is a short search over those corners: no dead ends, no feeling along walls. */
let OBS=[],ROADS={};const quiet={u0:86,u1:152,w0:-76,w1:-18};   // the corner with his cup in it: off limits, unless you mean it
function layRoads(){
  const tall=upright();Object.assign(quiet,tall?{u1:140,w0:-66}:{u1:152,w0:-76});
  const g=(u0,u1,w0,w1,tag)=>{const p=gSpot((u0+u1)/2,(w0+w1)/2);return{x:p[0],z:p[1],c:cos(guy.yaw),s:sin(guy.yaw),hx:(u1-u0)/2*SG,hz:(w1-w0)/2*SG,tag}},d=(o,r,tag,kz=1)=>({x:o.x,z:o.z,r,kz,tag,c:1,s:0});
  OBS=[g(-98,60,-23,23,'guy'),g(46,139,-41,41,'desk'),g(quiet.u0,quiet.u1,quiet.w0,quiet.w1,'quiet'),{x:box.x,z:box.z,c:cos(box.yaw),s:sin(box.yaw),hx:46*S,hz:35*S,tag:'box'},d(bowl,18*S,'bowl'),d(jar,18*S,'jar'),d(stump,27*S,'stump'),...(board.goal||board.v||board.free||drag?.o===board?[]:[{x:board.x,z:board.z,c:cos(board.yaw),s:sin(board.yaw),hx:33*S,hz:12*S,tag:'board'}]),d(pad,17*S,'pad'),d(pond,pond.rx*1.05,'pond',pond.rx/pond.rz),{x:(pond.x-pond.rx*.6-120)/2,z:pond.z,c:1,s:0,hx:(pond.x-pond.rx*.6+120)/2,hz:pond.rz*.95,tag:'bank'}];   // the strip between the pond and the edge leads nowhereROADS={};
}
const inQuiet=(x,z,m=0)=>{const[u,w]=gLocal(x,z);return u>quiet.u0-m&&u<quiet.u1+m&&w>quiet.w0-m&&w<quiet.w1+m};
const sdf=(o,x,z)=>{const X=x-o.x,Y=z-o.z;if(o.r)return hypot(X,Y*o.kz)-o.r;const a=abs(X*o.c+Y*o.s)-o.hx,b=abs(-X*o.s+Y*o.c)-o.hz;return a>0&&b>0?hypot(a,b):max(a,b)};   // how far from its edge
function cuts(o,m,x0,z0,x1,z1){                                // does this stretch pass within m of it?
  if(m<=0)return false;let ax=x0-o.x,az=z0-o.z,bx=x1-o.x,bz=z1-o.z;
  if(o.r){az*=o.kz;bz*=o.kz;const dx=bx-ax,dz=bz-az,t=clamp(-(ax*dx+az*dz)/(dx*dx+dz*dz||1),0,1);return hypot(ax+dx*t,az+dz*t)<o.r+m}
  const p=ax*o.c+az*o.s,q=-ax*o.s+az*o.c,dp=bx*o.c+bz*o.s-p,dq=-bx*o.s+bz*o.c-q;let lo=0,hi=1;for(const[s,d,h]of[[p,dp,o.hx+m],[q,dq,o.hz+m]]){if(abs(d)<1e-6){if(abs(s)>=h)return false;continue}let a=(-h-s)/d,b=(h-s)/d;if(a>b)[a,b]=[b,a];lo=max(lo,a);hi=min(hi,b);if(lo>=hi)return false}return true}
const BERTH=[23,16,10];                                        // room to leave, and how much less will do in a squeeze
function roads(skip,b){                                          // corners you can stand on, and which can see which
  const R=ROADS[skip+b]||={};if(R.n)return R;const M=b*S,L=R.L=OBS.filter(o=>o.tag!==skip),n=R.n=[];
  for(const o of L){const e=M+4*S;if(o.r)for(let i=0;i<12;i++){const a=i/12*TAU,r=(o.r+e)/cos(PI/12);n.push([o.x+cos(a)*r,o.z+sin(a)*r/o.kz])}else for(const i of[-1,1])for(const j of[-1,1]){const a=i*(o.hx+e*.92),b=j*(o.hz+e*.92);n.push([o.x+a*o.c-b*o.s,o.z+a*o.s+b*o.c])}}
  R.n=n.filter(p=>p[0]>30*S&&p[0]<W-30*S&&p[1]>ZT-4*S&&p[1]<ZB+4*S&&L.every(o=>sdf(o,...p)>M));R.e=R.n.map((a,i)=>R.n.map((b,j)=>i===j||L.some(o=>cuts(o,M,...a,...b))?0:hypot(a[0]-b[0],a[1]-b[1])));return R}
const clear=(x,z,m=13)=>x>38*S&&x<W-38*S&&z>ZT+2*S&&z<ZB-2*S&&OBS.every(o=>sdf(o,x,z)>m*S);
const side=(o,a,r,no)=>{for(let i=0;i<=8;i++)for(const s of i?[1,-1]:[1]){const b=a+s*i*PI/8,x=o.x+cos(b)*r*S,z=o.z+sin(b)*r*S;if(clear(x,z)&&!(no&&hypot(x-no.x,z-no.z)<58*S))return b}return a};   // the side of a thing nearest to the one you want, where there is room to stand
const beside=(d,o,f,r)=>{if(!d.sd||dist(d.sd,o)>14*S||abs(wrap(f-d.sd.f))>.6)d.sd={x:o.x,z:o.z,f,a:side(o,f,r)};const a=d.sd.a;return[o.x+cos(a)*r*S,o.z+sin(a)*r*S]};
function reach(e,x,z){                                         // nobody sets off for a place where nobody can stand
  x=clamp(x,36*S,W-36*S);z=clamp(z,ZT+S,ZB-S);if(e.in||e.up||e.y>8*SG)return[x,z];
  for(let i=0;i<3;i++){let hit=0;for(const o of OBS){const pondy=o.tag==='pond'||o.tag==='bank';if(pondy&&e!==cat||o.tag==='quiet'&&e.gentle)continue;const q=sdf(o,x,z);if(q>=(pondy?0:4*S))continue;const a=sdf(o,x+1,z)-sdf(o,x-1,z),b=sdf(o,x,z+1)-sdf(o,x,z-1),l=hypot(a,b)||1,k=(pondy?2*S:7*S)-q;x+=a/l*k;z+=b/l*k;hit=1}if(!hit)break}
  return[clamp(x,36*S,W-36*S),clamp(z,ZT+S,ZB-S)]}
function way(e,x,z){                                           // the next corner on the way there
  if((e.wayT||0)>now&&hypot(x-e.wayG[0],z-e.wayG[1])<12*S)return e.way||[x,z];e.wayT=now+.1;e.wayG=[x,z];e.way=null;e.togo=hypot(x-e.x,z-e.z);
  for(const b of BERTH){const p=search(e,x,z,b);if(p!==undefined){e.way=p;e.noway=0;return p||[x,z]}}e.noway=(e.noway||0)+1;return[x,z]}
const resting=e=>{const o=e===cat?duck:e===duck?cat:null;if(!o||o.air||o.in||o.up||o.y>8*S||o.water>.4||hypot(o.vx,o.vz)>26*S)return null;const c=cos(o.yaw),s=sin(o.yaw),f=o===cat?4*S:2*S;return{x:o.x+c*f,z:o.z+s*f,c,s,hx:(o===cat?31:22)*S,hz:(o===cat?11:12)*S,tag:'other'}};   // whoever stands still is one more thing to walk round
function search(e,x,z,b){
  const R=roads(e.gentle?'quiet':'',b),M=b*S,ob=resting(e),L=ob?[...R.L,ob]:R.L,ms=L.map(o=>clamp(sdf(o,e.x,e.z)-1.5*S,-1,M)),mg=L.map(o=>clamp(sdf(o,x,z)-1.5*S,-1,M)),see=(a,b,c,d,m)=>!L.some((o,i)=>cuts(o,m[i],a,b,c,d));
  if(see(e.x,e.z,x,z,ms.map((m,i)=>min(m,mg[i]))))return null;let n=R.n;const N0=n.length;if(ob){n=[...n];for(const i of[-1,1])for(const j of[-1,1]){const a=i*(ob.hx+M+4*S),b=j*(ob.hz+M+4*S),p=[ob.x+a*ob.c-b*ob.s,ob.z+a*ob.s+b*ob.c];if(p[0]>30*S&&p[0]<W-30*S&&p[1]>ZT-4*S&&p[1]<ZB+4*S&&R.L.every(o=>sdf(o,...p)>M))n.push(p)}}
  const N=n.length,near=(k,j)=>{if(k<N0&&j<N0){const d=R.e[k][j];return d&&ob&&cuts(ob,M,...n[k],...n[j])?0:d}return k===j||L.some(o=>cuts(o,M,...n[k],...n[j]))?0:hypot(n[k][0]-n[j][0],n[k][1]-n[j][1])},D=new Array(N),from=new Array(N).fill(-1),done=new Uint8Array(N),G=n.map(p=>see(p[0],p[1],x,z,mg)?hypot(p[0]-x,p[1]-z):1e9);
  for(let i=0;i<N;i++)D[i]=see(e.x,e.z,...n[i],ms)?hypot(n[i][0]-e.x,n[i][1]-e.z):1e9;let best=1e9,end=-1;
  for(;;){let k=-1,m=best;for(let i=0;i<N;i++)if(!done[i]&&D[i]<m){m=D[i];k=i}if(k<0)break;done[k]=1;if(D[k]+G[k]<best){best=D[k]+G[k];end=k}for(let j=0;j<N;j++){if(done[j])continue;const d=near(k,j);if(d&&D[k]+d<D[j]){D[j]=D[k]+d;from[j]=k}}}
  if(end<0)return undefined;e.togo=best;const path=[end];while(from[path[0]]>=0)path.unshift(from[path[0]]);let p=n[path[0]];const q=path.length>1?n[path[1]]:[x,z],d=hypot(p[0]-e.x,p[1]-e.z);if(d<34*S){const k=(1-d/(34*S))*.75;p=[lerp(p[0],q[0],k),lerp(p[1],q[1],k)]}return p}   // start turning before the corner
/* ───────── solid bodies ─────────
   What you see is what collides. Every frame the posed skeletons hand over the same capsules their skins were made from,
   and nothing may share space: the animals push each other apart, the guy and his things don't budge, the ball bounces off
   everybody. Tails and hands are soft: they bend round whatever is in the way. */
const cap=(a,b,ra,rb,t,o)=>({a:[a[0],a[1],a[2]],b:[b[0],b[1],b[2]],ra,rb,t,o}),Z=new Float64Array(8);
let HC=[],HD=[],HG=[],HK=[];                                    // cat, duck, guy, his things
function meet(p,q){                                            // nearest points of two capsules → Z: q-to-p x y z, distance, radii, point on p
  const ax=p.a[0],ay=p.a[1],az=p.a[2],ux=p.b[0]-ax,uy=p.b[1]-ay,uz=p.b[2]-az,bx=q.a[0],by=q.a[1],bz=q.a[2],vx=q.b[0]-bx,vy=q.b[1]-by,vz=q.b[2]-bz,rx=ax-bx,ry=ay-by,rz=az-bz,A=ux*ux+uy*uy+uz*uz+1e-9,E=vx*vx+vy*vy+vz*vz+1e-9,f=vx*rx+vy*ry+vz*rz,c=ux*rx+uy*ry+uz*rz,b=ux*vx+uy*vy+uz*vz,den=A*E-b*b;
  let s=den>1e-6*A*E?clamp((b*f-c*E)/den,0,1):.5,t=(b*s+f)/E;if(t<0){t=0;s=clamp(-c/A,0,1)}else if(t>1){t=1;s=clamp((b-c)/A,0,1)}
  const x=ax+ux*s,y=ay+uy*s,z=az+uz*s;Z[5]=x;Z[6]=y;Z[7]=z;Z[0]=x-bx-vx*t;Z[1]=y-by-vy*t;Z[2]=z-bz-vz*t;Z[3]=sqrt(Z[0]*Z[0]+Z[1]*Z[1]+Z[2]*Z[2]);Z[4]=p.ra+(p.rb-p.ra)*s+q.ra+(q.rb-q.ra)*t}
function deepest(P,Q,mode,ok){                                 // the worst overlap, and how far to go: along the lawn, straight up, or the shortest way
  let D=0,r=null;for(const p of P)for(const q of Q){if(ok&&!ok(p,q))continue;meet(p,q);const R=Z[4]+1.2*S;if(Z[3]>=R)continue;const h=hypot(Z[0],Z[2]),dep=mode==='flat'?sqrt(max(0,R*R-Z[1]*Z[1]))-h:mode==='up'?sqrt(max(0,R*R-h*h))-Z[1]:R-Z[3];if(dep>D){D=dep;r={dep,p,q,dx:Z[0],dy:Z[1],dz:Z[2],h,d:Z[3],R,x:Z[5],y:Z[6],z:Z[7]}}}return r}
function outOf(p,L,r){                                         // a point, pushed clear of some capsules
  for(let i=0;i<3;i++){let hit=0;for(const q of L){meet({a:p,b:p,ra:r,rb:r},q);const s=Z[4]-Z[3];if(s>.05){const d=Z[3]||1;p=[p[0]+Z[0]/d*s,p[1]+(Z[3]?Z[1]/d:1)*s,p[2]+Z[2]/d*s];hit=1}}if(!hit)break}return p}

/* who is made of what */
const CR=[[12.8,11.4],[11.2,10.8],[10.8,11],[9.8,9.2]],LR=[[[6.2,5],[5,4.2],[4.3,4.7]],[[8,7],[6.2,4.2],[4.3,4.7]]];
function catHull(o){const L=[];for(let i=0;i<4;i++)L.push(cap(o[i][0],o[i][1],CR[i][0]*S,CR[i][1]*S,'t',cat));L.push(cap(on(cat.head,cat.m,.4,-.2,3.3),on(cat.head,cat.m,.4,-.2,-3.3),14.8*S,14.8*S,'h',cat));for(let i=0;i<4;i++)for(let j=0;j<3;j++){const b=o[7+i*3+j],r=LR[i>>1][j];L.push(cap(b[0],b[1],r[0]*S,r[1]*S,'l',cat))}return L}
function duckHull(o){const c=(i,a,b,t)=>cap(o[i][0],o[i][1],a*S,b*S,t,duck),h=duck.head,m=duck.m,L=[c(0,8.6,12.6,'t'),c(1,12.6,9.6,'t'),c(2,6.6,4.2,'n'),c(3,4.2,4.3,'n'),cap(on(h,m,.3,.2,0),on(h,m,.6,.2,0),7.3*S,7.3*S,'h',duck),cap(on(h,m,6,-1,0),on(h,m,13,-1.9,0),2.6*S,2.4*S,'b',duck),c(5,5.6,1.7,'r')];if(DV.wing<.3)L.push(c(6,4,3.6,'w'),c(7,3.6,2.3,'w'),c(8,4,3.6,'w'),c(9,3.6,2.3,'w'));L.push(c(10,2.1,1.8,'l'),c(11,1.9,1.6,'l'),c(12,2.1,1.8,'l'),c(13,1.9,1.6,'l'));return L}
const guyHull=()=>guySkin.prims.map(p=>{const c=cap(guySkin.at(p[0],p[1]),guySkin.at(p[0],p[3]),p[2]*SG,p[4]*SG,p[0]>4&&p[0]<11?'a':p[0]===3||p[0]===4?'h':'g',guy);c.i=p[0]>7?1:0;return c});
const kitHull=()=>{const L=[];for(const[u,y]of[[127.4,3.6],[130.2,10.6],[133,17.8],[135.6,24.4]])L.push(cap(gAt(u,y,-20),gAt(u,y,20),3.2*SG,3.2*SG,'k'));{const[o,X,Y]=sackAxes(sack,bowl.x,bowl.z,S),q=(x,y)=>[0,1,2].map(i=>o[i]+X[i]*x+Y[i]*y);for(const[y,x,r]of[[10,7,9],[24,7,9],[38,8,7.5]])L.push(cap(q(-x,y),q(x,y),r*S,r*S,'k'))}L.push(cap([stump.x,-20*S,stump.z],[stump.x,-6*S,stump.z],26*S,26*S,'s'));{const c=cos(board.yaw)*S,n=sin(board.yaw)*S,q=(x,y)=>cap([board.x-x*c,y*S,board.z-x*n],[board.x+x*c,y*S,board.z+x*n],7*S,7*S,'r');L.push(q(23,4))}L.push(cap([pad.x,-10*S,pad.z],[pad.x,-9.9*S,pad.z],20*S,20*S,'d'),cap([bowl.x,-14*S,bowl.z],[bowl.x,-14.1*S,bowl.z],22*S,22*S,'d'));const c=cos(box.yaw),n=sin(box.yaw),B=(X,Y,Z)=>[box.x+(X*c-Z*n)*S,Y*S,box.z+(X*n+Z*c)*S];for(const y of[5,16,27])for(const k of[1,-1])L.push(cap(B(-31,y,24*k),B(31,y,24*k),4*S,4*S,'x'),cap(B(32*k,y,-22),B(32*k,y,22),4*S,4*S,'x'));return L};

/* pushing */
function shove(e,H,x,z,y=0){e.x+=x;e.z+=z;e.y+=y;for(const f of e.feet)if(!f.loc){f.x+=x;f.z+=z;f.fx+=x;f.fz+=z}for(const c of H){c.a[0]+=x;c.a[1]+=y;c.a[2]+=z;c.b[0]+=x;c.b[1]+=y;c.b[2]+=z}}
const away=(c,x,z)=>{const w=smooth(0,.4*c.R,c.h);let a=c.h>.01?c.dx/c.h*w:0,b=c.h>.01?c.dz/c.h*w:0;const l=hypot(x,z)||1;a+=x/l*(1-w);b+=z/l*(1-w);const m=hypot(a,b)||1;return[a/m,b/m]};   // which way is out
const twist=(e,c,nx,nz,k)=>{e.yv+=clamp(((c.x-e.x)*nz-(c.z-e.z)*nx)/(30*S),-1,1)*min(6,c.dep/S)*k};
function against(e,H,Q,mode,ok,budget=5*S){                    // an animal and something that will not move
  for(let i=0;i<4&&budget>.1;i++){const c=deepest(H,Q,mode,ok);if(!c||c.dep<.08)return;const k=min(c.dep,budget);budget-=k;e.touch=now;
    if(mode==='up'){shove(e,H,0,0,k);continue}
    if(mode==='free'){const d=c.d||1,n=[c.dx/d,c.d?c.dy/d:1,c.dz/d];shove(e,H,n[0]*k,n[2]*k,n[1]*k);const v=e.vx*n[0]+e.vy*n[1]+e.vz*n[2];if(v<0){e.vx-=n[0]*v;e.vy-=n[1]*v;e.vz-=n[2]*v}continue}
    const[nx,nz]=away(c,e.x-(c.x-c.dx),e.z-(c.z-c.dz));shove(e,H,nx*k,nz*k);twist(e,c,nx,nz,.16);const v=e.vx*nx+e.vz*nz;if(v<0){e.vx-=nx*v;e.vz-=nz*v}}
}
const RESTING={nap:4,eat:4,drink:3,perch:9,keys:9,groom:2,snuggle:2.5,preen:1.6,share:2,hug:2};
function apart(){                                              // cat and duck share the push by weight, and by who was busy
  if(hypot(cat.x-duck.x,cat.z-duck.z)>130*S)return;let budget=9*S;const mc=(RESTING[cat.state]||1)*1.3,md=RESTING[duck.state]||1;
  for(let i=0;i<4&&budget>.1;i++){const c=deepest(HC,HD,'flat');if(!c||c.dep<.08)return;const k=min(c.dep,budget),[nx,nz]=away(c,cat.x-duck.x,cat.z-duck.z),s=md/(mc+md);budget-=k;cat.touch=duck.touch=now;
    shove(cat,HC,nx*k*s,nz*k*s);shove(duck,HD,-nx*k*(1-s),-nz*k*(1-s));twist(cat,c,nx,nz,.12);twist(duck,c,-nx,-nz,.2);
    const v=(cat.vx-duck.vx)*nx+(cat.vz-duck.vz)*nz;if(v<0){const J=-v*1.15/(1/mc+1/md);cat.vx+=nx*J/mc;cat.vz+=nz*J/mc;duck.vx-=nx*J/md;duck.vz-=nz*J/md;
      if(v<-110*S&&(duck.bonk||0)<now){duck.bonk=now+2.5;Q.hx-=60;Q.cx-=50;puff('grass',[c.x,2,c.z],4,{s:60,up:80});if(!duck.air&&duck.water<.4&&!['flee','charge','race'].includes(duck.state)){quack();duck.vy=120*S;duck.air=true;duck.cool=max(duck.cool,.8);DQ.wing=14}}}}
}

/* the ball: a real sphere */
const BUSY=new Set(['kick','hug','snatch','pounce','dip','wiggle']);
const foes=()=>{const legs=!ball.held&&!BUSY.has(cat.state)&&now>(ball.loose||0),arms=now>(ball.loose||0);return[...HC.filter(q=>q.t!=='l'||legs),...HD.filter(q=>q.t!=='l'&&q.t!=='w'),...(arms?HG:HG.filter(q=>q.t!=='a')),...HK,...(mug.by?[]:[mugCap()]),...(ball.held?[]:[yarnCap()])]};
const orbCap=b=>cap([b.x,b.h+b.r,b.z],[b.x,b.h+b.r,b.z],b.r,b.r,'o',b),yarnCap=()=>orbCap(yarn);
const floorAt=(x,z)=>{const[u,w]=gLocal(x,z);return u>97&&u<127&&abs(w)<23?2.6*SG:0};
function struck(q,v){                                          // somebody just got hit by it
  if(q.o===yarn)return;if(q.o===mug){shovedCup(v*.02);return}if(q.o===guy){if(v>150*S)bump(q.t==='h'?.8:.5);return}if(!q.o||v<230*S||(q.o.bonk||0)>now)return;q.o.bonk=now+3;
  if(q.o===duck){quack();if(duck.water<.4&&duck.state!=='flee')dgo('flee')}else if(q.t==='h'&&FREE.has(cat.state)&&!cat.air&&!cat.hop&&cat.y<4&&v>330*S){say('cat','bonk',.8);go('daze')}else{Q.hy-=70;mind.focus=min(1,mind.focus+.3)}}
function rebound(b,L){                                         // loose: bounce off whatever it meets
  const P={a:0,b:0,ra:b.r,rb:b.r};for(let i=0;i<3;i++){let hit=0;for(const q of L){P.a=P.b=[b.x,b.h+b.r,b.z];meet(P,q);const R=Z[4]+.6*S;if(Z[3]>=R)continue;hit=1;let d=Z[3]||1,nx=Z[0]/d,ny=Z[1]/d,nz=Z[2]/d,k=R-Z[3];if(b.h<1.5*S&&ny<.25){const h=hypot(nx,nz)||1;k=sqrt(max(0,R*R-Z[1]*Z[1]))-Z[3]*h;nx/=h;nz/=h;ny=0}
      b.x+=nx*k;b.z+=nz*k;b.h=max(0,b.h+ny*k);const o=q.o&&q.o!==guy&&q.o!==b?q.o:null,v=(b.vx-(o?o.vx:0))*nx+b.vh*ny+(b.vz-(o?o.vz:0))*nz;if(v<0){const J=-v*(v<-130*S?1.5:1);b.vx+=J*nx;b.vh+=J*ny;b.vz+=J*nz;if(o&&!o.held){o.vx-=J*nx*(b===ball?.2:.05);o.vz-=J*nz*(b===ball?.2:.05)}if(b===ball){if(v<-90*S)b.sq=max(b.sq,min(.5,-v/(1300*S)));struck(q,-v)}}}if(!hit)break}
}
function underHand(){                                          // held: exactly under the cursor on screen, resting on whatever is really there
  const b=ball,y=b.sy,L=foes().filter(q=>q.o||!('xsrd'.includes(q.t)||q.t==='k'&&hypot(q.a[0]-jar.x,q.a[2]-jar.z)<40*S)).filter(q=>{const p=pr(q.a),u=pr(q.b),dx=u[0]-p[0],dy=u[1]-p[1],t=clamp(((b.x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy||1),0,1);return hypot(b.x-p[0]-dx*t,y-p[1]-dy*t)<b.r+max(q.ra,q.rb)+2*S});let h=b.h,on1=null;const P={a:0,b:0,ra:b.r,rb:b.r};
  for(let i=0;i<48;i++){const c=[b.x,h+b.r,(y+(h+b.r)*CU)/K];P.a=P.b=c;let m=0;for(const q of L){meet(P,q);const s=Z[4]+.6*S-Z[3];if(s>m){m=s;on1=q}}if(m<.12)break;h+=max(m*.8,1.2*S)}
  b.h=h;b.z=(y+(h+b.r)*CU)/K;b.on=on1?on1.o||'kit':null;if(b.on===guy&&h>8*SG&&b.speed>140*S&&guy.state==='type'&&guy.t>2.5){mood('look');guy.jv+=1.5}
}

function shovedCup(k){mug.ux+=rand(-1,1)*k*.12;mug.svx+=rand(-1,1)*k*3;if(k>5&&(mug.told||0)<now){mug.told=now+6;mood('look');say('guy',pick(['hey','careful','my coffee']),1)}}
function cupContacts(){                                        // light enough to be moved by a paw, and it stays in its corner of the blanket
  const m=mug;if(m.by)return;const x0=m.x,z0=m.z,L=[...HC,...HD.filter(q=>q.t!=='w')];if(hypot(cat.x-m.x,cat.z-m.z)<120*S||hypot(duck.x-m.x,duck.z-m.z)<90*S||!ball.gone&&dist(ball,m)<60*S)for(let i=0;i<3;i++){
    const c=deepest([mugCap()],[...L,...(!ball.gone&&ball.h<12*S?[orbCap(ball)]:[]),...HG,...HK.filter(q=>q.t==='k')],'flat');if(!c||c.dep<.05)break;const o=c.q.o||{x:m.x-c.dx,z:m.z-c.dz},[nx,nz]=away(c,m.x-(c.x-c.dx),m.z-(c.z-c.dz)),k=min(c.dep,5*S);m.x+=nx*k;m.z+=nz*k}
  const[u,w]=gLocal(m.x,m.z),q=cat.state==='cup'&&cat.d.on;if(q)cat.d.u0??=clamp(u,88,122);const p=gSpot(q?cat.d.u0:clamp(u,88,122),clamp(w,-62,q&&cat.d.s>0?max(-62,m.home[1]):-31));   // a paw slides it sideways, it doesn't roll away
  m.x=p[0];m.z=p[1];const dx=m.x-x0,dz=m.z-z0;if(dx||dz){m.ux+=dx*.05;m.uz+=dz*.05;m.svx-=dx*1.5;m.svz-=dz*1.5;m.slid=(m.slid||0)+hypot(dx,dz)}
  for(const[e,H]of[[cat,HC],[duck,HD]])if(e.y<4&&!e.air)against(e,H,[mugCap()],'flat',(p,q)=>p.t!=='w'&&!(e===cat&&cat.state==='cup'&&p.t==='l'),4*S)}
function cupStep(h){const m=mug;[m.tx,m.ux]=spring(m.tx,m.ux,0,320,.3,h);[m.tz,m.uz]=spring(m.tz,m.uz,0,320,.3,h);[m.sx,m.svx]=spring(m.sx,m.svx,0,90,.12,h);[m.sz,m.svz]=spring(m.sz,m.svz,0,90,.12,h);m.tx=clamp(m.tx,-.3,.3);m.tz=clamp(m.tz,-.3,.3);m.cool-=h;
  if(Math.random()<h*2.2)bits.length<100&&bits.push({kind:'steam',x:m.x+rand(-3,3)*SG,y:m.h+12*SG,z:m.z+rand(-2,2)*SG,vx:0,vz:0,vy:15*SG,a:0,va:0,t:0,life:rand(1.5,2.3),r:rand(.8,1.3),wait:0});
  const p=pad;[p.down,p.v]=spring(p.down,p.v,now-p.t<.16?1:p.hot*-.18,900,.5,h);}
function clutch(b){                                            // between his front paws, never in his chest
  const F=HC.filter(q=>q.t!=='l'),r=b.r+.4*S;let p=place(cat,GRIP(b.r/S),0,0);p[1]=b.r+cat.y;p=outOf(p,F,r);const q=outOf([lerp(b.x,p[0],.4),lerp(b.h+b.r,p[1],.4),lerp(b.z,p[2],.4)],F,r);b.x=q[0];b.z=q[2];b.h=max(0,q[1]-b.r)}
const keepIn=(e,H)=>{                                             // in the box means in the box: whatever is below the rim stays between the walls
  const c=cos(box.yaw),n=sin(box.yaw),M=[1e9,-1e9,1e9,-1e9];for(const q of H){if(q.t==='w')continue;for(const[p,r]of q.t==='r'?[[q.a,q.ra]]:[[q.a,q.ra],[q.b,q.rb]]){if(p[1]-r*.6>29*S)continue;const X=p[0]-box.x,Zz=p[2]-box.z,a=X*c+Zz*n,b=-X*n+Zz*c;M[0]=min(M[0],a-r);M[1]=max(M[1],a+r);M[2]=min(M[2],b-r);M[3]=max(M[3],b+r)}}
  if(M[0]>1e8)return;const go=(lo,hi,l)=>hi-lo>2*l?-(lo+hi)/2:lo<-l?-l-lo:hi>l?l-hi:0,a=go(M[0],M[1],32.4*S),b=go(M[2],M[3],24.4*S);if(a||b)shove(e,H,(a*c-b*n)*.35,(a*n+b*c)*.35)};
const onto=(e,q)=>q.t==='s'&&(e.up===stump||e.hop?.on===stump)||q.t==='r'&&(e.up===board||e.hop?.on===board);
const dish=(p,q)=>q.t!=='d'||p.t==='l'||p.t==='t';           // heads may go over a bowl, feet may not go through it
const covered=e=>{if(e.in||e.hop||e.air||e.up||e.y>8*SG)return false;const c=cos(box.yaw),n=sin(box.yaw),x=(e.x-box.x)/S,z=(e.z-box.z)/S;return abs(x*c+z*n)<37&&abs(z*c-x*n)<29};
function collide(){
  if(covered(cat)){cat.in=true;go('sit');hopOut(2*cat.x-box.x,2*cat.z-box.z)}if(covered(duck))duck.in=true;
  HC=catHull(catBones(cat,V));HD=duckHull(duckBones(duck,DV));guySkin.pose(guyBones(),SG);HG=guyHull();HK=kitHull();
  const soft=cat.state==='keys',body=q=>q.t!=='l',up=cat.y>6*SG,nearGuy=e=>hypot(e.x-gAt(20,0,0)[0],e.z-gAt(20,0,0)[2])<230*SG;
  for(let i=0;i<2;i++){
    if(!cat.in&&!duck.in&&!cat.up&&!duck.up)apart();
    const inside=e=>e.in||e.hop&&dist({x:e.hop.to[0],z:e.hop.to[1]},box)<30*S,cx=inside(cat),dx=duck.in;
    if(nearGuy(cat)){const arms=(p,q)=>!(soft&&q.t==='a');
      if(cat.air||cat.hop?.go)against(cat,HC,HG,'free',(p,q)=>body(p)&&q.t!=='a');
      else if(up){against(cat,HC,HG,'up',(p,q)=>p.t==='t'&&q.t==='g',5*S);against(cat,HC,[...HG,...HK],'flat',(p,q)=>body(p)&&(q.t==='h'||q.t==='k'),4*S)}
      else against(cat,HC,HG,'flat',arms)}
    if(cat.up?cat.air:!up||cat.air)against(cat,HC,HK,cat.air?'free':'flat',(p,q)=>!(cx&&q.t==='x')&&!onto(cat,q)&&dish(p,q));
    if(cat.up&&!duck.up&&!duck.in)against(duck,HD,HC,'flat',p=>p.t!=='w',6*S);if(duck.up&&!cat.up&&!cat.in)against(cat,HC,HD,'flat',undefined,6*S);
    if(nearGuy(duck))against(duck,HD,HG,duck.air&&duck.y>12*S?'free':'flat',(p,q)=>p.t!=='w');if(duck.water<.4&&(!duck.up||duck.air))against(duck,HD,HK,duck.air?'free':'flat',(p,q)=>p.t!=='w'&&!(dx&&q.t==='x')&&!onto(duck,q)&&dish(p,q));
  }
  if(cat.in&&!cat.hop&&!cat.air&&dist(cat,box)<36*S)keepIn(cat,HC);if(duck.in&&!duck.air&&dist(duck,box)<36*S)keepIn(duck,HD);cupContacts();if(yarn.caught)clutch(yarn);const b=ball;if(b.gone)return softly();
  if(b.caught)clutch(b);
  else if(b.held){underHand();
    if(b.on===cat||b.on===duck){const e=b.on,H=e===cat?HC:HD,P=[cap([b.x,b.r,(b.sy+b.r*CU)/K],[b.x,b.r+.1,(b.sy+b.r*CU)/K],b.r,b.r,'o')],c=!e.air&&deepest(H,P,'flat',body);if(c&&c.dep>.1){const[nx,nz]=away(c,e.x-b.x,e.z-P[0].a[2]),k=min(c.dep,3.2*S);shove(e,H,nx*k,nz*k);twist(e,c,nx,nz,.2);e.touch=now;underHand()}}}   // lean on them and they move over; go fast and it hops across their backs
  else rebound(b,foes());
  softly();
}
const softly=()=>{const t=cat.tailMid||[0,0,0],n=q=>hypot((q.a[0]+q.b[0])/2-t[0],(q.a[2]+q.b[2])/2-t[2])<95*S;cat.soft=[...HG.filter(q=>q.t!=='a'),...HD.filter(q=>q.t==='t'||q.t==='h'),...HK,mugCap()].filter(n);if(!ball.gone&&!ball.caught)cat.soft.push(cap([ball.x,ball.h+ball.r,ball.z],[ball.x,ball.h+ball.r,ball.z],ball.r,ball.r,'o'))};
