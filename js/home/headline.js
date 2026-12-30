// The headline grown out of grass.
/* ───────── the headline is planted, not printed ─────────
   The real <h1> is the soil. A blade grows wherever its letters are, a few thousand in one draw call, and the graphics
   card bends every one of them: with the wind, and away from whoever walks, rolls or lands there. */
const GRASS={n:0,data:null,tufts:[],prints:[]};let lawnProg=null,LU={},lawnVao,lawnBuf;
const GVS=`#version 300 es
in vec2 t;in vec4 a;in vec3 b;uniform vec4 page,cam;uniform float now;uniform vec4 who[12];out vec3 c;
void main(){float h=a.z,k=t.y;vec2 g=a.xy,w=vec2(sin(now*1.3+g.x*.011+g.y*.006)+.5*sin(now*2.7+g.x*.03+b.y*6.),.35*sin(now*1.7+g.y*.02+b.y*9.))*.11;w.x+=a.w;float press=0.;
 for(int i=0;i<12;i++){vec4 q=who[i];if(q.w<=0.)continue;vec2 d=g-q.xy;float l=length(d),f=(1.-smoothstep(q.z*.35,q.z,l))*q.w;w+=d/max(l,1.)*f*1.25;press=max(press,f);}
 float L=min(length(w),1.25),up=cos(min(L,1.35));vec3 P=vec3(g.x+w.x*h*k*k+t.x*b.z*(1.-k*.82),h*k*up,g.y+w.y*h*k*k);
 vec3 lo=vec3(.125,.255,.055),hi=mix(vec3(.235,.43,.095),vec3(.36,.56,.15),b.x);c=mix(lo,hi,k*k*.75+k*.25);c=mix(c,vec3(.44,.63,.20),press*.35*k);
 gl_Position=vec4(P.x/page.x*2.-1.,1.-(P.z*cam.x-P.y*cam.y)/page.y*2.,-(P.z*cam.y+P.y*cam.x-600.)/1500.,1.);}`;
const GFS=`#version 300 es
precision mediump float;in vec3 c;out vec4 o;void main(){o=vec4(c,1.);}`;
function sowGL(){if(!gl)return;lawnProg=mk(GVS,GFS,['t','a','b']);if(!lawnProg)return;LU={};for(const n of['page','cam','now','who'])LU[n]=gl.getUniformLocation(lawnProg,n);lawnVao=gl.createVertexArray();gl.bindVertexArray(lawnVao);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,0,1,0,-1,.45,1,.45,-1,.8,1,.8,0,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  lawnBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,lawnBuf);[[1,4,0],[2,3,16]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,28,o);gl.vertexAttribDivisor(i,1)})}
let sowT=0;const sow=()=>{clearTimeout(sowT);sowT=setTimeout(plant,60)};
function plant(){                                              // read the letters off the page and put a blade on every spot they cover
  const h1=hero.querySelector('h1'),cs=getComputedStyle(h1),t=hero.getBoundingClientRect(),q=h1.getBoundingClientRect(),fs=parseFloat(cs.fontSize),z=2,pd=6,c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});if(!q.width)return;c.width=round((q.width+pd*2)*z);c.height=round((q.height+pd*2)*z);g.scale(z,z);g.font=`${cs.fontWeight} ${fs}px ${cs.fontFamily}`;g.textBaseline='alphabetic';const asc=g.measureText('H').fontBoundingBoxAscent||fs*.95,R=document.createRange(),n=h1.firstChild;
  for(let i=0;i<n.length;i++){if(n.data[i]===' ')continue;R.setStart(n,i);R.setEnd(n,i+1);const b=R.getClientRects()[0];if(b)g.fillText(n.data[i],b.left-q.left+pd,b.top-q.top+pd+asc)}
  const px=g.getImageData(0,0,c.width,c.height).data,inside=(x,y)=>px[(clamp(round(y*z),0,c.height-1)*c.width+clamp(round(x*z),0,c.width-1))*4+3]>128,r=seeded(5),st=fs/29,D=[],ox=q.left-t.left-pd,oy=q.top-t.top-pd;GRASS.tufts=[];
  for(let y=0;y<q.height+pd*2;y+=st)for(let x=0;x<q.width+pd*2;x+=st){const X=x+(r()-.5)*st*1.1,Y=y+(r()-.5)*st*1.1;if(!inside(X,Y))continue;const edge=!inside(X,Y-fs*.07);D.push(ox+X,(oy+Y+fs*.012)/K,fs*(edge?.115+r()*.075:.10+r()*.07),(r()-.5)*.62,r(),r(),fs*.0135*(.8+r()*.5));if(edge&&r()<.03&&GRASS.tufts.length<7&&!inside(X,Y-fs*.2)&&!inside(X,Y-fs*.42)&&GRASS.tufts.every(p=>hypot(p[0]-ox-X,p[1]-(oy+Y)/K)>fs*.95))GRASS.tufts.push([ox+X,(oy+Y)/K,fs*(.19+r()*.06),r()*9])}
  GRASS.data=new Float32Array(D);GRASS.n=D.length/7;if(gl&&lawnProg){gl.bindBuffer(gl.ARRAY_BUFFER,lawnBuf);gl.bufferData(gl.ARRAY_BUFFER,GRASS.data,gl.STATIC_DRAW)}
}
function drawGrass(){                                          // footprints stay a moment, then the grass stands up again
  if(!lawnProg||!GRASS.n)return;const P=GRASS.prints,near=(x,z)=>x<HX+60&&z*K<HY+60;while(P.length&&now-P[0].t>1.1)P.shift();if(now-(GRASS.pt||0)>.11||now<(GRASS.pt||0)){GRASS.pt=now;for(const[o,r]of[[cat,30],[duck,22],[ball,19]])if(near(o.x,o.z)&&!(o===ball&&ball.gone)&&(o.y||o.h||0)<14*S&&P.length<8)P.push({x:o.x,z:o.z,r:r*S,t:now})}
  const L=[];for(const[o,r]of[[cat,34],[duck,25]])if(near(o.x,o.z))L.push(o.x,o.z,r*S,o.y>14*S?0:1);if(!ball.gone&&near(ball.x,ball.z))L.push(ball.x,ball.z,27*S,max(0,1-ball.h/(26*S)));for(const p of P)L.push(p.x,p.z,p.r,.8*(1-smooth(.15,1.1,now-p.t)));while(L.length<48)L.push(0,0,0,0);
  gl.useProgram(lawnProg);gl.uniform4f(LU.page,W,H,0,0);gl.uniform4f(LU.cam,K,CU,LX,LZ);gl.uniform1f(LU.now,now%900);gl.uniform4fv(LU.who,new Float32Array(L.slice(0,48)));gl.bindVertexArray(lawnVao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,7,GRASS.n)}
const daisies=parts=>{for(const[x,z,s,p]of GRASS.tufts){const h=s*.62,q=[x+sin(now*1.4+p)*s*.09,h,z],c=pr(q),d=q[2]*CU+h*K+1.2;parts.push([...c,d,s*.62,p+sin(now*1.1+p)*.1,3,[1,1,.97],1],[...c,d+.4,s*.2,0,0,[.98,.75,.22],1])}};

