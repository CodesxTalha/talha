// The guy on the blanket.
/* ───────── the guy ─────────
   His own units: u along the body (head is +u), y up, w to his right when he is on his front. phi rolls him from front (0) to back (π). */
const guy={x:0,z:0,yaw:-2.6,phi:0,pv:0,goal:0,state:'type',t:0,kick:1,F:[1,0,0],head:[0,0,0],Y:[12,12.5,14.5,20.5],hp:[[0,0,0],[0,0,0]],to:[[0,0,0],[0,0,0]],look:null,lines:[],smile:0,jolt:0,jv:0,calls:25,stroke:0,tired:0};
const gDir=(u,y,w)=>{const a=cos(guy.yaw),b=sin(guy.yaw);return[u*a-w*b,y,u*b+w*a]},gAt=(u,y,w)=>{const d=gDir(u,y,w);return[guy.x+d[0]*SG,d[1]*SG,guy.z+d[2]*SG]},gSpot=(u,w)=>{const p=gAt(u,0,w);return[p[0],p[2]]};
const gLocal=(x,z)=>{const dx=(x-guy.x)/SG,dz=(z-guy.z)/SG,a=cos(guy.yaw),b=sin(guy.yaw);return[dx*a+dz*b,-dx*b+dz*a]};
const wide=u=>u<-96||u>130?0:u<-46?17:u<6?21:u<68?23:u<98?15:25;   // half width of what is lying there: legs, body, head, laptop
function terrain(x,z){                                         // height of him under a point, so anything can stand on him
  const[u,w]=gLocal(x,z),a=abs(w);if(a>30||u<-100||u>132)return 0;if(u>97)return a<24&&u<127?3*SG:0;let y=0;const dome=(yc,ry,hw)=>a<hw?yc+ry*sqrt(1-(a/hw)*(a/hw)):0,Y=guy.Y;
  if(u>-9&&u<70){const i=u<14?0:u<34?1:2,U=[-4,14,34,60],t=clamp((u-U[i])/(U[i+1]-U[i]),0,1);y=dome(lerp(Y[i],Y[i+1],t),11,u<14?21:u<40?18.5:23)*smooth(-10,-3,u)*(1-smooth(66,72,u))}
  if(u<-2)y=max(y,dome(9,lerp(8,10.5,smooth(-60,-10,u)),20)*(1-smooth(-6,0,u))*(u<-50?.7:1));return y*SG;
}
const REST=(()=>{const X=[1,0,0],Z=[0,0,1],o=[[[-4,0,0],[14,0,0],Z],[[14,0,0],[34,0,0],Z],[[34,0,0],[60,0,0],Z],[[62,0,0],[77,0,0],Z],[[85,0,0],[85,-1,0],Z]];
  for(const s of[1,-1]){const n=[-s,0,0];o.push([[57,0,16*s],[57,0,41*s],n],[[57,0,41*s],[57,0,65*s],n],[[57,0,65*s],[57,0,73*s],n])}
  for(const s of[1,-1])o.push([[-4,0,8.5*s],[-46,0,8.5*s],Z],[[-46,0,8.5*s],[-88,0,8.5*s],Z],[[-88,0,8.5*s],[-93.4,-10.7,8.5*s],Z]);return o})();
let guySkin;
function makeGuy(){
  const T='#f6c24a',P='#394d76',N='#db9e70',R='#3c2922',O='#ed5c45',q=[],p=(b,a,ra,c,rc,k,col=N)=>q.push([b,a,ra,c,rc,k,col]),h=(f,u,r)=>[85+u,-f,r];
  for(const s of[1,-1]){p(0,[-4,0,6.5*s],11.4,[14,0,5.6*s],10.8,6,P);p(1,[14,0,5.6*s],10.8,[34,0,6.4*s],10.8,6,T);p(2,[34,0,6.4*s],10.8,[58,0,9*s],11.4,6,T)}p(2,[56,0,-14],8,[56,0,14],8,7,T);
  p(3,[62,0,0],6.8,[77,0,0],5.6,5);p(4,h(-1.2,1.2,1),11.8,h(-1.2,1.2,-1),11.8,4);p(4,h(2.6,-5.2,1.6),8.2,h(2.6,-5.2,-1.6),8.2,6);p(4,h(11.6,-2.8,0),1.5,h(11.9,-2.8,0),1.5,2.5);for(const s of[1,-1])p(4,h(-.6,-1.8,11.4*s),2.5,h(-.6,.4,11.7*s),2.3,1.5);
  p(4,h(-2.6,3.2,2.2),12.3,h(-2.6,3.2,-2.2),12.3,2.5,R);p(4,h(6.4,9.6,-5),4.6,h(7.8,9.8,5.5),3.9,4,R);p(4,h(-3,14.6,1),3.4,h(-7.5,17,4),1.6,4,R);p(4,h(-12,7,-3),4,h(-15.4,8.6,-5.5),1.8,4,R);
  for(const[b,s]of[[5,1],[8,-1]]){p(b,[57,0,16*s],7.6,[57,0,29*s],6.9,6,T);p(b,[57,0,16*s],6.2,[57,0,41*s],5.1,5);p(b+1,[57,0,41*s],5.1,[57,0,65*s],3.7,4);p(b+2,[56,0,66*s],3.6,[56,0,73*s],2.9,3);p(b+2,[59,0,66*s],3.4,[59.4,0,72*s],2.7,3);p(b+2,[60.5,0,65*s],2,[64,0,68.5*s],1.6,2.5)}
  for(const[b,s]of[[11,1],[14,-1]]){p(b,[-4,0,8.5*s],11.8,[-26,0,8.5*s],10.6,5,P);p(b,[-20,0,8.5*s],9,[-46,0,8.5*s],7.4,5);p(b+1,[-46,0,8.5*s],7.4,[-66,0,8.5*s],6.8,4);p(b+1,[-66,0,8.5*s],6.8,[-88,0,8.5*s],4.7,4);p(b+2,[-88.4,1.5,8.5*s],5.4,[-92.6,-10.5,8.5*s],4.7,4,O)}
  guySkin=new Skin(REST,q,2.7);
}
function guyBones(){
  const g=guy,s=smooth(.08,.92,g.phi/PI),cp=cos(g.phi),sp=sin(g.phi),lift=sp*6.5,br=sin(now*1.5)*.45,U=[-4,14,34,60],R=gDir(0,sp,cp),F=gDir(0,-cp,sp);
  g.Y=[12,lerp(12.5,12,s),lerp(14.5,12.2,s)+br*.5,lerp(20.5,12.8,s)+br].map((y,i)=>y+lift-(i?g.jolt*3:0));const J=U.map((u,i)=>gAt(u,g.Y[i],0)),o=[[J[0],J[1],R],[J[1],J[2],R],[J[2],J[3],R]];
  const hc=gAt(lerp(85,83,s),lerp(33,12.6,s)+lift+br*.5,0),hint=norm(add(gDir(s,0,0),[0,1-s*.85,0])),f=g.F,up=norm(add(hint,f,-dot(hint,f))),m={F:f,U:up,R:cross(f,up)};g.head=hc;g.m=m;
  o.push([gAt(62,g.Y[3]+lerp(1.5,0,s),0),add(hc,up,-8*SG),norm(mix3(R,m.R))],[hc,add(hc,f,SG),m.R]);
  [1,-1].forEach((k,i)=>{const a=add(gAt(57,lerp(g.Y[2],g.Y[3],.88),0),R,16*k*SG),pole=g.hand?.[i].pole||norm(gDir(-.3,-.7,k*.8)),[e,w]=ik(a,g.hp[i],25*SG,24*SG,pole),n=norm(cross(norm(sub(w,a)),pole)),d=norm(sub(w,e));d[1]*=.35;const H=g.hand?.[i],hd=H&&H.w>.01?norm(mix3(norm(d),H.d,H.w)):norm(d);o.push([a,e,n],[e,w,n],[w,add(w,hd,8*SG),n])});
  [1,-1].forEach((k,i)=>{const a=add(J[0],R,8.5*k*SG),v=.16+(.5+.5*sin(now*(i?1.3:1.05)+i*2.2))*(i?1.15:.85)*g.kick,q=v-.9,A=mix3(gAt(-46-42*cos(v),8.5+42*sin(v),9*k),i?gAt(-85,6,9*k):gAt(-60+sin(now*.9)*2,5.5,(10+sin(now*.7)*2)*k),s);A[1]+=lift*.5*SG;const[kn,an]=ik(a,A,42*SG,42*SG,norm(add(F,R,k*.12))),t=norm(mix3(norm(gDir(-cos(q),max(sin(q),-.3),0)),i?gDir(-.25,.97,0):gDir(-1,.02,0),s));o.push([a,kn,R],[kn,an,R],[an,add(an,t,12*SG),R])});
  return o;
}
const reachOf=i=>add(gAt(57,lerp(guy.Y[2],guy.Y[3],.88),0),gDir(0,sin(guy.phi),cos(guy.phi)),16*(i?-1:1)*SG);

