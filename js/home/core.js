// Shared helpers and the camera.
/* ───────── helpers ───────── */
const $=q=>document.querySelector(q),hero=$('#hero'),back=$('#back'),water=$('#water'),shadeEl=$('#shade');
let glEl=$('#gl');
const B=back.getContext('2d'),wc=water.getContext('2d'),sh=shadeEl.getContext('2d');
const PI=Math.PI,TAU=PI*2,{sin,cos,abs,min,max,hypot,sqrt,exp,atan2,floor,round}=Math;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[floor(Math.random()*a.length)],sg=v=>v<0?-1:1;
const wrap=a=>{a=(a+PI)%TAU;return a<0?a+PI:a-PI};
const seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const spring=(x,v,t,k,z,h)=>{const n=Math.ceil(h/.01)||1,c=2*z*sqrt(k);h/=n;for(let i=0;i<n;i++){v+=((t-x)*k-v*c)*h;x+=v*h}return[x,v]};   // small steps, so a slow frame can never blow one up
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mix3=(a,b,t=.5)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];

/* ───────── the camera ─────────
   Everything lives on one flat lawn seen from about 46° up. A point is [x, up, z] in px: x across, z towards you.
   S is the scale of the animals, SG the scale of the guy and his things. The sun is at the top right. */
const K=.72,CU=.69,LX=-.6,LZ=.5,SUN=norm([-LX,1,-LZ]);
let W=0,H=0,DPR=1,quality=1,S=1,SG=1,ZT=0,ZB=0,now=0;
const pr=p=>[p[0],p[2]*K-p[1]*CU];

