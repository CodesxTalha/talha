// Leaf shade, and the painted lawn.
/* ───────── shade: leaves in the wind, and a plane now and then ───────── */
const plane={on:false,x:0,y:0,a:0,t:9,sp:0},leaf=(g,x,y,l,a)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.42,-l*.36,l,0);g.quadraticCurveTo(l*.42,l*.36,0,0);g.fill();g.restore()};
const clumps=[21,34,55].map(s=>{const r=seeded(s),k=document.createElement('canvas');k.width=760;k.height=620;const g=k.getContext('2d');g.fillStyle=g.strokeStyle='#000';g.lineCap='round';
  const twig=(x,y,a,n,w,deep)=>{for(let i=0;i<n;i++){a+=(r()-.5)*.3;const nx=x+cos(a)*19,ny=y+sin(a)*19;g.lineWidth=max(1.4,w*(1-i/n*.75));g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke();x=nx;y=ny;const sd=i%2?1:-1;if(i>0||!deep)leaf(g,x,y,(30+r()*16)*(1-i/n*.25),a+sd*(.7+r()*.5));if(r()<.4)leaf(g,x,y,24+r()*12,a-sd*(.8+r()*.6));if(deep&&i>1&&i<n-1&&r()<.62)twig(x,y,a+sd*(.55+r()*.45),3+floor(r()*4),w*.5,deep-1)}leaf(g,x,y,36,a)};
  twig(20,310,-.04,24,8,2);twig(60,304,-.5,15,6,1);twig(60,316,.46,15,6,1);return k});
let canopy=[];
function shadeStep(dt){const p=plane;p.t-=dt;if(!p.on&&p.t<0){p.on=true;const l=Math.random()<.5;p.sp=rand(270,330)*S;p.x=l?-200*S:W+200*S;p.y=rand(.35,.8)*H;p.a=l?rand(-.32,-.08):PI+rand(.08,.32)}if(p.on){p.x+=cos(p.a)*p.sp*dt;p.y+=sin(p.a)*p.sp*dt;if(p.x<-260*S||p.x>W+260*S){p.on=false;p.t=rand(26,44)}}}
function drawShade(){
  const g=sh,q=shadeEl.width/W;g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,W,H);const gust=.6+.4*sin(now*.37)+.25*sin(now*.9);for(const k of canopy){g.save();g.translate(k.x+sin(now*.8+k.p)*3*gust,k.y);g.rotate(k.a+sin(now*k.f+k.p)*.026*gust+sin(now*k.f*2.7+k.p*2)*.009);g.scale(k.s*(1+sin(now*1.1+k.p)*.012),k.s);g.drawImage(clumps[k.i],-20,-310);g.restore()}
  if(!plane.on)return;const wing=(...p)=>{for(const s of[1,-1]){g.beginPath();g.moveTo(p[0],p[1]*s);for(let i=2;i<p.length;i+=4)g.quadraticCurveTo(p[i],p[i+1]*s,p[i+2],p[i+3]*s);g.fill()}};g.save();g.translate(plane.x,plane.y);g.scale(1,.86);g.rotate(plane.a);const s=S*1.3;g.scale(s,s);g.fillStyle='#000';
  g.beginPath();g.moveTo(66,0);g.bezierCurveTo(64,-9,42,-11,20,-10);g.lineTo(-52,-4);g.quadraticCurveTo(-60,0,-52,4);g.lineTo(20,10);g.bezierCurveTo(42,11,64,9,66,0);g.fill();wing(34,0,30,58,22,92,16,99,8,92,2,50,4,0);wing(-38,0,-44,22,-50,35,-56,37,-60,32,-58,10,-56,0);g.beginPath();g.ellipse(68,0,1.7,abs(sin(now*31))*20+3,0,0,TAU);g.fill();g.restore();
}

/* ───────── the lawn, painted once ───────── */
const pondPath=(g,k,dx=0,dy=0)=>{g.beginPath();for(let i=0;i<=72;i++){const a=i/72*TAU,r=pondR(a)*k;g.lineTo(pond.x+cos(a)*pond.rx*r+dx,(pond.z+sin(a)*pond.rz*r)*K+dy)}g.closePath()};
let BD=1;
// a small tile of fine blades, drawn once: the lawn's texture costs nothing per frame
const GRAIN=(()=>{const c=document.createElement('canvas'),g=c.getContext('2d'),N=256;c.width=c.height=N;let n=7;const r=()=>(n=(n*16807)%2147483647)/2147483647;g.lineCap='round';
  for(let i=0;i<1100;i++){const x=r()*N,y=r()*N,h=2.5+r()*4,l=(r()-.5)*3;g.strokeStyle=i%2?'rgba(70,105,15,.2)':'rgba(236,250,160,.24)';g.lineWidth=.8+r()*.7;for(const dx of[-N,0,N])for(const dy of[-N,0,N]){g.beginPath();g.moveTo(x+dx,y+dy);g.lineTo(x+dx+l,y+dy-h);g.stroke()}}return c})();
document.body.style.backgroundImage=`url(${GRAIN.toDataURL()})`;
for(const end of[false,true]){                                // the two seams between grass and paper: a short, crisp fringe of blades
  const W=512,H=30,c=document.createElement('canvas'),g=c.getContext('2d');let n=end?31:13;const r=()=>(n=(n*16807)%2147483647)/2147483647;c.width=W*2;c.height=H*2;g.scale(2,2);
  if(end){g.translate(0,H);g.scale(1,-1)}                     // before the footer the same fringe points up
  const row=(base,lo,hi,step)=>{const q=new Path2D();q.rect(0,0,W,base);for(let x=0;x<W;x+=step*(.6+r()*.8)){const h=lo+(hi-lo)*r()**2,w=3+r()*2.5,l=(r()-.5)*7;
      for(const dx of[-W,0,W]){q.moveTo(x+dx-w,base-1);q.quadraticCurveTo(x+dx-w*.3,base+h*.55,x+dx+l,base+h);q.quadraticCurveTo(x+dx+w*.5,base+h*.45,x+dx+w,base-1);q.closePath()}}return q};
  g.fillStyle='#97b93f';g.fill(row(6,9,21,6.5));const front=row(7,4,16,5.5);g.fillStyle='#a9c750';g.fill(front);g.fillStyle=g.createPattern(GRAIN,'repeat');g.fill(front);
  document.documentElement.style.setProperty(end?'--seam-end':'--seam-top',`url(${c.toDataURL()})`)}
function garden(g,k){                                          // a few small things that grow or lie about, always close to something solid, so nobody walks through them
  const oval=(x,y,a,b,c,t=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,t,0,TAU);g.fill()};
  const stone=(a,q,w,c)=>{const p=pondR(a)*q,x=pond.x+cos(a)*pond.rx*p,y=(pond.z+sin(a)*pond.rz*p)*K;oval(x-2.4*k,y+2.6*k,w*k,w*.66*k,'rgba(0,0,0,.22)');oval(x,y,w*k,w*.66*k,'#aab29b');oval(x+.6*k,y-1.7*k,w*.86*k,w*.5*k,c)};stone(.5,1.085,11,'#c9cfba');stone(.72,1.1,7.5,'#d5d9c8');stone(.32,1.1,6,'#bfc6b0');stone(3.5,1.1,8,'#c9cfba');
  const shroom=(dx,dz,s)=>{const x=stump.x+dx*S,y=(stump.z+dz*S)*K,h=9*s*S,w=6.4*s*S;oval(x-4*s*S,y+2.4*s*S,w*.95,w*.55,'rgba(0,0,0,.23)');g.strokeStyle='#fff6e2';g.lineWidth=4.2*s*S;g.beginPath();g.moveTo(x,y);g.lineTo(x+.4*S,y-h);g.stroke();oval(x+.4*S,y-h,w,w*.72,'#e6483a');oval(x+.4*S,y-h-w*.16,w*.9,w*.52,'#f0614f');for(const[a,b,c]of[[-.4,-.1,.17],[.3,-.3,.2],[.12,.22,.15],[.66,.06,.12]])oval(x+.4*S+a*w,y-h+b*w,c*w,c*w*.76,'#fff6e2')};shroom(-29,13,1);shroom(-36,20,.66);shroom(27,17,.74);
}
function paintBack(){
  const g=B,k=SG*.8,r=seeded(9);g.setTransform(BD,0,0,BD,0,0);g.fillStyle='#a9c750';g.fillRect(0,0,W,H);g.fillStyle=g.createPattern(GRAIN,'repeat');g.fillRect(0,0,W,H);g.lineCap='round';
  for(const[u,v]of[[.34,.4],[.52,.18],[.63,.72],[.44,.66],[.72,.88],[.9,.92],[.05,.43],[.36,.9]]){const x=u*W,y=v*H,h=8*k;if(x<HX+14&&y<HY+14||upright()&&y<H*.4)continue;g.strokeStyle='#94b641';g.lineWidth=1.8*k;g.beginPath();for(const o of[-1,0,1]){g.moveTo(x+o*1.8*k,y);g.quadraticCurveTo(x+o*2.6*k,y-h*.6,x+o*4.4*k,y-h*(o?.8:1.15))}g.stroke()}
  for(const[u,v]of upright()?[[.5,.475],[.47,.955],[.07,.67]]:[[.655,.76],[.625,.2],[.93,.8]])for(let i=0;i<5;i++){const x=u*W+(r()-.5)*70*k,y=v*H+(r()-.5)*36*k;g.fillStyle='rgba(0,0,0,.14)';g.beginPath();g.arc(x-1.4*k,y+1.6*k,2.2*k,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,y,2.2*k,0,TAU);g.fill();g.fillStyle='#f7b52c';g.beginPath();g.arc(x,y,.9*k,0,TAU);g.fill()}
  pondPath(g,1.07,0,1*k);g.fillStyle='#93b340';g.fill();pondPath(g,1.03);g.fillStyle='#d9cf9c';g.fill();pondPath(g,1);g.fillStyle='#52acba';g.fill();g.save();g.clip();pondPath(g,1,-7*k,8*k);g.fillStyle='#66bfca';g.fill();g.restore();
  const lily=(u,v,s,a)=>{const x=pond.x+u*pond.rx,y=(pond.z+v*pond.rz)*K;g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.ellipse(x-3*k,y+4*k,s*k,s*.7*k,0,0,TAU);g.fill();g.fillStyle='#7fb03f';g.beginPath();g.moveTo(x,y);g.ellipse(x,y,s*k,s*.72*k,0,a+.3,a+TAU-.25);g.closePath();g.fill()};lily(-.62,-.32,15,.4);lily(.58,.5,13,3.6);
  for(let i=0;i<5;i++){const t=-2.2+(i-2.5)*.075,q=pondR(t)*1.01,x=pond.x+cos(t)*pond.rx*q,y=(pond.z+sin(t)*pond.rz*q)*K,h=(26+i*7%5*6)*k,l=(i-2.5)*2.6*k;g.strokeStyle=i%2?'#5e8f2e':'#76a83a';g.lineWidth=2.6*k;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.3,y-h*.6,x+l,y-h);g.stroke();if(i%2){g.strokeStyle='#7b4f2a';g.lineWidth=4.6*k;g.beginPath();g.moveTo(x+l*.86,y-h*.84);g.lineTo(x+l*.99,y-h*1.05);g.stroke()}}
  /* blanket */
  const X0=-108,Z0=-62,L=250,M=124,o=pr(gAt(X0,0,Z0)),u=pr(gAt(X0+L,0,Z0)),v=pr(gAt(X0,0,Z0+M));g.save();g.transform((u[0]-o[0])/L,(u[1]-o[1])/L,(v[0]-o[0])/M,(v[1]-o[1])/M,o[0],o[1]);
  const edge=()=>{g.beginPath();g.moveTo(3,2);g.quadraticCurveTo(L*.3,-4,L*.55,1);g.quadraticCurveTo(L*.8,4,L-2,-1);g.quadraticCurveTo(L+4,M*.4,L-1,M*.7);g.quadraticCurveTo(L+2,M*.9,L-3,M+1);g.quadraticCurveTo(L*.7,M-3,L*.45,M+2);g.quadraticCurveTo(L*.2,M+3,1,M-2);g.quadraticCurveTo(-4,M*.6,2,M*.4);g.quadraticCurveTo(3,M*.2,3,2);g.closePath()};
  g.save();g.translate(2,-4);edge();g.fillStyle='rgba(0,0,0,.17)';g.fill();g.restore();edge();g.fillStyle='#f4f7fb';g.fill();g.save();g.clip();g.fillStyle='rgba(73,126,199,.46)';const q=L/12;for(let i=0;i<12;i+=2)g.fillRect(i*q+q*.5,-9,q,M+20);for(let y=q*.3;y<M;y+=q*2)g.fillRect(-9,y,L+20,q);g.restore();g.restore();
  garden(g,k);
  /* bowl */
  {const x=bowl.x,y=bowl.z*K,w=17*S;g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(x-4*S,y+3*S,w*1.08,w*.8,0,0,TAU);g.fill();g.fillStyle='#e94c38';g.beginPath();g.moveTo(x-w,y-7*S);g.lineTo(x-w*.86,y);g.ellipse(x,y,w*.86,w*.62,0,PI,0,true);g.lineTo(x+w,y-7*S);g.fill();g.beginPath();g.ellipse(x,y-7*S,w,w*.72,0,0,TAU);g.fill();g.fillStyle='#a92a1b';g.beginPath();g.ellipse(x,y-6.4*S,w*.83,w*.58,0,0,TAU);g.fill()}
}
function drawWater(){
  const g=wc,q=water.width/water.w;g.setTransform(q,0,0,q,-water.x0*q,-water.y0*q);g.clearRect(water.x0,water.y0,water.w,water.h);g.save();pondPath(g,.99);g.clip();g.lineCap='round';g.strokeStyle='rgba(255,255,255,.32)';g.lineWidth=1.8*S;g.beginPath();
  for(let i=0;i<5;i++){const a=i*2.4+1,r=.3+.11*i,x=pond.x+cos(a)*pond.rx*r+sin(now*.5+i)*7*S,y=(pond.z+sin(a)*pond.rz*r)*K+sin(now*.8+i*2)*1.5*S,l=(11+i%3*6)*S*(.8+.2*sin(now+i));g.moveTo(x-l,y);g.quadraticCurveTo(x,y-3*S,x+l,y)}g.stroke();
  for(const r of rings){g.strokeStyle=`rgba(255,255,255,${.62*(1-r.t/r.l)})`;g.lineWidth=1.6*S;g.beginPath();g.ellipse(r.x,r.z*K,r.r,r.r*K,0,0,TAU);g.stroke()}
  if(ball.wet>.3&&!ball.gone){const b=ball,r=sqrt(max(0,b.r*b.r-(b.r-b.sink)**2))+1.6*S;g.fillStyle='rgba(0,0,0,.14)';g.beginPath();g.ellipse(b.x-3*S,b.z*K+3*S,r*1.05,r*.8,0,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.6*S;g.beginPath();g.ellipse(b.x,b.z*K,r,r*K,0,0,TAU);g.stroke()}
  if(duck.water>.5){g.strokeStyle='rgba(255,255,255,.65)';g.lineWidth=1.7*S;g.beginPath();g.ellipse(duck.x,duck.z*K,(15+8*abs(cos(duck.yaw)))*S,(11+5*abs(sin(duck.yaw)))*S,0,0,TAU);g.stroke()}g.restore();
}

