// Nori the cat: body and poses.
/* ───────── Nori, the cat ───────── */
const BASE={py:37,cy:38.5,px:-25,cx:23,my:-1,hx:15,hy:19,hz:0,hroll:0,pitch:0,roll:0,earB:0,lid:1,tilt:0,pup:.5,smile:0,mouth:0,tongue:0,nod:0,tA:1,tC:.06,tL:0,puff:0,wob:0,sw:7,hw:8.8,bd:0,t0:0,cu:0};
const SK={py:[340,.5],cy:[340,.5],hy:[270,.52],hx:[270,.6],my:[300,.55],hroll:[160,.6],roll:[120,.72],pitch:[230,.8],earB:[320,.45],lid:[900,1],smile:[500,1],mouth:[700,.8],pup:[130,1],nod:[420,.7],wob:[900,.9],cu:[34,1]};
const GRIP=r=>30+r*.55;                                         // how far in front of him a ball sits when he has his paws on it
const T={...BASE},V={...BASE},Q=Object.fromEntries(Object.keys(BASE).map(k=>[k,0]));
const POSE={
  stand:{f:[[24,0,9],[24,0,-9],[-28,0,10],[-28,0,-10]]},
  sit:{sw:3.4,hw:8.4,py:15,cy:38,px:-17,cx:2,my:2,hx:9,hy:20,tA:-.3,tC:0,t0:.5,tL:.15,f:[[12,0,4.6],[12,0,-4.6],[2,0,16],[2,0,-16]]},
  crouch:{py:21,cy:18,px:-25,cx:22,my:0,hx:19,hy:11,tA:-.02,tC:.01,f:[[30,0,11],[30,0,-11],[-22,0,13],[-22,0,-13]]},
  bow:{py:37,cy:15,px:-23,cx:18,my:0,hx:18,hy:10,tA:1.3,tC:.06,f:[[44,0,9],[44,0,-9],[-26,0,11],[-26,0,-11]]},
  rear:{py:28,cy:55,px:-13,cx:3,my:1,hx:8,hy:20,tA:.05,tC:.05,f:[[22,46,8],[22,52,-8],[-11,0,12],[-11,0,-12]]},
  eat:{py:33,cy:23,px:-25,cx:21,my:-1,hx:20,hy:4,tA:.5,tC:.08,f:[[25,0,11],[25,0,-11],[-28,0,11],[-28,0,-11]]},
  loaf:{py:16,cy:15,px:-20,cx:13,my:2,hx:14,hy:14,tA:-.2,tC:0,tL:.2,f:[[18,0,7],[18,0,-7],[-10,0,13],[-10,0,-13]]},
  curl:{py:15,cy:15,px:-18,cx:13,my:1.5,hx:13,hy:12,cu:1,tA:-.2,tC:0,tL:.2,f:[[16,0,7],[16,0,-7],[-10,0,11],[-10,0,-11]]},
  coil:{py:14,cy:17,px:-13,cx:5,my:2,hx:6,hy:20,sw:4,hw:7,tA:1.45,tC:.01,f:[[9,0,6],[9,0,-6],[-6,0,10],[-6,0,-10]]},
  rise:{py:24,cy:50,px:-9,cx:0,my:1,hx:6,hy:20,sw:4,hw:7,tA:1.2,tC:0,f:[[14,44,6],[14,48,-6],[-8,-1,8],[-8,-1,-8]]},
  ride:{py:25,cy:25,px:-19,cx:17,my:1,hx:16,hy:16,sw:5,hw:6,tA:1.1,tC:.05,f:[[19,0,6],[19,0,-6],[-19,0,6],[-19,0,-6]]},
  peek:{py:13,cy:14,px:-14,cx:5,my:1,hx:5,hy:21,sw:4,hw:7,tA:1.25,tC:.03,tL:.05,f:[[9,0,6],[9,0,-6],[-5,0,11],[-5,0,-11]]},
  air:{py:37,cy:39,px:-31,cx:29,my:0,hx:17,hy:15,tA:.2,tC:-.03,f:[[46,24,8],[45,28,-8],[-46,14,9],[-44,18,-9]]},
  tuck:{py:37,cy:36,px:-22,cx:22,my:5,hx:16,hy:17,tA:1.1,tC:.04,f:[[34,8,9],[32,12,-9],[-18,12,10],[-16,16,-10]]},
  hug:{py:17,cy:18,px:-20,cx:17,my:-2,hx:14,hy:14,tA:.1,tC:.02,roll:1.75,f:[[43,-1,12],[43,-1,-12],[20,0,9],[20,0,-9]]},
  back:{py:17,cy:17,px:-21,cx:19,my:0,hx:19,hy:3,tA:0,tC:0,roll:2.75,f:[[26,-2,9],[24,-2,-9],[-14,-4,12],[-16,-4,-12]]},
};
const cat={x:0,z:0,y:0,vx:0,vz:0,vy:0,wx:0,wz:0,yaw:.4,yv:0,fy:.4,roll:0,pitch:0,bend:0,yr:13.6,kx:.86,ky:.86,kz:.74,air:false,cyc:0,feet:mkFeet(4),dry:true,back:false,loose:false,hyaw:1.2,hyv:0,hpit:.4,hpv:0,look:[0,0,0],cam:0,gx:0,gy:0,state:'sit',t:0,d:{},cool:0,kicks:0,ear:[0,0],earV:[0,0],earN:2,blink:0,nextBlink:2,breath:0,swish:1,stars:0,skid:0,head:[0,0,0],hop:null,rs:1};
const tail=Array.from({length:14},()=>({a:0,v:0,l:0,lv:0}));
/* asleep he really is a ring: rump, back, chest and head go round a circle, and the tail closes it */
const CURL={sp:[[-13.4,11.6,2.2],[-8.6,12.6,-10.6],[4.6,12.8,-12.9],[13.4,12,-3]],hd:[7.5,13.6,12.5],f:[[-1,0,22],[11,0,24],[-7,0,16],[-13,0,10]],tl:i=>{const a=2.95-i/14*2.2,r=18.6+(i/14)**1.3*13.6;return[cos(a)*r,lerp(7,3.6,smooth(0,4,i)),sin(a)*r+1.5]}};
const pose=(n,x)=>{const p=POSE[n];for(const k in p)if(k!=='f')T[k]=p[k];if(x)Object.assign(T,x);p.f.forEach((f,i)=>{cat.feet[i].t=[...f]})};
const paw=(i,X,Y,Z,w=1)=>{const f=cat.feet[i];f.ov=w;f.o=[X,Y,Z]};
const lookAt=(x,y,z)=>{cat.look=[x,y,z];cat.cam=0},lookMe=()=>{cat.cam=1},lookBall=()=>{if(!ball.gone)lookAt(ball.x,ball.h+ball.r,ball.z)};
function catBones(e,v){                                        // 4 spine, head, 2 ears, 4 legs of 3, 7 tail
  const P=(X,Y,Z)=>place(e,X,Y,Z),R=dirOf(e,0,0,1),ct=cos(e.yaw),st=sin(e.yaw),o=[],sp=[0,1,2,3].map(i=>{const t=i/3,a=(1-t)*(1-t),b=2*t*(1-t),d=t*t,q=(p,m,n)=>a*p+b*(2*m-(p+n)/2)+d*n;return P(q(v.px,(v.px+v.cx)/2,v.cx),q(v.py,(v.py+v.cy)/2+v.my,v.cy),v.wob*(1-t))});
  const rel=clamp(wrap(e.hyaw-e.yaw),-2.2,2.2),cu=v.cu>.004?v.cu:0,cs=e.cs||1,ck=e.in&&!e.rest?.86:1,C=([X,Y,Zz])=>[e.x+(X*ct-Zz*cs*st)*S*ck,e.y+Y*S,e.z+(X*st+Zz*cs*ct)*S*ck],br=sin(e.breath)*.55;let hd=P(v.cx+v.hx-(1-cos(rel))*6,v.cy+v.hy,v.hz+sin(rel)*7);if(cu){for(let i=0;i<4;i++){const c=C(CURL.sp[i]);if(i%3)c[1]+=br*S;sp[i]=mix3(sp[i],c,cu)}hd=mix3(hd,C(CURL.hd),cu);hd[1]+=br*.4*S*cu}
  const across=(a,b)=>{if(!cu)return R;const l=hypot(b[0]-a[0],b[2]-a[2])||1;return norm(mix3(R,[-(b[2]-a[2])/l,0,(b[0]-a[0])/l],cu))},m=basis(e.hyaw,e.hpit+v.nod,v.hroll+e.roll*.2);e.head=hd;e.m=m;e.sp=sp;
  for(let i=0;i<3;i++)o.push([sp[i],sp[i+1],across(sp[i],sp[i+1])]);o.push([sp[3],hd,across(sp[3],hd)],[hd,add(hd,m.F,S),m.R]);
  for(const s of[1,-1]){const w=e.ear[s>0?0:1]+v.earB;o.push([on(hd,m,-.5,10.9,s*9.6),on(hd,m,-1-w*6,20.4-w*7,s*(12.2+w*4.5)),m.R])}
  e.feet.forEach((f,i)=>{const fr=i<2,s=i%2?-1:1;let hip=fr?P(v.cx,v.cy-6,s*v.sw):P(v.px+5,v.py-4,s*v.hw+v.wob);let g=0;if(!e.rest&&e.y>3*SG)g=e.up?e.y:clamp(terrain(f.x,f.z),e.y-9*S,e.y+7*S);let ft=f.loc?P(...f.l):[f.x,g+f.h,f.z];if(f.ov>0)ft=mix3(ft,P(...f.o),f.ov);if(cu){hip=mix3(hip,add(sp[fr?3:0],[0,-5*S,0]),cu);ft=mix3(ft,C(CURL.f[i]),cu)}
    const up=f.loc||f.ov>.4?.4:1,pw=[ft[0],ft[1]+4.4*S*up,ft[2]],an=fr?[pw[0]-ct*1.2*S,pw[1]+2.8*S*up,pw[2]-st*1.2*S]:[pw[0]-ct*3.8*S*up,pw[1]+3.4*S*up,pw[2]-st*3.8*S*up],[kn,a2]=ik(hip,an,(fr?12:12.4)*S,(fr?12.8:12)*S,fr?[-ct,.15,-st]:[ct,.35,st]),p2=add(pw,sub(a2,an)),d=up<1?norm(sub(a2,kn)):[ct,0,st];
    o.push([hip,kn,R],[kn,a2,R],[a2,add(p2,d,3.8*S),R])});
  let X=v.px-10,Y=v.py+5,Z=v.wob,hg=v.t0;const tp=[P(X,Y,Z)];for(const q of e.tail||tail){hg+=q.l;X-=cos(q.a)*cos(hg)*4.9;Y+=sin(q.a)*4.9;Z+=cos(q.a)*sin(hg)*4.9;let t=P(X,Y,Z);if(cu)t=mix3(t,C(CURL.tl(tp.length)),cu);if(!e.rest){const g=(e.air?-1e3:e.up?(hypot(t[0]-e.up.x,t[2]-e.up.z)<(e.up.r||8)*S?e.y:0):e.y>3*SG?terrain(t[0],t[2]):0)+3.4*S;if(t[1]<g){t[1]=g;if(abs(e.roll)<.5)Y=max(Y,(g-e.y)/S/e.ky)}}tp.push(e.rest?t:e.in&&!e.air||e.hop?.into&&e.hop.go&&e.vy<=0&&e.y<30*S?boxed(t,5):offBox(!e.soft||!e.soft.length?t:outOf(t,e.soft,3.7*S)))}
  for(let i=0;i<14;i++)o.push([tp[i],tp[i+1],cu>.5?across(tp[i],tp[i+1]):R]);e.tip=tp[14];e.tailMid=tp[7];return o;
}
let catSkin,HEAD=[],CC,duckSkin,DHEAD=[];
function makeCat(){
  const B0=atRest(cat,e=>{e.tail=Array.from({length:14},()=>({a:.5,l:0}));e.feet=POSE.stand.f.map(([x,,z])=>({x:x*e.kx,z:z*e.kz,h:0,ov:0,loc:0}));const b=catBones(e,BASE);HEAD=[...e.head];return b}),q=[],bone=(b,ra,rb,k=6)=>q.push([b,B0[b][0],ra,B0[b][1],rb,k]),hp=(a,ra,b,rb,k)=>q.push([4,add(HEAD,a),ra,add(HEAD,b),rb,k]);
  bone(0,12.8,11.4,9);bone(1,11.2,10.8,8);bone(2,10.8,11,8);bone(3,9.8,9.2,8);hp([0,.6,3.3],14.6,[0,.6,-3.3],14.6,6);hp([2.6,-4.2,5.2],11.2,[2.6,-4.2,-5.2],11.2,6);hp([12.3,-5.7,1.5],3.6,[12.3,-5.7,-1.5],3.6,4.5);
  bone(5,6.2,1.7,3);bone(6,6.2,1.7,3);for(let i=0;i<4;i++){const f=i<2,b=7+i*3;bone(b,f?6.2:8,f?5:7,f?7:9);bone(b+1,f?5.1:6.2,4.2,5);bone(b+2,4.3,4.7,4)}for(let i=0;i<14;i++)bone(19+i,3.5-i*.035,3.47-i*.035,4);
  catSkin=new Skin(B0,q,1.45);const a=B0[3][0],d=norm(sub(HEAD,a));CC={C0:add(a,d,4.4),CA:d};
}
function goTo(e,x,z,sp,stop=6){                                // follow the way there, round each other, and slow down in time
  [x,z]=reach(e,x,z);const d=hypot(x-e.x,z-e.z),dt=min(.05,max(0,now-(e.gt||now))),fresh=now-(e.gt||-9)>.3;e.gt=now;if(d<stop*S){e.wx=e.wz=0;e.st=0;return true}const w=way(e,x,z);
  if(fresh||!e.pg||hypot(x-e.pg[0],z-e.pg[1])>40*S){e.pg=[x,z];e.pb=e.togo;e.pt=now}else if(e.togo<e.pb-5*S){e.pb=e.togo;e.pt=now}if(!e.air&&!e.hop&&(now-e.pt>2.4||e.noway>9)){e.pt=now;e.noway=0;e.fed=1}   // no nearer for a while: find something else to do
  let ux=w[0]-e.x,uz=w[1]-e.z,l=hypot(ux,uz)||1;ux/=l;uz/=l;
  const o=e===cat?duck:cat,R=42*S,px=o.x-e.x,pz=o.z-e.z,q=hypot(px,pz),al=px*ux+pz*uz,sd=px*uz-pz*ux;if(!(resting(e)||o.y>8*S||q>R*2.6||al<0||al>d+R*.3||abs(sd)>R||hypot(x-o.x,z-o.z)<R*1.35)){const k=(1-abs(sd)/R)*1.5*(sd>0?1:-1);ux-=uz*k;uz+=ux*k;const h=hypot(ux,uz);ux/=h;uz/=h}
  if(inQuiet(e.x,e.z))sp=min(sp,e===cat?52:70);                // on tiptoe past the cup
  e.st=hypot(e.vx,e.vz)<11*S&&!e.air&&!e.hop?(e.st||0)+dt:0;if(e.st>.6){e.st=0;const a=atan2(uz,ux),r=min(84*S,max(40*S,d));if(e===duck){if(duck.water<.4)dhop(clamp(e.x+cos(a)*r,40*S,W-40*S),clamp(e.z+sin(a)*r,ZT,ZB))}else if(e.y<8*SG)e.hop={t:0,to:[clamp(e.x+cos(a)*r,40*S,W-40*S),clamp(e.z+sin(a)*r,ZT,ZB)],up:30}}
  const v=min(sp*S,d*5+20*S);e.wx=ux*v;e.wz=uz*v;return false;
}
const crosses=(u0,w0,u1,w1)=>{let b=null,m=1e9;for(let i=0;i<=18;i++){const t=i/18,u=lerp(u0,u1,t),w=abs(lerp(w0,w1,t)),q=wide(u);if(q&&w<q+3&&w<m){m=w;b=u}}return b};
const INTO=t=>smooth(0,.74,t),OUTOF=t=>smooth(.17,1,t);          // over a wall: across first and then down, or up first and then across
function leap(e,x,z,clear,h1,ease){                            // a real jump: just high enough for where it starts and where it lands
  const g=1500*S,y1=h1??(e===cat?terrain(x,z):0),top=max(e.y,y1)+clear*S,vy=sqrt(2*g*(top-e.y)),t=vy/g+sqrt(2*(top-y1)/g);e.vy=vy;e.air=true;e.arc=ease?{t:0,T:t,x0:e.x,z0:e.z,x1:x,z1:z,f:ease}:null;e.vx=(x-e.x)/t;e.vz=(z-e.z)/t;e.wx=e.vx;e.wz=e.vz;if(e.y<4)puff('grass',[e.x,0,e.z],5,{s:70,up:90});return t}
function travel(x,z,sp,stop=6){                                // the cat's own way of getting places
  if(cat.in&&!cat.hop)return hopOut(x,z);if(cat.up&&!cat.hop&&!cat.air)return hopDown(x,z);const e=cat;if(!e.gentle&&e.y<8*SG&&inQuiet(x,z)&&!inQuiet(e.x,e.z)){const u=clamp(gLocal(x,z)[0],100,140);[x,z]=gSpot(u,-92)}   // he may look at the cup from here
  const ok=route(x,z,sp,stop)||!e.air&&!e.hop&&(e.touch||0)>now-.15&&hypot(x-e.x,z-e.z)<(e.ease||16)*S;if(ok)e.wx=e.wz=0;return ok}
function route(x,z,sp,stop){                                // how the cat gets anywhere: along the lawn, over him, onto him, or down off him
  const e=cat;if(e.hop)return false;const[u0,w0]=gLocal(e.x,e.z),[u1,w1]=gLocal(x,z),aboard=e.y>8*SG,inside=u1>-58&&u1<70&&abs(w1)<wide(u1)-3;
  if(aboard){if(inside)return goTo(e,...gSpot(clamp(u1,-20,62),clamp(w1,-7,7)),min(sp,170),stop);const s=sg(w1),u=clamp(lerp(u0,u1,.3),-50,62);e.hop={t:.05,to:gSpot(u,s*(wide(u)+33)),up:9};return false}
  const hit=crosses(u0,w0,u1,w1);if(!inside&&(hit===null||hit>58||u0>100&&u1>60))return goTo(e,x,z,sp,stop);
  const s=sg(w0);const u=clamp(inside?u1:hit,-64,60),q=gSpot(u,s*(wide(u)+31));
  if(hypot(e.x-q[0],e.z-q[1])<20*S||inside&&abs(u0-u)<12&&abs(w0)<wide(u)+44){const over=!inside&&(u<-10||Math.random()<.45);e.hop={t:0,to:over?gSpot(u,-s*(wide(u)+33)):gSpot(clamp(u,-8,58),0),up:over?15:13,over};return false}
  goTo(e,...q,sp,5);return false;
}
const offBox=t=>{const dx=(t[0]-box.x)/S,dz=(t[2]-box.z)/S;if(t[1]>34*S||abs(dx)>50||abs(dz)>50)return t;const c=cos(box.yaw),n=sin(box.yaw),a=dx*c+dz*n,b=-dx*n+dz*c,p=38.5-abs(a),q=30.5-abs(b);if(p<=0||q<=0)return t;if(min(p,q)>7)return[t[0],lerp(t[1],34*S,.9),t[2]];const A=p<q?sg(a)*38.5:a,Bb=p<q?b:sg(b)*30.5;return[box.x+(A*c-Bb*n)*S,t[1],box.z+(A*n+Bb*c)*S]};   // a tail lies against the box, or over the edge, not through it
const box={x:0,z:0,yaw:.2,duck:false},boxed=(t,m)=>{const c=cos(box.yaw),n=sin(box.yaw),dx=(t[0]-box.x)/S,dz=(t[2]-box.z)/S,q=max(0,t[1]/S-27)*1.6,a=clamp(dx*c+dz*n,-33+m-q,33-m+q),b=clamp(-dx*n+dz*c,-25+m-q,25-m+q);return[box.x+(a*c-b*n)*S,t[1],box.z+(a*n+b*c)*S]},hopOut=(x,z)=>{const a=side(box,atan2(z-box.z,x-box.x),86,duck);cat.hop={t:0,to:[box.x+cos(a)*86*S,box.z+sin(a)*86*S],up:56};return false},
  hopDown=(x,z)=>{const o=cat.up,r=o===board?46:62,a=side(o,atan2(z-o.z,x-o.x),r,duck);cat.hop={t:0,to:[o.x+cos(a)*r*S,o.z+sin(a)*r*S],up:14};return false};
function hopStep(dt){                                          // coil, spring, stretch, gather, land
  const e=cat,j=e.hop;j.t+=dt;if(!j.go){e.wx*=.6;e.wz*=.6;e.fy=atan2(j.to[1]-e.z,j.to[0]-e.x);e.fyLock=true;pose(e.in?'coil':'crouch',e.in?{pup:.95}:{pup:.95,py:24,cy:21});if(j.t>(e.in?.2:.13)){j.go=1;j.out=e.in;j.into=hypot(j.to[0]-box.x,j.to[1]-box.z)<20*S;e.up=j.on||null;leap(e,...j.to,j.up,j.on?j.on.h*S:undefined,j.out?OUTOF:j.into?INTO:0)}return}
  const up=e.vy>0;if(j.out&&up&&e.y<34*S)pose('rise',{pitch:.12});else if(j.into&&e.arc?.t>e.arc?.T*.5)pose('coil',{pup:1});else pose(up?'air':'tuck',{pitch:up?.34:-.24,tA:up?.1:1.1});if(!e.air){e.hop=null;e.in=dist(e,box)<24*S;if(e.up&&dist(e,e.up)>16*S)e.up=null;if(e.y>8*SG)bump(j.over?1:.8)}
}
function move(e,h,o){
  const acc=o.acc*S,dx=e.wx-e.vx,dz=e.wz-e.vz,d=hypot(dx,dz);if(!e.air){const k=min(1,acc*h/(d||1));e.vx+=dx*k;e.vz+=dz*k}else if(e.arc){const q=e.arc;q.t+=h;const p=q.f(min(1,q.t/q.T));e.vx=(lerp(q.x0,q.x1,p)-e.x)/h;e.vz=(lerp(q.z0,q.z1,p)-e.z)/h}e.x+=e.vx*h;e.z+=e.vz*h;const sp=hypot(e.vx,e.vz),run=sp>26*S&&!e.back&&!e.air&&!e.fyLock;if(run)e.fy=atan2(e.vz,e.vx);
  const a=clamp(wrap(e.fy-e.yaw),-1.9,1.9)*o.turn;e.yv+=(a-e.yv*2*.78*sqrt(o.turn))*h;e.yaw=wrap(e.yaw+e.yv*h);e.x=clamp(e.x,34*S,W-34*S);e.z=clamp(e.z,ZT,ZB);
  if(!e.air&&e.y<8*SG&&!(e===cat&&cat.state==='keys')){const[u,w]=gLocal(e.x,e.z),q=wide(u)+(e===cat?9:12)*S/SG;if(wide(u)&&abs(w)<q){const s=sg(w),p=gSpot(u,s*q);e.x=lerp(e.x,p[0],min(1,h*14));e.z=lerp(e.z,p[1],min(1,h*14))}}   // he is solid
  const g=e.up?e.up.h*S:e===cat?terrain(e.x,e.z):(e.base||0);
  if(e.air){e.vy-=1500*S*h;e.y+=e.vy*h;if(e.vy<0&&e.y<=g){e.y=g;e.land=-e.vy/S;e.vy=0;e.air=false;if(e.arc){e.arc=null;e.vx=e.vz=0}}}else if(e.y>g+7*S&&e===cat){e.air=true;e.vy=0}else if(e===cat&&g>e.y+9*SG&&e.y<8*SG&&cat.state!=='keys');else e.y+=(g-e.y)*min(1,h*18);
  return sp;
}
function catBody(h){
  const e=cat,sp0=hypot(e.vx,e.vz)/S,w0=hypot(e.wx,e.wz)/S,hard=sp0>190&&(e.vx*e.wx+e.vz*e.wz)<sp0*max(60,w0)*S*S*.25;e.skid+=((hard&&!e.air?1:0)-e.skid)*min(1,h*(hard?20:8));if(e.skid>.4&&Math.random()<h*40)puff('grass',[e.x,e.y,e.z],1,{s:50,up:80,vx:e.vx*.4,vz:e.vz*.4});
  move(e,h,{acc:e.skid>.3?1500:2100,turn:e.air?60:lerp(150,95,smooth(100,500,sp0))});
  if(e.land){const v=e.land;Q.py-=v*.2;Q.cy-=v*.27;Q.hy-=v*.18;if(v>220&&e.y<4)puff('grass',[e.x,0,e.z],4,{s:80,up:80});e.land=0}
  if(!e.air&&e.state!=='dip'&&e.state!=='drink'){const d=pondD(e.x,e.z);if(d<1.1){const a=atan2(e.z-pond.z,e.x-pond.x);e.x+=cos(a)*(1.1-d)*1000*S*h;e.z+=sin(a)*(1.1-d)*1000*S*h}}
  const sp=hypot(e.vx,e.vz)/S,g=smooth(250,370,sp),wk=e.air?0:smooth(14,60,sp)*(1-e.skid),L=lerp(28,60,smooth(60,430,sp)),duty=lerp(.62,.4,smooth(80,380,sp)),rate=clamp(sp*duty/L,1.2,4.8);
  stepFeet(e,h,{rate,duty,lift:lerp(7,12,g),off:[lerp(.25,.5,g),lerp(.75,.61,g),0,lerp(.5,.11,g)]});
  const ph=e.cyc*TAU,G=wk*g,k1=wk*(1-g);T.my+=cos(ph)*7*G;T.px+=cos(ph)*7*G;T.cx-=cos(ph)*6*G;T.py+=(sin(ph)*5+2)*G+sin(ph*2)*1.2*k1;T.cy+=(-sin(ph)*5+1)*G+sin(ph*2+1.6)*1.1*k1;T.wob+=sin(ph)*2*k1;T.hx+=5*G;T.hy-=5*G;T.earB+=.34*G;T.tA=lerp(T.tA,.34,G);
  if(e.skid>.02){T.py-=9*e.skid;T.cy+=3*e.skid;T.px+=7*e.skid;T.hx-=5*e.skid;T.tA=lerp(T.tA,1.3,e.skid)}if(wk<.2&&!e.air){T.py+=sin(e.breath)*.35;T.cy+=sin(e.breath-.4)*.6;T.hy+=sin(e.breath-.9)*.5}
  e.breath+=h*(V.cu>.5?1.5:lerp(2.6,8,smooth(100,450,sp)));for(const k in V){const[a,z]=SK[k]||[240,.75];[V[k],Q[k]]=spring(V[k],Q[k],T[k],a,z,h)}
  e.roll=V.roll*e.rs+clamp(e.yv*sp*.00028,-.34,.34);{const f=((e.wx-e.vx)*cos(e.yaw)+(e.wz-e.vz)*sin(e.yaw))/S;[e.lean,e.leanV]=spring(e.lean||0,e.leanV||0,e.air||e.back?0:clamp(f*.0011,-.19,.13),150,.5,h)}e.pitch=V.pitch+e.lean;e.bend+=(clamp(e.yv*1.5,-9,9)+V.bd-e.bend)*min(1,h*12);
  let hy,hp,gx=0,gy=0;if(e.fix)[hy,hp]=e.fix;else if(e.cam){hy=PI/2;hp=.68;gx=sin(now*.7)*.12}
  else{const dx=e.look[0]-e.head[0],dz=e.look[2]-e.head[2],du=e.look[1]-e.head[1],D=hypot(dx,dz);hy=D>8*S?atan2(dz,dx):e.hyaw;const tru=hy;hy+=.5*sin(wrap(PI/2-hy));hp=clamp(atan2(du,D+30*S)*.62,-.7,.95)+.26;gx=clamp(wrap(tru-e.hyaw)*1.7,-1,1);gy=clamp((hp-e.hpit)*2-.1,-1,1)}   // the face cheats a little towards us, as any animator would
  const lim=abs(e.roll)>1||V.cu>.3?3:1.95,want=e.yaw+clamp(wrap(hy-e.yaw),-lim,lim);e.hyv+=(clamp(wrap(want-e.hyaw),-2.4,2.4)*230-e.hyv*22.5)*h;e.hyaw=wrap(e.hyaw+e.hyv*h);[e.hpit,e.hpv]=spring(e.hpit,e.hpv,hp,210,.72,h);e.gx+=(gx-e.gx)*min(1,h*24);e.gy+=(gy-e.gy)*min(1,h*24);
  e.earN-=h;if(e.earN<0){e.earN=rand(1.2,4);e.earV[floor(rand(2))]+=pick([9,-7,11])}for(let i=0;i<2;i++)[e.ear[i],e.earV[i]]=spring(e.ear[i],e.earV[i],clamp(-Q.hy*.0016,-.2,.3),420,.32,h);
  if(T.pup>.92)e.nextBlink=max(e.nextBlink,.4);e.nextBlink-=h;if(e.nextBlink<0)e.nextBlink=Math.random()<.2?.22:rand(1.8,5);e.blink+=((e.nextBlink<.13?1:0)-e.blink)*min(1,h*45);
  wag(tail,V,e,h,V.tA-clamp(sp*.0006,0,.25)-clamp((e.air?e.vy:0)/S*.0012,-.6,.5));
}
function wag(tl,V,e,h,pv){const sw=e.swish;tl.forEach((s,i)=>{const n=i/13,k=lerp(520,170,n),wv=sin(now*(2.1+sw*2.6)-i*.42)*sw;[s.a,s.v]=spring(s.a,s.v,i?pv+V.tC*(1+n)+wv*.03*(i>5?1:.3):pv,k,.5,h);s.a=clamp(s.a,-1.6,3);[s.l,s.lv]=spring(s.l,s.lv,V.tL+wv*(.02+n*.075)+clamp(e.yv,-7,7)*-.022*(1+n),150,.5,h);pv=s.a});
}

