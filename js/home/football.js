// The football and the yarn.
/* ───────── the football ───────── */
const ball={x:0,z:0,h:0,sy:0,on:null,vx:0,vz:0,vh:0,r:14,held:false,gone:false,caught:false,exit:null,grace:0,q:[.92,.2,.3,.1],sq:0,sv:0,size:1,speed:0,wet:0,sink:0,bob:0,bv:0},ptr={x:0,y:0,ox:0,oy:0,seen:false,still:9,ui:false,down:false,tug:0,shake:0,sx:0};
const yarn={x:0,z:0,h:0,vx:0,vz:0,vh:0,r:10,q:[1,0,0,0],caught:false,held:false,turn:'cat',pull:null,str:[],cool:0};
const bScr=()=>[ball.x,ball.z*K-(ball.h+ball.r)*CU];
function spin(ax,ay,az,b=ball){const a=hypot(ax,ay,az);if(a<1e-5)return;const s=sin(a/2)/a,w=cos(a/2),x=ax*s,y=ay*s,z=az*s,[qw,qx,qy,qz]=b.q,r=[w*qw-x*qx-y*qy-z*qz,w*qx+x*qw+y*qz-z*qy,w*qy-x*qz+y*qw+z*qx,w*qz+x*qy-y*qx+z*qw],l=hypot(...r);b.q=r.map(n=>n/l)}
function grab(){const[x,y]=bScr();ptr.ox=x-ptr.x;ptr.oy=y-ptr.y;ball.held=true}
function appear(x,y){Object.assign(ball,{on:null,sy:y,gone:false,exit:null,h:0,x,z:(y+ball.r*CU)/K,speed:0,held:true,sq:.3,vx:0,vz:0});ptr.ox=ptr.oy=0}
function ballStep(h){
  const b=ball,px=b.x,pz=b.z;ptr.shake=max(0,ptr.shake-h*.9);b.size+=((ptr.ui&&b.held?0:1)-b.size)*min(1,h*20);if(b.caught){b.speed*=.8;return}
  if(b.gone){if(b.exit){b.x+=(b.exit.x-b.x)*min(1,h*11);b.z+=(b.exit.y/K-b.z)*min(1,h*11)}}
  else if(b.held){                                             // under your hand it stays exactly under your hand, and rolls up over whoever is lying there
    if(ptr.ui||ptr.zip){const k=exp(-h*(ptr.zip?13:20));ptr.ox*=k;ptr.oy*=k;if(abs(ptr.ox)+abs(ptr.oy)<2)ptr.zip=0}let x=clamp(ptr.x+ptr.ox,b.r,W-b.r),y=clamp(ptr.y+ptr.oy,b.r,H-b.r);{const[a,c]=slide(b.x,b.z-b.h*CU/K,x,(y+b.r*CU)/K,b.r*.85);x=a;y=c*K-b.r*CU}const f=floorAt(x,(y+b.r*CU)/K),mx=x-b.x,mz=(y-(b.z*K-(b.h+b.r)*CU))/K;b.h=f+(max(f,b.h)-f)*exp(-h*14);b.x=x;b.sy=y;b.z=(y+(b.h+b.r)*CU)/K;b.vx=lerp(b.vx,mx/h,.3);b.vz=lerp(b.vz,mz/h,.3);b.speed=lerp(b.speed,hypot(mx,mz)/h,.25);spin(mz/b.r*(b.wet>.5?.25:1),0,-mx/b.r*(b.wet>.5?.25:1));if(b.wet>.5&&b.speed>50*S&&Math.random()<h*min(9,b.speed/(45*S)))ring(b.x,b.z,8,38);
  }else{
    b.grace-=h;b.x+=b.vx*h;b.z+=b.vz*h;const w=pondD(b.x,b.z)<.98,g=floorAt(b.x,b.z);
    if(b.h>g||b.vh>0){b.vh-=1500*S*h;b.h+=b.vh*h;if(b.h<=g){b.h=g;if(w){for(let i=0;i<3;i++)ring(b.x,b.z,6+i*7,56);puff('drop',[b.x,2,b.z],8,{s:70,up:150});b.bv-=clamp(-b.vh*.45,30*S,150*S);b.vh=0;b.vx*=.42;b.vz*=.42}else if(b.vh<-110*S){b.sq=clamp(-b.vh/(1300*S),.08,.6);if(b.vh<-260*S)puff('grass',[b.x,g,b.z],3,{s:60,up:80});b.vh*=-.56;b.vx*=.84;b.vz*=.84}else b.vh=0}}
    else{b.h=g;const f=exp(-h*(w?.85:1.15));b.vx*=f;b.vz*=f;if(w){b.vx+=(sin(now*.31)*7-b.vx/S*.2)*S*h;b.vz+=(cos(now*.23)*5-b.vz/S*.2)*S*h;if(hypot(b.vx,b.vz)>16*S&&Math.random()<h*3)ring(b.x,b.z,8,30)}}
    if(b.x<b.r){b.x=b.r;b.vx=abs(b.vx)*.65}if(b.x>W-b.r){b.x=W-b.r;b.vx=-abs(b.vx)*.65}if(b.z<ZT-10*S){b.z=ZT-10*S;b.vz=abs(b.vz)*.65}if(b.z>ZB){b.z=ZB;b.vz=-abs(b.vz)*.65}
    b.on=null;rebound(b,foes())}
  {const w=pondD(b.x,b.z)<.96&&b.h<2&&!b.gone;if(w&&b.held&&b.wet<.05){ring(b.x,b.z,9,46);puff('drop',[b.x,2,b.z],3,{s:40,up:70})}b.wet+=((w?1:0)-b.wet)*min(1,h*10);[b.bob,b.bv]=spring(b.bob,b.bv,0,60,.16,h);b.sink=max(0,b.wet*(b.r*.62+sin(now*2.3)*.9*S)-b.bob*b.wet)}   // it floats: a good third of it is under water, and it bobs
  [b.sq,b.sv]=spring(b.sq,b.sv,0,900,.32,h);if(b.held)return;const dx=b.x-px,dz=b.z-pz;b.speed=lerp(b.speed,hypot(dx,dz)/h,.25);const k=b.wet>.5?.2:1;spin(dz/b.r*k,0,-dx/b.r*k);
}
function yarnStep(h){                                          // rolls, stops soon, and drags its string through the grass
  const y=yarn,px=y.x,pz=y.z,n=Math.ceil(h/.009);h/=n;if(y.held&&!y.caught){const k=1-exp(-h*n*22),x=clamp(ptr.x,y.r,W-y.r),q=clamp((ptr.y+y.r*CU)/K,ZT-6*S,ZB),tx=(x-y.x)*k,tz=(q-y.z)*k,[ax,az]=slide(y.x,y.z,y.x+tx,y.z+tz,y.r*.9),dx=ax-y.x,dz=az-y.z;y.x=ax;y.z=az;y.h=0;y.vx=lerp(y.vx,dx/(h*n),.4);y.vz=lerp(y.vz,dz/(h*n),.4);const p=pondD(y.x,y.z);if(p<1.08){const a=atan2(y.z-pond.z,y.x-pond.x),k=(1.08-p)*pond.rx;y.x+=cos(a)*k;y.z+=sin(a)*k}}
  else if(!y.caught)for(let i=0;i<n;i++){y.x+=y.vx*h;y.z+=y.vz*h;if(y.h>0||y.vh>0){y.vh-=1500*S*h;y.h=max(0,y.h+y.vh*h);if(!y.h)y.vh=y.vh<-90*S?-y.vh*.35:0}else{const f=exp(-h*1.75);y.vx*=f;y.vz*=f}
    const L=[...HC.filter(q=>q.t!=='l'),...HD.filter(q=>q.t!=='l'&&q.t!=='w'&&q.t!=='b'),...HG,...HK];if(!ball.gone&&!ball.caught)L.push(orbCap(ball));rebound(y,L);
    const p=pondD(y.x,y.z);if(p<1.12){const a=atan2(y.z-pond.z,y.x-pond.x),k=(1.12-p)*pond.rx*.6;y.x+=cos(a)*k;y.z+=sin(a)*k;const v=y.vx*cos(a)+y.vz*sin(a);if(v<0){y.vx-=cos(a)*v*1.4;y.vz-=sin(a)*v*1.4}}if(inQuiet(y.x,y.z,8)){const[u,w]=gLocal(y.x,y.z),o=[[u-quiet.u0+8,-1,0],[quiet.u1+8-u,1,0],[w-quiet.w0+8,0,-1]].sort((a,b)=>a[0]-b[0])[0],q=gSpot(u+o[1]*o[0],w+o[2]*o[0]);y.x=q[0];y.z=q[1];y.vx*=-.3;y.vz*=-.3}
    {const o=OBS.find(o=>o.tag==='bank');if(sdf(o,y.x,y.z)<8*S){const s=sg(y.z-o.z);y.z=o.z+s*(o.hz+8*S);y.vz=s*max(20*S,abs(y.vz)*.5);y.vx=max(0,y.vx)}}const x=clamp(y.x,62*S,W-62*S),z=clamp(y.z,ZT+30*S,ZB-26*S);if(x!==y.x){y.x=x;y.vx*=-.5}if(z!==y.z){y.z=z;y.vz*=-.5}}   // it never rolls anywhere they can't get behind it
  const s=y.str,l=6*S;if(!s.length)for(let i=0;i<24;i++)s.push({x:y.x-i*l*.8,z:y.z+sin(i*.8)*8*S,h:0});let a={x:y.x,z:y.z};s[0].x+=(y.x-s[0].x)*.9;s[0].z+=(y.z-s[0].z)*.9;s[0].h=y.h;
  const pull=y.pull==='duck'&&duck.state==='string';if(!pull)y.pull=null;if(pull){const m=on(duck.head,duck.m,12,-2,0),e=s.at(-1);e.x=m[0];e.z=m[2];e.h=m[1];for(let i=s.length-2;i>=0;i--){const p=s[i],q=s[i+1],d=hypot(p.x-q.x,p.z-q.z);if(d>l){p.x=q.x+(p.x-q.x)*l/d;p.z=q.z+(p.z-q.z)*l/d}p.h=max(0,q.h-3.2*S)}
    const d=hypot(s[0].x-y.x,s[0].z-y.z);if(d>4*S&&!y.caught){y.x+=(s[0].x-y.x)*.5;y.z+=(s[0].z-y.z)*.5;y.vx=y.vz=0}for(let i=0;i<s.length*.6;i++){const p=s[i],q=i?s[i-1]:y,d=hypot(p.x-q.x,p.z-q.z);if(d>l){p.x=q.x+(p.x-q.x)*l/d;p.z=q.z+(p.z-q.z)*l/d}}}
  else for(let i=1;i<s.length;i++){const p=s[i],q=s[i-1],d=hypot(p.x-q.x,p.z-q.z);if(d>l){p.x=q.x+(p.x-q.x)*l/d;p.z=q.z+(p.z-q.z)*l/d}p.h=max(0,min(p.h,q.h-4*S))}
  for(let i=1;i<s.length-1;i++){const p=s[i],a=s[i-1],b=s[i+1];p.x+=((a.x+b.x)/2-p.x)*.06;p.z+=((a.z+b.z)/2-p.z)*.06}   // no hard corners
  const L=[...HC,...HD.filter(q=>q.t!=='b'&&q.t!=='h')];for(let i=pull?s.length-3:s.length-1;i>1;i--){const p=s[i];if(hypot(p.x-cat.x,p.z-cat.z)>70*S&&hypot(p.x-duck.x,p.z-duck.z)>60*S)continue;const q=outOf([p.x,p.h+S,p.z],L,1.6*S),d=hypot(q[0]-p.x,q[2]-p.z,q[1]-p.h-S);if(d>.1){p.x=q[0];p.z=q[2];p.h=max(0,q[1]-S)}}   // round legs and bodies, not through them
  const dx=y.x-px,dz=y.z-pz;if(!y.caught)spin(dz/y.r,0,-dx/y.r,y)}
function rest(h){
  if(bowl.pour>0){bowl.pour-=h;if(bowl.pour<1.5&&bowl.pour>.15)bowl.level=min(1,bowl.level+h/1.3);if(bowl.pour<=0)bowl.level=1}sackStep(sack,h,(p,d)=>bits.push(kibble(sack,bowl.x,bowl.z,S)(p,d)));
  for(let i=rings.length;i--;){const r=rings[i];r.t+=h;r.r+=r.g*h*(1-r.t/r.l*.6);if(r.t>r.l)rings.splice(i,1)}
  for(let i=bits.length;i--;){const p=bits[i];if(p.wait>0){p.wait-=h;continue}p.t+=h;const soft=p.kind==='heart'||p.kind==='z';if(p.t>p.life||!soft&&p.y<0&&p.kind!=='kib'){if(p.kind==='drop'&&pondD(p.x,p.z)<.95&&Math.random()<.4)ring(p.x,p.z,2,18,.7);bits.splice(i,1);continue}
    if(p.kind==='kib'){p.vy-=900*S*h;p.x+=p.vx*h;p.z+=p.vz*h;p.y+=p.vy*h;p.a+=p.va*h;const f=hypot(p.x-bowl.x,p.z-bowl.z)<15*S?(4+bowl.level*5)*S:1.6*S;if(p.y<f&&p.vy<0){p.y=f;if(p.hop-->0){p.vy*=-.42;p.vx*=.55;p.vz*=.55}else{p.vx=p.vz=p.vy=0;p.va=0;if(hypot(p.x-bowl.x,p.z-bowl.z)<15*S&&bowl.level>.9)p.t=p.life}}continue}
    if(p.kind==='steam'){p.x+=sin(p.t*3+p.r*9)*5*SG*h;p.y+=p.vy*h;p.x-=5*SG*h;continue}
    if(soft){p.vx*=exp(-h*2.4);p.vz*=exp(-h*2.4);p.vy=lerp(p.vy,26*S,min(1,h*3));p.x+=sin(p.t*5+p.a*9)*14*S*h}else p.vy-=700*S*h;p.x+=p.vx*h;p.z+=p.vz*h;p.y+=p.vy*h;p.a+=p.va*h}
  for(let i=words.length;i--;){const w=words[i];w.t-=h;w.a=min(1,w.a+h*9);if(w.t<=0){w.el.style.opacity=0;words.splice(i,1);continue}if(w.who==='you'){w.el.style.opacity=min(1,w.t*4,w.a);w.el.style.transform=`translate(${clamp(ptr.x+24,10,max(10,W-w.el.offsetWidth-14))}px,${clamp(ptr.y+22,10,H-34)}px)`;continue}if(w.who==='ball'){if(ball.gone||mine){w.t=0;continue}const q=pr([ball.x,ball.h+2*ball.r,ball.z]);w.el.style.opacity=min(1,w.t*4,w.a);w.el.style.transform=`translate(${clamp(q[0]-w.el.offsetWidth/2,8,W-w.el.offsetWidth-8)}px,${max(8,q[1]-w.el.offsetHeight-10)}px)`;continue}const p=pr(w.who==='guy'?guy.head:w.who==='duck'?duck.head:cat.head),o=(w.a<1?1+sin(w.a*PI)*.3:1)*w.a*(w.big?1.4:1);w.el.style.opacity=min(1,w.t*5);w.el.style.transform=`translate(${clamp(p[0]+(w.big?15:20)*S,8,W-90)}px,${max(8,p[1]-(w.who==='guy'?34*SG:(w.big?62:50)*S))}px) rotate(${w.big?7:-3}deg) scale(${o})`}
}
function feed(){pad.t=now;ask(false);if(topUp(sack))bowl.pour=2.75}   // press, up, over, rattle

