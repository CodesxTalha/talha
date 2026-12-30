// The sleeping cat and duck at the end of the page.
/* ───────── at the end of the page they sleep ─────────
   Same skeletons, same skins, same sun, on a small canvas of their own. */
const nori=()=>{const o=k=>Object.fromEntries(Object.keys(BASE).map(n=>[n,k?BASE[n]:0]));return{T:o(1),V:o(1),Q:o(0),tail:Array.from({length:14},()=>({a:.6,v:0,l:0,lv:0})),e:{...cat,x:0,y:0,z:0,yaw:0,yv:0,roll:0,pitch:0,bend:0,hyaw:0,hyv:0,hpit:.3,hpv:0,ear:[0,0],earV:[0,0],hop:null,soft:null,in:false,air:false,d:{},stars:0,feet:mkFeet(4).map(f=>({...f,loc:1}))}}};
function acts(a,h,name,x={},o={}){                             // one step of a cat on a stage: a pose, some changes to it, where to look
  const{e,T,V,Q}=a,p=POSE[name];Object.assign(T,BASE);for(const k in p)if(k!=='f')T[k]=p[k];Object.assign(T,x);e.breath+=h*2.4;T.cy+=sin(e.breath)*.6;T.py+=sin(e.breath+.4)*.35;
  for(const k in V){const[s,z]=SK[k]||[240,.75];[V[k],Q[k]]=spring(V[k],Q[k],T[k],s,z,h)}const F=p.f||POSE.stand.f;e.feet.forEach((f,i)=>{if(!f.set){f.l=[...F[i]];f.set=1}for(let k=0;k<3;k++)[f.l[k],f.lv[k]]=spring(f.l[k],f.lv[k],F[i][k],420,.85,h);f.ov=0});if(o.paw){const[i,X,Y,Zz,w]=o.paw,f=e.feet[i];f.ov=w;f.o=[X,Y,Zz]}
  e.roll=V.roll*e.rs;e.pitch=V.pitch;e.bend=V.bd;const hy=o.hy??PI/2,want=e.yaw+clamp(wrap(hy-e.yaw),-1.95,1.95);e.hyv+=(clamp(wrap(want-e.hyaw),-2.4,2.4)*230-e.hyv*22.5)*h;e.hyaw=wrap(e.hyaw+e.hyv*h);[e.hpit,e.hpv]=spring(e.hpit,e.hpv,o.hp??.68,210,.72,h);e.gx+=((o.gx||0)-e.gx)*min(1,h*20);e.gy+=((o.gy||0)-e.gy)*min(1,h*20);
  e.earN-=h;if(e.earN<0){e.earN=rand(1.4,4);e.earV[floor(rand(2))]+=pick([9,-7,11])}for(let i=0;i<2;i++)[e.ear[i],e.earV[i]]=spring(e.ear[i],e.earV[i],0,420,.32,h);e.nextBlink-=h;if(e.nextBlink<0)e.nextBlink=rand(1.8,5);e.blink+=((e.nextBlink<.13?1:0)-e.blink)*min(1,h*45);e.swish=o.sw??.8;wag(a.tail,V,{...e,yv:0},h,V.tA);e.tail=a.tail}
const catItem=a=>{catSkin.pose(catBones(a.e,a.V),S);const{e,V}=a;return{m:catSkin,k:0,H:HEAD,C0:CC.C0,CA:CC.CA.map(n=>n*(1+V.bd*.09+V.cu*.9)),eye:[e.gx,e.gy,V.pup,0],lid:[V.lid*(1-e.blink),V.smile,V.tilt,0],mo:[V.mouth,V.tongue,0,0]}};
const mochi=()=>({V:{...DB},T:{...DB},Q:Object.fromEntries(Object.keys(DB).map(k=>[k,0])),e:{...duck,x:0,y:0,z:0,yaw:0,roll:0,pitch:0,bend:0,hyaw:0,hyv:0,hpit:0,wag:0,wagT:0,nb:2,feet:mkFeet(2).map((f,i)=>({...f,loc:1,l:[1,0,i?-6:6]}))}});
function waddles(a,h,x={},o={}){const{e,T,V,Q}=a;Object.assign(T,DB,x);for(const k in V)[V[k],Q[k]]=spring(V[k],Q[k],T[k],k==='flap'?900:k==='lid'?800:o.k||190,k==='flap'?.9:.62,h);const t=e.yaw+clamp(wrap((o.hy??e.yaw)-e.yaw),-1.5,1.5)+(o.tuck?2.75:0);e.hyv+=(clamp(wrap(t-e.hyaw),-2.5,2.5)*200-e.hyv*21)*h;e.hyaw=wrap(e.hyaw+e.hyv*h);e.hpit+=((o.hp||0)-e.hpit)*min(1,h*10);if(o.wag)e.wagT=.2;e.wagT-=h;e.wag+=((e.wagT>0?sin(now*34):0)-e.wag)*min(1,h*30);e.nb-=h;if(e.nb<0)e.nb=rand(1.6,4.5);e.blink=e.nb<.11?1:0}
const duckItem=a=>{duckSkin.pose(duckBones(a.e,a.V),S);return{m:duckSkin,k:1,H:DHEAD,lid:[a.V.lid*(1-a.e.blink),0,0,0]}};
const speck=(q,r,a,k,c,al=1,b=4)=>{const s=pr(q);return[...s,q[2]*CU+q[1]*K+b,r,a,k,c,al]};
const ink=(c,a)=>[c[0]*a,c[1]*a,c[2]*a,a];

const SCENES={
  /* and the day is over */
  nap:()=>({cat:nori(),duck:mochi(),z:[],shade:ink([0,0,0],.24),len:1e9,
    lay(c){c.s=c.w>480?2.1:1.6;c.ax=c.w*.5;c.ay=c.h*(c.h>200?.62:.66)},
    step(c,h){const s=c.s,e=this.cat.e,q=this.duck.e;e.x=c.ax+24*s;e.z=c.ay/K-4*s;e.yaw=.06;e.cs=1;q.x=c.ax-34*s;q.z=c.ay/K-8*s;q.yaw=.2;const awake=c.hover&&c.w>0;this.wk=lerp(this.wk||0,awake?1:0,min(1,h*2));acts(this.cat,h,'curl',{lid:this.wk>.6?.55:0,hroll:-.1*(1-this.wk)},{hy:PI/2+.42-this.wk*.3,hp:.36+this.wk*.25,sw:.1});this.cat.e.breath-=h*.9;waddles(this.duck,h,{sit:1,nx:8,ny:44,lid:0,hp:-.25},{tuck:1});   // as ducks sleep: head turned round, bill laid in the feathers of its back
      if((this.zt=(this.zt||0)-h)<0){this.zt=1.7;this.z.push({t:0,x:e.head[0]+12*s,y:e.head[1]+16*s,z:e.head[2],a:rand(-.2,.2)})}for(const z of this.z){z.t+=h;z.y+=22*s*h*.8;z.x+=sin(z.t*2.4)*9*s*h}this.z=this.z.filter(z=>z.t<2.8)},
    list(c){const s=S,r=9.5*s;return[catItem(this.cat),duckItem(this.duck),{m:orbM.set([c.ax-92*s,r,c.ay/K-20*s],[r*.8,0,r*.6],[r*.36,r*.8,-r*.48],[-r*.48,r*.6,r*.64]),k:3,sc:r}]},
    parts(){return this.z.map(z=>speck([z.x,z.y,z.z],(3.6+z.t*1.6)*S,z.a,4,[.16,.30,.08],min(1,z.t*3)*(1-smooth(1.8,2.8,z.t)),60))},under(){},over(){}}),
};
const stages=[];
class Stage{
  constructor(el){this.el=el;this.g=el.getContext('2d');this.sc=SCENES[el.dataset.stage]();this.len=this.sc.len;this.t=0;this.on=false;this.placed=false;const host=el.closest('.card')||el;
    host.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect();this.hover=true;this.px=(e.clientX-b.left)/b.width;this.py=(e.clientY-b.top)/b.height});host.addEventListener('pointerleave',()=>this.hover=false);
    new IntersectionObserver(e=>{this.on=e[0].isIntersecting;if(this.on&&!this.w)this.size();tick()},{rootMargin:'40px'}).observe(el);new ResizeObserver(()=>this.size()).observe(el)}
  size(){const w=this.el.clientWidth,h=this.el.clientHeight;if(!w||w===this.w&&h===this.h&&this.placed)return;this.w=w;this.h=h;this.wide=w>560;this.f=clamp(min(w/(this.wide?712:500),h/470),this.wide?.88:1,1.3);this.placed=false;this.sc.lay(this);if(!catSkin?.prims)return;this.play(1/60);this.placed=true;for(let i=0;i<40;i++)this.play(1/60,i<39)}
  play(dt,quiet){
    this.t+=dt;const s0=S,g0=SG;S=this.s;SG=this.s*1.34;const n=Math.ceil(dt/.009);if(!raf||quiet!==undefined)now+=dt;const e=this.sc.cat?.e;this.gaze=this.hover&&e?(()=>{const p=pr(e.head),dx=this.px*this.w-p[0],dy=this.py*this.h-p[1];return hypot(dx,dy)<30?{}:{hy:atan2(dy/K,dx)*.6+PI/2*.4,gx:clamp(-dx/160,-1,1),gy:clamp(-dy/160,-1,1)}})():{};
    for(let i=0;i<n;i++)this.sc.step(this,dt/n);
    if(!quiet){const f=min(devicePixelRatio||1,2),d=gl?min(f,glEl.width/this.w,glEl.height/this.h):f,g=this.g,cw=round(this.w*f),ch=round(this.h*f);if(this.el.width!==cw||this.el.height!==ch){this.el.width=cw;this.el.height=ch}g.setTransform(f,0,0,f,0,0);g.clearRect(0,0,this.w,this.h);this.sc.under(this,g);const L=this.sc.list(this),P=this.sc.parts?.(this)||[];render(L,P,{w:this.w,h:this.h,d,g,shade:this.sc.shade,screen:this.screen});
      if(gl&&prog){const w=round(this.w*d),h=round(this.h*d);g.drawImage(glEl,0,glEl.height-h,w,h,0,0,this.w,this.h)}this.sc.over(this,g)}
    S=s0;SG=g0}
}
