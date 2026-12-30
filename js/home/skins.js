// Soft bodies: surfaces built over skeletons, and the rigid shapes.
/* ───────── skins: one continuous surface over a skeleton ─────────
   Soft shapes round the resting bones are melted into a single surface once, at load. Every point learns which bones
   it follows; after that the GPU bends the whole surface as the bones move, thinning where a body stretches. */
const MESH=[];
const triad=(a,b,ref)=>{const d=norm(sub(b,a)),q=dot(ref,d),s=norm(add(ref,d,-q));return[d,s,cross(d,s)]};
class Skin{
  constructor(rest,prims,cell){                                // rest: [a,b,ref] per bone · prims: [bone,a,ra,b,rb,melt,colour]
    this.F0=rest.map(b=>triad(...b));this.a0=rest.map(b=>b[0]);this.L0=rest.map(b=>hypot(...sub(b[1],b[0])));this.prims=prims;this.M=new Float32Array(rest.length*12);if(!gl)return;
    const pre=prims.map(([,p,ra,q,rb,k])=>{const d=sub(q,p);return[p,d,dot(d,d)||1,ra,rb,k]}),n0=pre.length;
    const one=(i,x,y,z)=>{const q=pre[i],p=q[0],d=q[1],X=x-p[0],Y=y-p[1],Z=z-p[2];let t=(X*d[0]+Y*d[1]+Z*d[2])/q[2];t=t<0?0:t>1?1:t;const A=X-d[0]*t,G=Y-d[1]*t,E=Z-d[2]*t;return sqrt(A*A+G*G+E*E)-q[3]-(q[4]-q[3])*t};
    const f=(x,y,z)=>{let d=1e3;for(let i=0;i<n0;i++){const e=one(i,x,y,z),k=pre[i][5],h=k-(d>e?d-e:e-d);d=h>0?(d<e?d:e)-h*h/(4*k):d<e?d:e}return d};
    const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const[,p,ra,q,rb]of prims)for(let i=0;i<3;i++){lo[i]=min(lo[i],p[i]-ra-3,q[i]-rb-3);hi[i]=max(hi[i],p[i]+ra+3,q[i]+rb+3)}
    const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/cell)+1),at=(i,j,k)=>i+n[0]*(j+n[1]*k),v=new Float32Array(n[0]*n[1]*n[2]),Bk=5,far=cell*Bk*.9+1;
    for(let k=0;k<n[2];k+=Bk)for(let j=0;j<n[1];j+=Bk)for(let i=0;i<n[0];i+=Bk){const h=(Bk-1)/2,d=f(lo[0]+(i+h)*cell,lo[1]+(j+h)*cell,lo[2]+(k+h)*cell),skip=abs(d)>far;
      for(let q=k;q<min(k+Bk,n[2]);q++)for(let w=j;w<min(j+Bk,n[1]);w++)for(let u=i;u<min(i+Bk,n[0]);u++)v[at(u,w,q)]=skip?d:f(lo[0]+u*cell,lo[1]+w*cell,lo[2]+q*cell)}
    const id=new Int32Array(v.length).fill(-1),P=[],I=[];
    for(let k=0;k<n[2]-1;k++)for(let j=0;j<n[1]-1;j++)for(let i=0;i<n[0]-1;i++){
      let m=0,x=0,y=0,z=0;const o=at(i,j,k),c=[0,1,n[0],n[0]+1,n[0]*n[1],n[0]*n[1]+1,n[0]*n[1]+n[0],n[0]*n[1]+n[0]+1].map(q=>v[o+q]);if(c.every(q=>q>=0)||c.every(q=>q<0))continue;
      for(const[a,b]of EDGES){const s=c[a],t=c[b];if(s<0!==t<0){const g=s/(s-t);x+=(a&1)+((b&1)-(a&1))*g;y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*g;z+=(a>>2)+((b>>2)-(a>>2))*g;m++}}
      id[o]=P.length/3;P.push(lo[0]+(i+x/m)*cell,lo[1]+(j+y/m)*cell,lo[2]+(k+z/m)*cell)}
    const step=[1,n[0],n[0]*n[1]];
    for(let k=1;k<n[2]-1;k++)for(let j=1;j<n[1]-1;j++)for(let i=1;i<n[0]-1;i++){const o=at(i,j,k),s=v[o]<0;for(let ax=0;ax<3;ax++){if(v[o+step[ax]]<0===s)continue;const u=step[(ax+1)%3],w=step[(ax+2)%3],a=id[o],b=id[o-u],c=id[o-u-w],d=id[o-w];if(a<0||b<0||c<0||d<0)continue;I.push(a,b,c,a,c,d)}}
    const N=P.length/3,D=new Float32Array(N*14),e=.35,bd=new Float64Array(rest.length);
    for(let i=0;i<N;i++){let x=P[i*3],y=P[i*3+1],z=P[i*3+2];const d0=f(x,y,z);let g=norm([f(x+e,y,z)-d0,f(x,y+e,z)-d0,f(x,y,z+e)-d0]);x-=g[0]*d0;y-=g[1]*d0;z-=g[2]*d0;g=norm([f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)]);
      bd.fill(1e3);for(let j=0;j<n0;j++){const d=one(j,x,y,z),b=prims[j][0];if(d<bd[b])bd[b]=d}const o=i*14;D.set([x,y,z,g[0],g[1],g[2]],o);let t=0,d1=0;
      for(let q=0;q<4;q++){let b=0;for(let j=1;j<bd.length;j++)if(bd[j]<bd[b])b=j;if(!q)d1=bd[b];const w=exp(-(bd[b]-d1)/2.9);D[o+6+q]=b;D[o+10+q]=w;t+=w;bd[b]=1e4}for(let q=0;q<4;q++)D[o+10+q]/=t}
    this.D=D;this.I=new Uint16Array(I);MESH.push(this);
  }
  pose(bones,sc){bones.forEach(([a,b,ref],i)=>{const F=triad(a,b,ref),G=this.F0[i],st=clamp(hypot(...sub(b,a))/(this.L0[i]*sc),.6,1.5),sd=sc*st,sw=sc/sqrt(st),o=this.a0[i],M=this.M;
    for(let r=0;r<3;r++){let t=a[r];for(let c=0;c<3;c++){const m=sd*F[0][r]*G[0][c]+sw*(F[1][r]*G[1][c]+F[2][r]*G[2][c]);M[i*12+r*4+c]=m;t-=m*o[c]}M[i*12+r*4+3]=t}})}
  at(i,p){const M=this.M,k=i*12;return[0,1,2].map(r=>M[k+r*4]*p[0]+M[k+r*4+1]*p[1]+M[k+r*4+2]*p[2]+M[k+r*4+3])}
}
const EDGES=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
class Solid{                                                   // a rigid shape with one matrix
  constructor(v,I){this.M=new Float32Array(12);this.D=new Float32Array(v.length*14);v.forEach(([p,n],i)=>this.D.set([...p,...n,0,0,0,0,1,0,0,0],i*14));this.I=new Uint16Array(I);if(gl)MESH.push(this)}
  set(o,x,y,z){for(let r=0;r<3;r++)this.M.set([x[r],y[r],z[r],o[r]],r*4);return this}   // origin and three axes
}
const brick=()=>{const v=[],I=[];for(let a=0;a<3;a++)for(const s of[1,-1]){const n=[0,0,0];n[a]=s;const o=v.length;for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,0,0];p[a]=s;p[(a+1)%3]=i;p[(a+2)%3]=j;v.push([p,n])}I.push(o,o+1,o+2,o,o+2,o+3)}return new Solid(v,I)};
const orb=()=>{const v=[],I=[],n=26,m=16;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*TAU,b=j/m*PI,p=[sin(b)*cos(a),cos(b),sin(b)*sin(a)];v.push([p,p])}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const o=j*(n+1)+i;I.push(o,o+1,o+n+2,o,o+n+2,o+n+1)}return new Solid(v,I)};
const lathe=(P,n=28,more)=>{                                    // spin an outline [radius, height] round the upright axis
  const v=[],I=[];for(let k=0;k<P.length-1;k++){const[r0,y0]=P[k],[r1,y1]=P[k+1],l=hypot(r1-r0,y1-y0)||1,nr=(y1-y0)/l,ny=-(r1-r0)/l,o=v.length;for(let i=0;i<=n;i++){const a=i/n*TAU,c=cos(a),s=sin(a);v.push([[r0*c,y0,r0*s],[nr*c,ny,nr*s]],[[r1*c,y1,r1*s],[nr*c,ny,nr*s]])}for(let i=0;i<n;i++){const q=o+i*2;I.push(q,q+1,q+3,q,q+3,q+2)}}
  if(more)more(v,I);return new Solid(v,I)};
const cupMesh=()=>lathe([[0,0],[5.6,0],[6.6,1.4],[7.3,12.6],[6.5,12.6],[6.1,9.6],[0,9.6]],26,(v,I)=>{const n=12,m=8,R=4.3,r=1.25,o=v.length;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const a=-1.75+i/n*3.5,b=j/m*TAU,x=cos(a),y=sin(a);v.push([[6.4+(R+r*cos(b))*x,6.7+(R+r*cos(b))*y,r*sin(b)],[cos(b)*x,cos(b)*y,sin(b)]])}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=o+i*(m+1)+j;I.push(q,q+1,q+m+2,q,q+m+2,q+m+1)}});
const sackMesh=()=>{                                          // a packet of food. Three bones: the packet, and the two halves of its top, which part when it pours
  const v=[],I=[],n=44,row=([y,hx,hz])=>Array.from({length:n+1},(_,i)=>{const a=i/n*TAU,c=cos(a),s=sin(a);return[hx*sg(c)*abs(c)**.55,y,hz*sg(s)*abs(s)**.75]}),W2=[],
    wall=(R,out)=>{const P=R.map(row),o=v.length,m=n+1;P.forEach((p,j)=>p.forEach((q,i)=>{const t=sub(p[(i+1)%n],p[(i-1+n)%n]),u=sub(P[min(j+1,P.length-1)][i],P[max(j-1,0)][i]);let N=norm(cross(u,t));const s=sin(i/n*TAU);if((N[0]*cos(i/n*TAU)+N[2]*s)*out<0)N=N.map(k=>-k);v.push([q,N]);W2.push([s>=0?1:2,smooth(27,45,q[1])*abs(s)**.75])}));for(let j=0;j<P.length-1;j++)for(let i=0;i<n;i++){const a=o+j*m+i;I.push(a,a+1,a+m+1,a,a+m+1,a+m)}},
    lid=(y,hx,hz,s)=>{const o=v.length;v.push([[0,y,0],[0,s,0]]);W2.push([1,0]);for(const q of row([y,hx,hz])){v.push([q,[0,s,0]]);W2.push([1,0])}for(let i=0;i<n;i++)I.push(o,o+1+i,o+2+i)};
  wall([[0,12.4,6.6],[1.6,14.4,8.8],[9,15.5,11],[21,15.4,10.6],[31,15,8],[38,15,4.2],[43,15.2,1.3],[51,15.5,.9]],1);wall([[51,15,.4],[43,14.8,.7],[38,14.5,3.4],[31,14.3,7]],-1);lid(33,14.2,5.4,1);lid(0,12.4,6.6,-1);
  const m=new Solid(v,I);W2.forEach(([b,w],i)=>{m.D[i*14+7]=b;m.D[i*14+10]=1-w;m.D[i*14+11]=w});m.M=new Float32Array(36);m.lay=([o,X,Y,Zz],open)=>{for(const[b,k]of[[0,0],[1,open],[2,-open]])for(let r=0;r<3;r++)m.M.set([X[r],Y[r],Zz[r],o[r]+Zz[r]*k],b*12+r*4);return m};return m};
const stumpMesh=()=>lathe([[0,-1],[27.5,-1],[25.4,3],[23.8,8],[23.2,17],[22.6,19.4],[21.4,20],[0,20]],40);
const boardMesh=()=>{                                          // a skateboard, kicked up at both ends
  const v=[],I=[],n=34,m=8,L=30,Y=x=>8+.21*max(0,abs(x)-18)**1.55,D=x=>(Y(x+.1)-Y(x-.1))/.2,w=x=>abs(x)<L-9?9:sqrt(max(.04,81-(abs(x)-L+9)**2)),X=i=>{const t=i/n*2-1;return L*(t*1.35-.35*t**3)},g=(a,b)=>{for(let i=0;i<a;i++)for(let j=0;j<b;j++){const q=o+i*(b+1)+j;I.push(q,q+1,q+b+2,q,q+b+2,q+b+1)}};let o;
  for(const s of[1,-1]){o=v.length;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const x=X(i),z=(j/m*2-1)*w(x),d=D(x),N=norm([-d*s,s,0]);v.push([[x,Y(x)+(s>0?.8:-.8)+abs(z/9)**3*.7,z],N])}g(n,m)}
  for(const s of[1,-1]){o=v.length;for(let i=0;i<=n;i++)for(const k of[.8,-.8]){const x=X(i),e=.2,N=norm([-(w(x+e)-w(x-e))/(2*e),0,s]);v.push([[x,Y(x)+k+.7*(w(x)/9)**3,s*w(x)],N])}g(n,1)}
  for(const x0 of[-15,15])for(const z0 of[-6.4,6.4]){const k=16;o=v.length;for(let i=0;i<=k;i++)for(const q of[-1.7,1.7]){const a=i/k*TAU;v.push([[x0+3.2*cos(a),3.2+3.2*sin(a),z0+q],[cos(a),sin(a),0]])}g(k,1);for(const q of[-1.7,1.7]){const c=v.length;v.push([[x0,3.2,z0+q],[0,0,sg(q)]]);for(let i=0;i<=k;i++){const a=i/k*TAU;v.push([[x0+3.2*cos(a),3.2+3.2*sin(a),z0+q],[0,0,sg(q)]])}for(let i=0;i<k;i++)I.push(c,c+1+i,c+2+i)}}
  return new Solid(v,I)};
const padMesh=()=>lathe([[0,0],[18.5,0],[18.8,2.4],[17,4.6],[14.2,5],[13.6,3.4],[0,3.4]],34),domeMesh=()=>{const P=[[12.6,-3],[12.6,3.4]];for(let i=1;i<=8;i++){const a=i/8*PI/2;P.push([12.6*cos(a)**.75,3.4+4.6*sin(a)])}return lathe(P,34)};
const carton=()=>{                                             // an open cardboard box, flaps folded out: 68 × 52 × 30
  const v=[],I=[],q=(a,b,c,d,t=1.1)=>{const n=norm(cross(sub(b,a),sub(d,a)));for(const s of[1,-1]){const o=v.length;for(const p of[a,b,c,d])v.push([add(p,n,s*t/2),n.map(k=>k*s)]);I.push(o,o+1,o+2,o,o+2,o+3)}},X=34,Z=26,Y=30;
  for(const s of[1,-1]){q([-X,0,s*Z],[X,0,s*Z],[X,Y,s*Z],[-X,Y,s*Z]);q([s*X,0,-Z],[s*X,0,Z],[s*X,Y,Z],[s*X,Y,-Z]);q([-X,Y,s*Z],[X,Y,s*Z],[X-2,Y-(s>0?9:-7),s*(Z+(s>0?9:11))],[-X+2,Y-(s>0?9:-7),s*(Z+(s>0?9:11))]);q([s*X,Y,-Z],[s*X,Y,Z],[s*(X+13),Y-5,Z-2],[s*(X+13),Y-5,-Z+2])}
  q([-X,.8,-Z],[X,.8,-Z],[X,.8,Z],[-X,.8,Z]);return new Solid(v,I)};
const card=()=>new Solid([[-1,-1],[1,-1],[1,1],[-1,1]].map(p=>[[...p,0],[0,0,1]]),[0,1,2,0,2,3]);

