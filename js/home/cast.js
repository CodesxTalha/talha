// The place and the rest of the cast: butterflies, daisy.
/* ───────── the place, and the rest of the cast ───────── */
const pond={x:0,z:0,rx:100,rz:80},bowl={x:0,z:0,level:0,pour:0};
const pondR=a=>1+.07*sin(a*2+.6)+.05*sin(a*3+2)+.025*sin(a*5),pondD=(x,z)=>{const u=(x-pond.x)/pond.rx,v=(z-pond.z)/pond.rz;return hypot(u,v)/pondR(atan2(v,u))};   // under 1 is water
const bf={x:0,y:40,z:0,vx:0,vy:0,vz:0,tx:0,ty:0,tz:0,t:0,rest:null,yaw:0,flap:0,near:0},fl={x:0,z:0,y:0,grow:0,held:false,give:0};
const bf2={...bf,two:true};
const bfAim=(bf)=>{const p=spot(Math.random()<.5?cat:duck,rand(90,260)*S);bf.tx=p.x;bf.tz=p.z;bf.ty=rand(20,52)*S;bf.t=rand(1.2,2.6)},bfFlee=(e,bf)=>{bf.rest=null;const a=atan2(bf.z-e.z,bf.x-e.x)+rand(-.6,.6);bf.vx=cos(a)*210*S;bf.vz=sin(a)*210*S;bf.vy=230*S;bfAim(bf);bf.ty=rand(60,86)*S;bf.life=rand(6,11)};
const perch=(x,z)=>()=>!fl.held&&fl.grow>.3&&hypot(x-fl.x,z-fl.z)<30*S?[fl.x,20*S*fl.grow,fl.z]:[x,1.5*S,z];   // landing where the daisy stands means landing on it
function bfStep(h,b){
  b.t-=h;b.life=(b.life??7)-h;const asleep=cat.state==='nap'&&cat.t>5;
  if(b.rest){const p=b.rest();if(!p||b.t<0)return bfFlee({x:b.x-10,z:b.z},b);b.x=p[0];b.y=p[1];b.z=p[2];b.flap=.5+.5*sin(now*2.6);const d=hypot(cat.x-b.x,cat.z-b.z);if(!b.on&&(d<44*S&&hypot(cat.vx,cat.vz)>60*S||!ball.gone&&hypot(ball.x-b.x,ball.z-b.z)<40*S&&ball.speed>60*S))bfFlee(cat,b);return}
  // flying: a few quick beats then a short glide, lifted by each downstroke, forever changing its mind about the way there
  const dx=b.tx-b.x,dz=b.tz-b.z,d=hypot(dx,dz)||1,sp=min(95,d/S*1.2+22)*S;
  if((b.beat=(b.beat??0)-h)<0){b.glide=!b.glide&&Math.random()<.6;b.beat=b.glide?rand(.1,.28):rand(.3,.9)}
  if((b.turn=(b.turn??0)-h)<0){b.turn=rand(.16,.45);const k=rand(-1,1)*75*S;b.vx+=-dz/d*k;b.vz+=dx/d*k}
  b.vx+=(dx/d*sp-b.vx)*1.8*h;b.vz+=(dz/d*sp-b.vz)*1.8*h;
  b.ph=(b.ph??rand(TAU))+h*(b.two?30:26);b.flap=b.glide?b.flap+(.7-b.flap)*min(1,h*14):sin(b.ph);
  b.vy+=((b.ty-b.y)*7-b.vy*3+(b.glide?-90:-cos(b.ph)*520)*S)*h;b.x+=b.vx*h;b.y=max(5*S,b.y+b.vy*h);b.z+=b.vz*h;b.yaw+=wrap(atan2(b.vz,b.vx)-b.yaw)*min(1,h*7);
  if(b.t<0||d<14*S){if(b.life<0){const k=b.two?perch(b.tx,b.tz):asleep?()=>cat.state==='nap'?on(cat.head,cat.m,1,16.5,0):null:!fl.held&&fl.grow>=1&&Math.random()<.5?()=>[fl.x,20*S*fl.grow,fl.z]:perch(b.tx,b.tz);const p=k();if(p&&hypot(p[0]-b.x,p[2]-b.z)<30*S&&b.y<p[1]+34*S){b.rest=k;b.on=asleep;b.t=asleep?9:rand(4,8)}else if(p){b.tx=p[0];b.tz=p[2];b.ty=p[1]+12*S;b.t=2}else bfAim(b)}else bfAim(b)}
}
function flStep(h){const f=fl;if(f.held){const p=on(cat.head,cat.m,17,-9,0);f.x=p[0];f.y=p[1]-20*S;f.z=p[2]}else if(f.give>0){f.give-=h;f.y=max(terrain(f.x,f.z)*.0,f.y-120*S*h);if(f.give<=0){f.grow=0;const p=spot({x:W*.5,z:ZB*.7},rand(60,300)*S);f.x=p.x;f.z=p.z;f.y=0}}else f.grow=min(1,f.grow+h*.05)}

