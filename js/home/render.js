// Drawing the whole scene with one depth buffer.
/* ───────── drawing: one scene, one depth, so paws, hands and ball always overlap correctly ───────── */
let gl=glEl.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true}),flat=gl?null:glEl.getContext('2d'),prog=null,dust=null,U={},dustBuf,dustVao;
const VS=`#version 300 es
in vec3 p,n;in vec4 bi,bw;uniform vec4 M[99];uniform vec4 page;uniform vec4 cam;out vec3 r,rn,w,wp;
void main(){vec4 q=vec4(p,1.),m=vec4(n,0.);vec3 P=vec3(0.),N=vec3(0.);
 for(int i=0;i<4;i++){int b=int(bi[i])*3;float k=bw[i];if(k<=0.)continue;P+=k*vec3(dot(M[b],q),dot(M[b+1],q),dot(M[b+2],q));N+=k*vec3(dot(M[b],m),dot(M[b+1],m),dot(M[b+2],m));}
 r=p;rn=n;w=N;wp=P;float z;if(page.z>.5){P.x+=P.y*cam.z;P.z+=P.y*cam.w;P.y=0.;z=.95;}else z=-(P.z*cam.y+P.y*cam.x-600.)/1500.;
 gl_Position=vec4(P.x/page.x*2.-1.,1.-(P.z*cam.x-P.y*cam.y)/page.y*2.,z,1.);}`;
const FS=`#version 300 es
precision highp float;in vec3 r,rn,w,wp;out vec4 o;uniform vec4 page,cam,rug,shc;uniform vec3 sun,H,C0,CA;uniform vec4 eye,lid,mo,occ[7];uniform float kind,soft,floorY;uniform sampler2D tex;
float aa(float d){return 1.-smoothstep(-soft,soft,d);}
float arc(vec2 e,float c,float hw,float th){return max(abs(e.y-c*e.x*e.x)-th,abs(e.x)-hw);}
float poly(vec2 p,vec2 v[19]){float d=1e9,s=1.;for(int i=0,j=18;i<19;j=i,i++){vec2 e=v[j]-v[i],w=p-v[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));
 bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;}return s*sqrt(d);}
float dim(){float k=0.;for(int i=0;i<7;i++){vec4 q=occ[i];if(q.w<=0.)continue;vec3 d=q.xyz-wp;float t=dot(d,sun);if(t<q.w*.3)continue;k=max(k,1.-smoothstep(q.w*.84,q.w,sqrt(max(dot(d,d)-t*t,0.))));}return k;}
vec3 food(vec2 p){vec2 i=floor(p),f=fract(p);float m=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y));float h=fract(sin(dot(i+g,vec2(12.9,78.2)))*43758.5);vec2 q=g+vec2(.25+.5*h,.25+.5*fract(h*57.3))-f;float d=dot(q,q);if(d<m){m=d;id=h;}}return mix(mix(vec3(.80,.54,.30),vec3(.69,.43,.23),step(.5,id)),vec3(.47,.28,.14),smoothstep(.17,.30,m));}
vec3 ballCol(vec3 n){vec3 a=abs(n);float P=max(max(a.y*.5257+a.z*.8507,a.x*.5257+a.y*.8507),a.z*.5257+a.x*.8507)/2.3274;
 float h[10];h[0]=a.x*.3568+a.z*.9342;h[1]=a.y*.9342+a.z*.3568;h[2]=a.x*.9342+a.y*.3568;h[3]=h[0]-a.x*.7136;h[4]=h[1]-a.z*.7136;h[5]=h[2]-a.y*.7136;float s=(a.x+a.y+a.z)*.57735;h[6]=s;h[7]=s-a.x*1.1547;h[8]=s-a.y*1.1547;h[9]=s-a.z*1.1547;
 float m=-1.,q=-1.;for(int i=0;i<10;i++){if(h[i]>m){q=m;m=h[i];}else if(h[i]>q)q=h[i];}m/=2.2673;q/=2.2673;
 vec3 c=mix(vec3(.99,.99,.97),vec3(.62,.66,.62),(1.-smoothstep(.006,.013,m-q))*.9);return mix(c,vec3(.13,.14,.16),smoothstep(-.004,.004,P-m));}
void main(){
 if(wp.y<floorY)discard;
 if(kind>6.5&&kind<7.5){vec2 e=r.xy,p=vec2(171.+(e.y+.86)*31.,164.-e.x*28.5);   // butterfly: the outline, traced from a plain silhouette
  float wing=poly(p,vec2[19](vec2(172.0,162.0),vec2(175.0,153.0),vec2(181.0,144.0),vec2(188.0,138.0),vec2(196.0,135.6),vec2(204.0,136.2),vec2(209.5,139.0),vec2(209.0,147.0),vec2(204.5,157.0),vec2(198.0,165.0),vec2(191.0,170.5),vec2(194.5,173.0),vec2(195.5,178.0),vec2(194.0,184.0),vec2(190.0,189.0),vec2(184.0,192.6),vec2(178.0,192.0),vec2(173.0,187.0),vec2(172.0,180.0)));
  float body=min(length(e-vec2(clamp(e.x,-.5,.3),-.86))-.085,length(e-vec2(.4,-.86))-.12);
  vec2 q=e-vec2(.46,-.82),t=vec2(.42,.34);float ink=min(body,min(length(q-t*clamp(dot(q,t)/dot(t,t),0.,1.))-.028,length(q-t)-.07));
  if(wing>.5&&ink>0.)discard;
  if(page.z<.5){vec2 root=vec2(172.,170.);bool two=kind>7.1;vec3 g=two?mix(vec3(.98,.60,.12),vec3(1.,.82,.34),smoothstep(4.,36.,length(p-root))):mix(vec3(.93,.38,.14),vec3(1.,.63,.22),smoothstep(4.,36.,length(p-root)));
   vec2 tip[5]=vec2[5](vec2(204.,140.),vec2(204.,153.),vec2(194.,166.),vec2(192.,180.),vec2(183.,189.));       // veins out from the body
   for(int i=0;i<5;i+=two?2:1){vec2 v=tip[i]-root,w=p-root;if(length(w-v*clamp(dot(w,v)/dot(v,v),0.,1.))<.9)g=vec3(.42,.14,.05);}
   if(wing>-4.5){g=vec3(.11,.08,.07);vec2 dot6[6]=vec2[6](vec2(197.,138.),vec2(205.,139.),vec2(206.5,148.),vec2(202.,157.),vec2(192.5,181.),vec2(186.,189.5));
    for(int i=0;i<6;i+=two?2:1)if(length(p-dot6[i])<(two?2.3:1.6))g=vec3(1.,.95,.84);}
   o=vec4(ink<0.?vec3(.08,.06,.06):g,1.);return;}}
 if(kind>7.5&&kind<8.5){vec2 e=r.xy;vec2 h=e-vec2(0.,.42);float a=atan(h.y,h.x),L=length(h),pet=L-(.36+.14*cos(a*8.)),stem=max(abs(e.x-.1*sin(e.y*2.))-.045,max(e.y-.2,-.98-e.y));if(min(pet,stem)>0.)discard;if(page.z<.5){o=vec4(L<.17?vec3(1.,.8,.25):pet<0.?vec3(1.):vec3(.35,.55,.18),1.);return;}}
 if(page.z>.5){if(shc.a>0.){o=shc;return;}vec2 g=wp.xz+wp.y*cam.zw-rug.xy,b=vec2(g.x*rug.z+g.y*rug.w,g.y*rug.z-g.x*rug.w);o=b.x>-108.&&b.x<142.&&abs(b.y)<62.?vec4(0.,0.,0.,.2):vec4(0.,0.,0.,.24);return;}
 vec3 N=normalize(w),V=vec3(0.,cam.x,cam.y),q=r-H,c=vec3(1.);float df=dot(N,sun),v=max(dot(N,V),0.),edge=pow(1.-v,3.);
 if(kind<.5){                                                  /* cat: one flat black, with just enough edge to read the shape */
  c=vec3(.098,.094,.112)+.018*smoothstep(-.2,.9,df)+vec3(.115,.115,.14)*edge*smoothstep(0.,.6,df);
  if(q.x<9.&&length(q)>14.6)c=mix(c,vec3(.93,.31,.22),aa(abs(dot(r-C0,CA))-1.35)*step(length(r-C0),17.));
  if(q.y>12.5&&rn.x>.12){float a=length(vec2(abs(q.z)-11.3,(q.y-15.4)*.72));c=mix(c,vec3(.50,.35,.39),aa(a-1.75)*smoothstep(.12,.4,rn.x));}
  if(q.x>3.){for(float s=-1.;s<2.;s+=2.){vec3 n=normalize(vec3(.86,.0,s*.46)),u=normalize(cross(vec3(0.,1.,0.),n)),t=cross(n,u),d=q-vec3(12.8,-1.6,s*6.7);if(dot(q,n)<6.)continue;
    vec2 e=vec2(dot(d,u),dot(d,t));float ct=cos(lid.z*s*.3),st=sin(lid.z*s*.3);e=mat2(ct,st,-st,ct)*e;float R=4.75,op=lid.x*(1.-lid.y),D=length(e)-R;
    if(op>.16){float top=e.y-mix(-R,R+.5,op)+.07*e.x*e.x*(1.-op);vec2 gz=eye.xy*.95;vec3 g=mix(vec3(1.,.74,.25),vec3(1.,.86,.46),smoothstep(1.,-4.,e.y));
      g=mix(g,vec3(.07,.065,.08),aa(length(e-gz)-mix(2.1,3.85,eye.z)));g=mix(g,vec3(1.),aa(length(e-gz-vec2(1.35,1.6))-1.25));c=mix(c,g,aa(max(D,top)));}
    else c=mix(c,vec3(1.,.80,.42),aa(lid.y>.5?arc(e-vec2(0.,1.2),-.17,3.6,.62):arc(e+vec2(0.,1.5),.12,3.6,.62)));}
   if(q.x>10.){vec2 e=q.zy;float a=abs(e.x);
    if(mo.x>.05){float k=mo.x;vec2 m=(e-vec2(0.,-8.6-k))/vec2(2.2,.7+k*2.2);c=mix(c,mix(vec3(.48,.15,.19),vec3(.96,.56,.6),smoothstep(.1,-.5,m.y)),aa((length(m)-1.)*1.5));}
    else c=mix(c,vec3(.42,.37,.43),.85*aa(max(abs(length(vec2(a-1.25,e.y+6.6))-1.25)-.26,e.y+6.6)));
    if(mo.y>.05)c=mix(c,vec3(.96,.56,.6),aa((length((e-vec2(0.,-8.4))/vec2(1.5,1.9*mo.y))-1.)*1.5));
    c=mix(c,vec3(.93,.60,.62),aa((length((e-vec2(0.,-5.1))/vec2(1.55,1.))-1.)*1.2));}}
 }else if(kind<1.5){                                           /* duck: flat white, orange bill and feet */
  bool org=q.x>6.2&&q.y<3.4&&r.x>12.||r.y<6.4;vec3 lit=org?vec3(.98,.62,.15):vec3(1.,.995,.968),sd=org?vec3(.89,.50,.08):vec3(.885,.905,.845);
  c=mix(sd,lit,smoothstep(-.55,.05,df));c=mix(c,sd,.65*smoothstep(.5,.95,edge)*(1.-smoothstep(.2,.8,df)));c*=1.-.16*dim();
  if(!org&&q.x>-5.&&length(q)<9.&&abs(q.z)>2.5){vec2 e=q.xy-vec2(2.7,1.3);if(lid.x>.3)c=mix(c,vec3(.12,.12,.13),aa(length(e/vec2(1.,max(lid.x,.45)))-1.35));else c=mix(c,vec3(.2,.19,.18),aa(arc(e+vec2(0.,.5),.2,1.6,.34)));c=mix(c,vec3(1.,.79,.72),.5*(1.-smoothstep(.9,2.1,length(q.xy-vec2(3.4,-2.2)))));}
 }else if(kind<2.5){                                           /* the guy: flat clothes cut out of one body */
  vec3 skin=vec3(.86,.62,.44),hair=vec3(.235,.16,.135),tee=vec3(.965,.76,.29),pants=vec3(.225,.305,.465);c=skin;float x=r.x,z=abs(r.z);
  if(x>72.5&&z<18.){float f=-(r.y-H.y),u=r.x-H.x,k=u-mix(-6.2,6.1,smoothstep(-2.,7.5,f));if(z>10.9&&u<2.&&f>-4.)k=-1.;c=mix(skin,hair,1.-aa(k));
   if(f>4.&&k<1.){for(float s=-1.;s<2.;s+=2.){vec2 e=vec2(r.z-s*4.5,u+1.1);c=mix(c,vec3(.17,.12,.11),mo.x>.5?aa(length(e/vec2(1.,1.2))-1.05):aa(arc(e,mo.y>.5?-.2:.18,2.,.42)));c=mix(c,hair,.85*aa(arc(vec2(r.z-s*4.6,u-2.3),-.07,2.1,.4)));}
     c=mix(c,vec3(.93,.52,.42),.4*(1.-smoothstep(1.,2.6,length(vec2(z-6.6,u+3.9)))));c=mix(c,vec3(.55,.25,.2),aa(arc(vec2(r.z,u+7.1),.13,2.5,.42)));}}
  else{float nk=length(vec2((x-70.)*1.1,r.z))-8.2;c=mix(c,tee,aa(max(5.-x,max(z-30.,-nk))));c=mix(c,pants,aa(max(x-5.,-27.5-x)));if(z<30.){c=mix(c,vec3(.99,.99,.97),aa(x+80.));c=mix(c,vec3(.93,.36,.27),aa(x+84.6));c=mix(c,vec3(1.),aa(max(abs(x+90.5)-.9,r.y-3.)));}}
  c*=mix(.90,1.,smoothstep(-.45,.2,df));c*=1.-.07*edge;c*=1.-.24*dim();
 }else if(kind<3.5){c=ballCol(normalize(r));c*=mix(.80,1.,smoothstep(-.5,.35,df));c=mix(c,vec3(1.),.75*smoothstep(.965,.985,dot(N,normalize(sun+V))));}
 else if(kind<4.5){c=vec3(.86,.88,.88);if(rn.y>.5){vec2 t=r.zx*.5+.5;c=texture(tex,vec2(t.x*.5,1.-t.y)).rgb;}c*=mix(.82,1.,smoothstep(-.4,.4,df))*(1.-.2*dim());}
 else if(kind<5.5){c=vec3(.68,.71,.73);if(rn.x<-.5){vec2 t=r.zy*.5+.5;c=texture(tex,vec2(.5+t.x*.5,1.-t.y)).rgb;}}
 else if(kind>16.5){                                          /* skateboard */
  if(r.y<6.3)c=length(vec2(abs(r.x)-15.,r.y-3.2))<1.1?vec3(.98,.97,.9):vec3(1.,.80,.30);else if(rn.y>.3){c=vec3(.50,.40,.86);c=mix(c,vec3(1.,.97,.88),aa(abs(abs(r.z)-3.1)-.85));vec2 b=vec2(abs(abs(r.x)-15.)-2.6,abs(r.z)-1.);c=mix(c,vec3(.93,.92,1.),aa(length(b)-.6));}else c=vec3(.95,.80,.56);c*=mix(.80,1.,smoothstep(-.35,.35,df))*(1.-.2*dim());}
 else if(kind>15.5){                                          /* tree stump: rings on top, bark round it */
  float L=length(r.xz-vec2(1.6,-1.)),a=atan(r.z,r.x);if(rn.y>.72&&length(r.xz)<20.8+.7*sin(a*7.)){float q=L+.5*sin(a*3.+1.)+.3*sin(a*8.);c=mix(vec3(.93,.77,.53),vec3(.80,.60,.37),aa((abs(fract(q*.235)-.5)-.13)*4.2)*.62);c=mix(c,vec3(.74,.54,.32),aa(L-1.2));c=mix(c,vec3(.74,.54,.32),aa(max(abs(sin(a-2.2)*L)-.5+L*.018,max(-cos(a-2.2),0.)*99.+L-17.)));}
  else{c=vec3(.52,.36,.23);c=mix(c,vec3(.43,.29,.18),smoothstep(.15,.45,sin(a*19.+sin(r.y*.35)*.9)));}c*=mix(.82,1.,smoothstep(-.35,.45,df))*(1.-.18*dim());}
 else if(kind>14.5){c=C0*mix(.84,1.,smoothstep(-.35,.35,df))*(1.-.16*dim());}
 else if(kind>13.5){vec2 e=r.xz;float g=length(e-vec2(0.,1.6))*1.-3.1,t=1e3;for(int i=0;i<4;i++){float x=(float(i)-1.5)*2.9,y=-3.1+abs(float(i)-1.5)*1.25;t=min(t,length((e-vec2(x,y))*vec2(1.,.82))-1.35);}c=mix(C0,vec3(1.,.99,.95),rn.y>.55?aa(min(g,t)):0.);c*=mix(.84,1.,smoothstep(-.35,.35,df))*(1.-.16*dim());}
 else if(kind>12.5)c=vec3(.31,.52,.82)*mix(.84,1.,smoothstep(-.35,.35,df))*(1.-.18*dim());
 else if(kind>11.5){                                          /* the packet: paper, a red top and foot, and a fish */
  float tri=abs(fract(r.x*.2)-.5)*2.;if(r.y>49.+tri*1.9)discard;bool in1=rn.y>.9&&r.y>30.||r.y>30.5&&dot(rn.xz,r.xz)<-.02;vec3 red=vec3(.93,.33,.24);
  if(in1)c=rn.y>.9?food(r.xz*.3):vec3(.86,.80,.68);
  else{c=vec3(1.,.97,.89);c=mix(c,red,aa(41.-r.y));c=mix(c,red,aa(r.y-6.2));if(r.y>42.6)c=mix(c,vec3(1.,.55,.45),.55*smoothstep(.2,.7,sin(r.x*2.4)));
   if(abs(rn.z)>.3&&r.y<40.){vec2 p=vec2(r.x*sign(rn.z),r.y-23.5);vec2 q=p-vec2(-1.8,0.);float b=(length(q/vec2(7.6,4.9))-1.)*4.9,t=max(abs(p.y)-(p.x-3.2)*.78,p.x-10.2);c=mix(c,vec3(.97,.58,.20),aa(min(b,t)));c=mix(c,vec3(1.,.97,.89),aa(length(p-vec2(-5.4,1.1))-1.15));c=mix(c,vec3(1.,.97,.89),.9*aa(max(abs(length(p-vec2(-7.4,0.))-6.)-.42,abs(p.y)-2.9)));
    for(int i=0;i<3;i++){vec2 e=p-vec2(float(i)*5.4-5.4,-10.6);c=mix(c,vec3(.80,.55,.32),aa(length(e)-1.5));}}}
  c*=mix(.84,1.,smoothstep(-.45,.35,df))*(1.-.16*dim());}
 else if(kind>10.5){float d=length(r.xz);c=vec3(.995,.985,.945);if(d<6.45&&r.y<9.8&&r.y>9.4){vec2 e=r.xz-mo.xy;c=mix(vec3(.36,.21,.13),vec3(.56,.37,.24),smoothstep(3.4,2.6,length(e*vec2(1.,1.2)+vec2(1.6,-1.)))*.55);}else if(d<6.9&&r.y<12.4&&dot(rn.xz,r.xz)<0.)c*=.86;c*=mix(.80,1.,smoothstep(-.45,.35,df))*(1.-.2*dim());}
 else if(kind>9.5){bool in1=dot(rn.xz,r.xz)<0.&&abs(r.x)<34.2&&abs(r.z)<26.2&&r.y<29.;c=vec3(.87,.685,.455);if(in1||rn.y>.8&&r.y<4.)c=vec3(.70,.52,.33)*mix(.80,1.,smoothstep(0.,30.,r.y));else if(abs(r.x)<4.&&abs(rn.z)>.5&&r.y<30.)c=vec3(.93,.80,.60);c*=mix(.84,1.,smoothstep(-.35,.35,df))*(1.-.14*dim());}
 else if(kind>8.5){vec3 n=normalize(r),a=abs(n);float k=a.x>a.y&&a.x>a.z?n.y*.9+n.z*.45:a.y>a.z?n.x*.8-n.z*.6:n.x*.5+n.y*.85;c=mix(vec3(.985,.60,.66),vec3(.89,.42,.52),smoothstep(.1,.8,sin(k*21.)));c*=mix(.84,1.,smoothstep(-.5,.35,df))*(1.-.2*dim());}
 else c=food(r.xz*3.6);
 o=vec4(c,1.);}`;
const DVS=`#version 300 es
in vec3 a;in vec2 b;in float k;in vec4 c;uniform vec4 page;out vec2 uv;out float kd;out vec4 cl;void main(){uv=b;kd=k;cl=c;gl_Position=vec4(a.x/page.x*2.-1.,1.-a.y/page.y*2.,-(a.z-600.)/1500.,1.);}`;
const DFS=`#version 300 es
precision mediump float;in vec2 uv;in float kd;in vec4 cl;out vec4 o;float sg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
void main(){float d;if(kd<.5)d=length(uv)-.8;else if(kd<1.5)d=length(uv/vec2(1.,.34))-.86;else if(kd<2.5){vec2 p=vec2(abs(uv.x),uv.y+.35)*1.25;d=(p.y+p.x>1.?sqrt(dot(p-vec2(.25,.75),p-vec2(.25,.75)))-.3535:sqrt(min(dot(p-vec2(0.,1.),p-vec2(0.,1.)),dot(p-.5*max(p.x+p.y,0.),p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y));}
 else if(kd<3.5){float a=atan(uv.y,uv.x);d=length(uv)-(.58+.26*cos(a*5.));}else d=min(min(sg(uv,vec2(-.6,.6),vec2(.6,.6)),sg(uv,vec2(.6,.6),vec2(-.6,-.6))),sg(uv,vec2(-.6,-.6),vec2(.6,-.6)))-.17;
 float m=(1.-smoothstep(-.07,.07,d))*cl.a;if(m<.01)discard;o=vec4(cl.rgb*m,m);}`;
const screen=document.createElement('canvas');screen.width=256;screen.height=96;const sc2=screen.getContext('2d');
let mk;
function startGL(){
  mk=(v,f,names)=>{const p=gl.createProgram();for(const[t,q]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const k=gl.createShader(t);gl.shaderSource(k,q);gl.compileShader(k);if(!gl.getShaderParameter(k,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(k));gl.attachShader(p,k)}names.forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);return gl.getProgramParameter(p,gl.LINK_STATUS)?p:null};
  prog=mk(VS,FS,['p','n','bi','bw']);dust=mk(DVS,DFS,['a','b','k','c']);
  if(!prog||!dust){const c=glEl.cloneNode();glEl.replaceWith(c);glEl=c;gl=null;flat=c.getContext('2d');return}   // a driver that refuses the shaders still gets the scene, drawn flat
  U={};for(const n of['M','rug','shc','page','cam','sun','H','C0','CA','eye','lid','mo','occ','kind','soft','floorY','tex'])U[n]=gl.getUniformLocation(prog,n);U.dp=gl.getUniformLocation(dust,'page');
  for(const m of MESH){m.vao=gl.createVertexArray();gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,m.D,gl.STATIC_DRAW);[[3,0],[3,12],[4,24],[4,40]].forEach(([c,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,gl.FLOAT,false,56,o)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.I,gl.STATIC_DRAW)}
  dustVao=gl.createVertexArray();gl.bindVertexArray(dustVao);dustBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,dustBuf);[[3,0],[2,12],[1,20],[4,24]].forEach(([c,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,gl.FLOAT,false,40,o)});
  for(const s of SCREENS)s.tex=null;sowGL();
}
const SCREENS=[screen];
function showScreen(s){                                        // a laptop screen and its keyboard, painted on a small canvas
  if(!s.tex){s.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,s.tex);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);s.dirty=true}gl.bindTexture(gl.TEXTURE_2D,s.tex);if(s.dirty){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);s.dirty=false}}
function render(list,parts,view){                                   // list: {m:mesh,k:kind,sc,...uniforms}
  if(flat)return render2D(list,view);if(gl.isContextLost()||!prog)return;const W1=view?view.w:W,H1=view?view.h:H,D1=view?view.d:DPR;
  gl.viewport(0,0,round(W1*D1),round(H1*D1));gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  showScreen(view?.screen||screen);
  gl.useProgram(prog);gl.uniform4f(U.cam,K,CU,LX,LZ);gl.uniform4fv(U.shc,view?.shade||[0,0,0,0]);gl.uniform4f(U.rug,guy.x,guy.z,cos(guy.yaw)/SG,sin(guy.yaw)/SG);gl.uniform3fv(U.sun,SUN);const Z3=[0,0,0],Z4=[0,0,0,0],Zo=new Float32Array(28);
  for(const shadow of[1,0]){gl.uniform4f(U.page,W1,H1,shadow,0);if(!shadow)gl.clear(gl.DEPTH_BUFFER_BIT);   // flattened first, each pixel once, so shadows never pile up
    for(const d of list){if(shadow&&d.noShadow)continue;gl.uniform4fv(U.M,d.m.M);gl.uniform1f(U.kind,d.k);gl.uniform1f(U.floorY,shadow?-1e4:d.floor??-1e4);if(!shadow){gl.uniform1f(U.soft,.8/((d.sc||S)*D1));for(const k of['H','C0','CA'])gl.uniform3fv(U[k],d[k]||Z3);for(const k of['eye','lid','mo'])gl.uniform4fv(U[k],d[k]||Z4);gl.uniform4fv(U.occ,d.occ||Zo)}
      gl.bindVertexArray(d.m.vao);gl.drawElements(gl.TRIANGLES,d.m.I.length,gl.UNSIGNED_SHORT,0)}}
  if(!view)drawGrass();
  if(parts.length){gl.useProgram(dust);gl.uniform4f(U.dp,W1,H1,0,0);gl.depthMask(false);gl.bindVertexArray(dustVao);gl.bindBuffer(gl.ARRAY_BUFFER,dustBuf);const D=new Float32Array(parts.length*60);let o=0;
    for(const[x,y,z,r,a,kd,col,al]of parts){const c=cos(a)*r,s=sin(a)*r,q=(u,v)=>{D.set([x+u*c-v*s,y+u*s+v*c,z,u,-v,kd,...col,al],o);o+=10};q(-1,-1);q(1,-1);q(1,1);q(-1,-1);q(1,1);q(-1,1)}
    gl.bufferData(gl.ARRAY_BUFFER,D,gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,parts.length*6);gl.depthMask(true)}
}
const FLAT=['#19181d','#fffdf6','#f4c14a'];
function render2D(list,view){                                       // no WebGL at all: same skeletons, same colours, drawn as flat shapes
  const g=view?view.g:flat;if(!view){g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H)}const cap=(a,ra,b,rb,sd)=>{const q=p=>sd?[p[0]+p[1]*LX,(p[2]+p[1]*LZ)*K]:pr(p),A=q(a),D=q(b),n=max(1,Math.ceil(hypot(A[0]-D[0],A[1]-D[1])/(min(ra,rb)*.5)));for(let i=0;i<=n;i++){const t=i/n;g.moveTo(lerp(A[0],D[0],t)+lerp(ra,rb,t),lerp(A[1],D[1],t));g.arc(lerp(A[0],D[0],t),lerp(A[1],D[1],t),lerp(ra,rb,t),0,TAU)}};
  const skins=list.filter(d=>d.m.prims),each=(d,sd,f)=>{for(const p of d.m.prims)f(d.m.at(p[0],p[1]),p[2]*(d.sc||S),d.m.at(p[0],p[3]),p[4]*(d.sc||S),p[6])};
  g.fillStyle='rgba(0,0,0,.22)';g.beginPath();for(const d of skins)each(d,1,(a,ra,b,rb)=>cap(a,ra,b,rb,1));g.fill();
  for(const d of[...list].sort((a,b)=>a.m.M[11]-b.m.M[11])){if(d.k===3){const p=pr([d.m.M[3],d.m.M[7],d.m.M[11]]);g.fillStyle='#fff';g.beginPath();g.arc(...p,ball.r,0,TAU);g.fill();g.fillStyle='#23262b';g.beginPath();g.arc(...p,ball.r*.42,0,TAU);g.fill();continue}
    if(d.k===16){const p=pr([d.m.M[3],d.m.M[7],d.m.M[11]]);g.fillStyle='#7a5638';g.beginPath();g.ellipse(p[0],p[1],26*S,19*S,0,0,TAU);g.fill();g.fillStyle='#ecc487';g.beginPath();g.ellipse(p[0],p[1]-14*S,22*S,16*S,0,0,TAU);g.fill();continue}
    if(d.k===17||d.k===12){const M=d.m.M,P=(...v)=>pr([0,1,2].map(i=>M[i*4+3]+M[i*4]*v[0]+M[i*4+1]*v[1]+M[i*4+2]*v[2]));g.fillStyle=d.k===17?'#7f66db':'#fff6e2';g.beginPath();for(const v of d.k===17?[[-30,8,-8],[30,8,-8],[30,8,8],[-30,8,8]]:[[-14,0,8],[14,0,8],[15,46,7],[-15,46,7]])g.lineTo(...P(...v));g.fill();if(d.k===12){g.fillStyle='#f79433';g.beginPath();g.arc(...P(0,23,9),6*S,0,TAU);g.fill()}continue}
    if(d.k===15){const M=d.m.M,c=a=>`rgb(${a.map(n=>round(n*255))})`;for(const[q,L]of[[c(d.C0.map(n=>n*.84)),[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],[c(d.C0),[[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]]]]){g.fillStyle=q;g.beginPath();for(const v of L)g.lineTo(...pr([0,1,2].map(i=>M[i*4+3]+M[i*4]*v[0]+M[i*4+1]*v[1]+M[i*4+2]*v[2])));g.fill()}continue}
    if(d.k>=11&&d.k<=14){const p=pr([d.m.M[3],d.m.M[7],d.m.M[11]]),s=S,C=(c,y,r,q=.72)=>{g.fillStyle=c;g.beginPath();g.ellipse(p[0],p[1]-y*s,r*s,r*q*s,0,0,TAU);g.fill()};if(d.k===11){C('#fffdf4',5*SG/S,7*SG/S,1);C('#6b4226',9*SG/S,5.4*SG/S)}else if(d.k===13)C('#4f85d1',2,18);else C('#ec5038',6,12);continue}
    if(d.k===9){const p=pr([d.m.M[3],d.m.M[7],d.m.M[11]]);g.fillStyle='#f58ea0';g.beginPath();g.arc(...p,yarn.r,0,TAU);g.fill();continue}
    if(d.k===10){const M=d.m.M,P=(...v)=>pr([0,1,2].map(i=>M[i*4+3]+M[i*4]*v[0]+M[i*4+1]*v[1]+M[i*4+2]*v[2])),Q=(c,...L)=>{g.fillStyle=c;g.beginPath();for(const v of L)g.lineTo(...P(...v));g.fill()},X=34,Y=30,N=26;Q('#dfae73',[-X,Y,-N],[X,Y,-N],[X,Y,N],[X,0,N],[-X,0,N],[-X,Y,N]);Q('#94693f',[-X,Y,-N],[X,Y,-N],[X,Y,N],[-X,Y,N]);continue}
    if(d.k===4||d.k===5){const M=d.m.M;g.fillStyle=d.k===4?'#dadedd':'#1b2036';g.beginPath();for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const v=d.k===4?[a,1,b]:[-1,a,b];g.lineTo(...pr([0,1,2].map(i=>M[i*4+3]+M[i*4]*v[0]+M[i*4+1]*v[1]+M[i*4+2]*v[2])))}g.fill();continue}
    if(!d.m.prims)continue;const by={};each(d,0,(a,ra,b,rb,c)=>(by[c||FLAT[d.k]]||=[]).push([a,ra,b,rb]));for(const c in by){g.fillStyle=c;g.beginPath();for(const q of by[c])cap(...q);g.fill()}
    if(d.k<2)for(const s of[1,-1]){const e=d.k?[2.7,1.3,s*6.4]:[14.6,-1.5,s*6.9],p=pr(d.m.at(4,add(d.H,e))),f=sub(d.m.at(4,add(d.H,d.k?[0,0,s]:[1,0,s*.5])),d.m.at(4,d.H));if(f[1]*K+f[2]*CU<0)continue;g.fillStyle=d.k?'#1e1e20':'#ffc856';g.beginPath();g.arc(...p,(d.k?1.4:4.4)*S,0,TAU);g.fill();if(!d.k){g.fillStyle='#19181d';g.beginPath();g.arc(...p,3*S,0,TAU);g.fill()}}}
}
glEl.addEventListener('webglcontextlost',e=>{e.preventDefault();prog=null});glEl.addEventListener('webglcontextrestored',()=>{startGL();plant()});

