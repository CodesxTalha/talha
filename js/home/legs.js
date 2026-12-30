// How legs walk.
/* ───────── legs ───────── */
const ik=(a,b,l1,l2,pole)=>{let d=sub(b,a),D=hypot(...d)||.01;const m=(l1+l2)*.996;if(D>m){d=d.map(n=>n*m/D);D=m;b=add(a,d)}const n=d.map(q=>q/D),k=clamp((l1*l1-l2*l2+D*D)/(2*D),-l1,l1),h=sqrt(max(0,l1*l1-k*k)),o=norm(add(pole,n,-dot(pole,n)));return[[0,1,2].map(i=>a[i]+n[i]*k+o[i]*h),b]};
const mkFeet=n=>Array.from({length:n},()=>({x:0,z:0,h:0,s:1,sw:false,fx:0,fz:0,fh:0,loc:0,l:[0,0,0],lv:[0,0,0],t:[0,0,0],ov:0,o:[0,0,0]}));
function stepFeet(e,h,g){                                      // a paw stays planted where it landed until it is its turn
  const ct=cos(e.yaw),st=sin(e.yaw),sp=hypot(e.vx,e.vz)/S,go=sp>16&&!e.air;if(go)e.cyc=(e.cyc+g.rate*h)%1;let busy=0;for(const f of e.feet)if(f.s<1)busy++;
  e.feet.forEach((f,i)=>{
    const X=f.t[0]*e.kx,Y=f.t[1],Z=f.t[2]*e.kz,hx=e.x+(X*ct-Z*st)*S,hz=e.z+(X*st+Z*ct)*S;
    if(e.air||e.loose||Y>2){
      if(!f.loc){const dx=(f.x-e.x)/S,dz=(f.z-e.z)/S;f.l=[(dx*ct+dz*st)/e.kx,f.h/S/e.ky,(-dx*st+dz*ct)/e.kz];f.lv=[0,0,0];f.loc=1}
      for(let k=0;k<3;k++)[f.l[k],f.lv[k]]=spring(f.l[k],f.lv[k],f.t[k],e.air?620:420,.85,h);
      const lx=f.l[0]*e.kx,lz=f.l[2]*e.kz;f.x=e.x+(lx*ct-lz*st)*S;f.z=e.z+(lx*st+lz*ct)*S;f.h=max(0,f.l[1]*e.ky*S);f.s=1;f.sw=false;return}
    if(f.loc){f.loc=0;f.s=0;f.fx=f.x;f.fz=f.z;f.fh=f.h;f.sw=false}
    if(go){const q=(e.cyc+g.off[i])%1;
      if(q>=g.duty){const s=(q-g.duty)/(1-g.duty);if(!f.sw){f.sw=true;f.fx=f.x;f.fz=f.z;f.fh=f.h}const ahead=((1-s)*(1-g.duty)+g.duty*.5)/g.rate,k=s*s*(3-2*s);f.x=lerp(f.fx,hx+e.vx*ahead,k);f.z=lerp(f.fz,hz+e.vz*ahead,k);f.h=sin(s*PI)*g.lift*S+f.fh*(1-k)*.4;f.s=1}
      else{f.sw=false;f.h*=exp(-h*40);if(hypot(f.x-hx,f.z-hz)>46*S){f.x=lerp(f.x,hx,.3);f.z=lerp(f.z,hz,.3)}}
    }else{if(f.sw){f.sw=false;f.s=0;f.fx=f.x;f.fz=f.z;f.fh=f.h}
      if(f.s<1){f.s=min(1,f.s+h/(e.quick||.13));const k=f.s*f.s*(3-2*f.s);f.x=lerp(f.fx,hx,k);f.z=lerp(f.fz,hz,k);f.h=lerp(f.fh,0,k)+sin(f.s*PI)*5*S}
      else if(busy<2&&hypot(f.x-hx,f.z-hz)>4*S){f.s=0;f.fx=f.x;f.fz=f.z;f.fh=0;busy++}else f.h=0}
  });
}
/* body space: X forward, Y up, Z to its right */
const place=(e,X,Y,Z=0)=>{
  const X2=X*X;Z=Z*e.kz+(e.bend||0)*X2/sqrt(1+X2*X2/1210000)/625;X*=e.kx;Y*=e.ky;const cr=cos(e.roll),sr=sin(e.roll),dy=Y-e.yr,y=e.yr+dy*cr-Z*sr,z=dy*sr+Z*cr,cp=cos(e.pitch||0),sp=sin(e.pitch||0),x=X*cp-(y-22)*sp,q=22+X*sp+(y-22)*cp,ct=cos(e.yaw),st=sin(e.yaw);
  return[e.x+(x*ct-z*st)*S,e.y+q*S,e.z+(x*st+z*ct)*S];
};
const dirOf=(e,X,Y,Z)=>{const o={...e,x:0,z:0,y:0,bend:0,kx:1,ky:1,kz:1};return sub(place(o,X,e.yr+Y,Z),place(o,0,e.yr,0)).map(n=>n/S)};
const basis=(yaw,pitch,roll)=>{const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),F=[cy*cp,sp,sy*cp],U=[-cy*sp,cp,-sy*sp],R=[-sy,0,cy],c=cos(roll),s=sin(roll);return{F,U:U.map((n,i)=>n*c-R[i]*s),R:R.map((n,i)=>n*c+U[i]*s)}};
const on=(o,m,f,u,r,sc=S)=>[0,1,2].map(i=>o[i]+(f*m.F[i]+u*m.U[i]+r*m.R[i])*sc);
const atRest=(e,fn)=>{const k=S;S=1;const o=fn({...e,x:0,z:0,y:0,yaw:0,roll:0,pitch:0,bend:0,hyaw:0,hpit:0,air:false,rest:true});S=k;return o};

