// Mochi the duck: body and poses.
/* ───────── Mochi, the duck ───────── */
const DB={nx:20,ny:50,bp:0,wing:0,flap:0,lid:1,roll:0,hp:0,sit:0},DT={...DB},DV={...DB},DQ=Object.fromEntries(Object.keys(DB).map(k=>[k,0]));
const duck={x:0,z:0,y:0,vx:0,vz:0,vy:0,wx:0,wz:0,yaw:0,yv:0,fy:0,roll:0,pitch:0,bend:0,yr:12,kx:1,ky:1,kz:1,air:false,cyc:0,feet:mkFeet(2),back:false,hyaw:0,hyv:0,hpit:0,look:[0,0,0],state:'graze',t:0,d:{},wag:0,wagT:0,blink:0,nb:2,water:0,head:[0,0,0],cool:0};
const dLook=(x,y,z)=>{duck.look=[x,y,z]};
function duckBones(e,v){                                       // 2 body, 2 neck, head, tail, 2 wings of 2, 2 legs of 2
  const P=(X,Y,Z)=>place(e,X,Y,Z),bp=v.bp,sink=v.sit*6,Bd=(X,Y,Z=0)=>{const y=Y-15;return P(X*cos(bp)-y*sin(bp),15-sink+X*sin(bp)+y*cos(bp),Z)},R=dirOf(e,0,0,1),Up=dirOf(e,0,1,0),wg=e.wag*5,o=[[Bd(-13,15),Bd(0,15),R],[Bd(0,15),Bd(11,17),R]];
  const rel=clamp(wrap(e.hyaw-e.yaw),-2.9,2.9),nb=Bd(12.5,20),hd=P(v.nx*.88-(1-cos(rel))*3,v.ny*.9-sink,sin(rel)*3),nm=mix3(nb,hd),fw=dirOf(e,1,0,0);nm[0]+=fw[0]*2.6*S;nm[1]+=1.4*S;nm[2]+=fw[2]*2.6*S;const m=basis(e.hyaw,e.hpit+v.hp,v.roll);e.head=hd;e.m=m;
  o.push([nb,nm,R],[nm,hd,R],[hd,add(hd,m.F,S),m.R],[Bd(-17,18,wg*.2),Bd(-28,25,wg),R]);
  for(const s of[1,-1]){const w=v.wing,f=v.flap,a=Bd(6,21,s*9),el=mix3(Bd(-6,21,s*10.4),Bd(3,24+f*10,s*23),w),t=mix3(Bd(-19,20,s*7),Bd(-2,24+f*23,s*39),w),q=norm(mix3([R[0]*s+Up[0]*.35,R[1]*s+Up[1]*.35,R[2]*s+Up[2]*.35],Up,w));o.push([a,el,q],[el,t,q])}
  e.feet.forEach((f,i)=>{const s=i?-1:1,a=Bd(0,9,s*5),ft=f.loc?P(...f.l):[f.x,f.h+(e.up&&!e.air?e.y:0),f.z],an=[ft[0],ft[1]+2.2*S,ft[2]],g=e.yaw+s*.16;if(v.sit>.6)an[1]=2*S+(e.up?e.y:0);o.push([a,an,R],[an,[an[0]+cos(g)*8.5*S,an[1]-.5*S,an[2]+sin(g)*8.5*S],R])});
  return o;
}
function makeDuck(){
  const O='#f79e27',B0=atRest(duck,e=>{e.wag=0;e.feet=[1,-1].map(s=>({x:1,z:s*6,h:0,loc:0}));const b=duckBones(e,{...DB,wing:1});DHEAD=[...e.head];return b}),q=[],H=DHEAD,bone=(b,ra,rb,k=5,c)=>q.push([b,B0[b][0],ra,B0[b][1],rb,k,c]),off=(b,A,ra,D,rb,k=4)=>q.push([b,add(B0[b][0],A),ra,add(B0[b][1],D),rb,k]),hp=(a,ra,b,rb,k,c)=>q.push([4,add(H,a),ra,add(H,b),rb,k,c]);
  bone(0,8.6,12.6,8);bone(1,12.6,9.6,8);bone(2,6.6,4.2,8);bone(3,4.2,4.3,5);hp([-.4,.4,.8],7.1,[1,0,-.8],7.1,4);for(const s of[1,-1])hp([5.8,-1,s*1.1],2.5,[13,-1.9,s*2],1.9,1.6,O);hp([13,-1.9,2],1.9,[13,-1.9,-2],1.9,1.6,O);bone(5,5.6,1.7,7);
  for(const b of[6,8]){const c=b===6?-1:1;bone(b,4,3.6,4);off(b,[-6.5,-.6,0],3.8,[-6.5,-.4,0],3.4,3);bone(b+1,3.6,2.3,4);off(b+1,[-3.4,-.3,0],3.4,[-3.4,-.3,c*1.6],2.4,3);off(b+1,[-6.5,-.4,0],3.4,[-6.2,-.4,c*4.5],2.4,3)}
  for(const b of[10,12]){bone(b,2.1,1.8,1.5,O);bone(b+1,1.9,1.6,1.5,O);for(const d of[4.2,-4.2])q.push([b+1,B0[b+1][0],1.8,add(B0[b+1][1],[-1,0,d]),1.5,1.5,O])}duckSkin=new Skin(B0,q,1.5);
}
function walkDuck(x,z,sp,stop=6){const e=duck;if((e.touch||0)>now-.12&&hypot(x-e.x,z-e.z)<(e.ease||0)*S){e.wx=e.wz=0;return true}return goTo(e,x,z,sp,stop)}   // close enough is close enough
function duckBody(h){
  const e=duck,wet=pondD(e.x,e.z)<.97&&!e.air&&!e.up;if(wet&&!e.inW){e.inW=1;for(let i=0;i<3;i++)ring(e.x,e.z,8+i*6,50);puff('drop',[e.x,2,e.z],7,{s:60,up:110})}if(!wet)e.inW=0;e.water+=((wet?1:0)-e.water)*min(1,h*9);e.base=wet?-6.4*S+sin(now*2.2)*.7*S:0;
  const sp=move(e,h,{acc:wet?260:800,turn:wet?34:70})/S;e.land=0;if(wet&&sp>14&&Math.random()<h*3.2)ring(e.x-cos(e.yaw)*13*S,e.z-sin(e.yaw)*13*S,5,34,1.3);
  e.feet[0].t=e.air?[-6,2,6]:[1,0,6];e.feet[1].t=e.air?[-6,2,-6]:[1,0,-6];stepFeet(e,h,{rate:clamp(sp*.55/17,1.7,5.4),duty:.55,lift:6,off:[0,.5]});e.roll=e.water>.5?sin(now*3)*.05:sin(e.cyc*TAU)*.15*smooth(10,60,sp);
  const bob=wet?0:smooth(10,60,sp);{const p=(e.cyc*2)%1,A=clamp(sp*.075,0,8.5)*bob;DT.nx+=A*(p<.68?.5-p/.68:-.5+smooth(.68,1,p));DT.ny+=1.2*sin(p*TAU)*bob}for(const k in DV)[DV[k],DQ[k]]=spring(DV[k],DQ[k],DT[k],k==='flap'?900:k==='lid'?800:k==='nx'&&bob>.5?620:190,k==='flap'?.9:.62,h);
  {let room=1;if(e.y<44*S)for(const o of OBS)if(!['pond','quiet','bowl','board'].includes(o.tag)&&o.tag!==(e.up===stump?'stump':'')){const q=sdf(o,e.x,e.z)/S;if(q<42)room=min(room,max(smooth(15,40,q),smooth(26,44,e.y/S)))}DV.wing=min(DV.wing,room)}   // no room, no wings: they never go through a wall or a screen
  const dx=e.look[0]-e.x,dz=e.look[2]-e.z,hy=hypot(dx,dz)>6*S?atan2(dz,dx):e.yaw,hp=clamp(atan2(e.look[1]-e.head[1],hypot(dx,dz)+20*S)*.5,-.6,.8),t=e.yaw+(e.tuck?2.75:clamp(wrap(hy-e.yaw),-1.5,1.5));e.hyv+=(clamp(wrap(t-e.hyaw),-2.5,2.5)*200-e.hyv*21)*h;e.hyaw=wrap(e.hyaw+e.hyv*h);e.hpit+=(hp-e.hpit)*min(1,h*10);
  if(Math.random()<h*.35)e.wagT=.7;e.wagT-=h;e.wag+=((e.wagT>0?sin(now*34):0)-e.wag)*min(1,h*30);e.nb-=h;if(e.nb<0)e.nb=rand(1.6,4.5);e.blink=e.nb<.11?1:0;
}
