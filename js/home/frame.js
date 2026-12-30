// What happens every frame, and layout.
/* ───────── every frame ───────── */
const orbM=orb(),baseM=brick(),lidM=brick(),moundM=orb(),wingR=card(),wingL=card(),wingR2=card(),wingL2=card(),daisyM=card(),yarnM=orb(),boxM=carton(),mugM=cupMesh(),sackM=sackMesh(),padM=padMesh(),domeM=domeMesh(),stumpM=stumpMesh(),boardM=boardMesh();
const rigid=(o,s,yaw,tx=0,tz=0)=>{const F=[cos(yaw),0,sin(yaw)],R=[-sin(yaw),0,cos(yaw)],U=norm([tx,1,tz]),X=norm(add(F,U,-dot(F,U))),Zz=norm(add(add(R,U,-dot(R,U)),X,-dot(R,X)));return[o,X.map(n=>n*s),U.map(n=>n*s),Zz.map(n=>n*s)]};
const poseAll=()=>{catSkin.pose(catBones(cat,V),S);duckSkin.pose(duckBones(duck,DV),S);guySkin.pose(guyBones(),SG)};
function trodden(){                                             // a button with something standing on it looks hovered
  const h=hero.getBoundingClientRect(),on=[[cat,cat.y+22*S,24],[duck,duck.y+18*S,20],[ball,ball.h+ball.r,13],[yarn,yarn.h+yarn.r,9],[box,14*S,28],[board,board.h,26]].filter(([o])=>!(o===ball&&ball.gone)).map(([o,y,r])=>[...pr([o.x,y,o.z]),r*S]);
  for(const el of hero.querySelectorAll('.go>.btn')){const b=el.getBoundingClientRect();el.classList.toggle('trod',on.some(([x,y,r])=>hypot(x-clamp(x,b.left-h.left,b.right-h.left),y-clamp(y,b.top-h.top,b.bottom-h.top))<r))}
}
function draw(){
  trodden();
  poseAll();hiHold();const list=[],Yv=[0,CU,-K];
  const sph=(p,r)=>[...p,r],cs=[sph(cat.sp[0],12.5*S),sph(cat.sp[2],12*S),sph(cat.head,16*S)],bs=ball.gone?[0,0,0,0]:sph([ball.x,ball.h+ball.r,ball.z],ball.r),ds=[sph(place(duck,0,15,0),12.5*S),sph(duck.head,7.4*S)],occ=(...a)=>{const o=new Float32Array(28);a.flat().slice(0,28).forEach((n,i)=>o[i]=n);return o};
  list.push({m:guySkin,k:2,sc:SG,H:[85,0,0],mo:[guy.state==='type'&&sin(now*.9)<.985?1:0,guy.state==='look'?1:0,0,0],occ:occ(...cs,bs,...ds)});
  const ax=(u,y,w)=>gDir(u,y,w).map(n=>n*SG);list.push({m:baseM.set(gAt(112,1.3,0),ax(14.5,0,0),ax(0,1.3,0),ax(0,0,22.5)),k:4,sc:SG,occ:occ(...cs,bs)},{m:lidM.set(gAt(131.5,14.6,0),ax(1,-.45,0),ax(4.6,12.6,0),ax(0,0,22.5)),k:5,sc:SG});
  list.push({m:catSkin,k:0,H:HEAD,C0:CC.C0,CA:CC.CA.map(n=>n*(1+V.bd*.09+V.cu*.9)),eye:[cat.gx,cat.gy,V.pup,0],lid:[V.lid*(1-cat.blink),V.smile,V.tilt,0],mo:[Math.max(V.mouth,meowing()),V.tongue,0,0]});
  list.push({m:duckSkin,k:1,H:DHEAD,lid:[DV.lid*(1-duck.blink),0,0,0],floor:duck.water>.5?0:undefined,occ:occ(...cs,bs),noShadow:duck.water>.5});
  if(ball.size>.03&&(!ball.gone||ball.x>-60&&ball.x<W+60&&ball.z>-60)){const[w,x,y,z]=ball.q,r=ball.r*ball.size,q=ball.sq*.35,rx=r*(1+q),ry=r*(1-q);list.push({m:orbM.set([ball.x,ball.h+ry-ball.sink,ball.z],[rx*(1-2*(y*y+z*z)),ry*2*(x*y+w*z),rx*2*(x*z-w*y)],[rx*2*(x*y-w*z),ry*(1-2*(x*x+z*z)),rx*2*(y*z+w*x)],[rx*2*(x*z+w*y),ry*2*(y*z-w*x),rx*(1-2*(x*x+y*y))]),k:3,sc:ball.r,floor:ball.wet>.5?0:undefined,noShadow:ball.wet>.5})}
  {const y=yarn,[w,a,b,c]=y.q,r=y.r;list.push({m:yarnM.set([y.x,y.h+r,y.z],[r*(1-2*(b*b+c*c)),r*2*(a*b+w*c),r*2*(a*c-w*b)],[r*2*(a*b-w*c),r*(1-2*(a*a+c*c)),r*2*(b*c+w*a)],[r*2*(a*c+w*b),r*2*(b*c-w*a),r*(1-2*(a*a+b*b))]),k:9,sc:r})}
  {const c=cos(box.yaw)*S,n=sin(box.yaw)*S;list.push({m:boxM.set([box.x,0,box.z],[c,0,n],[0,S,0],[-n,0,c]),k:10,occ:occ(...cs,bs,...ds)})}
  {const m=mug,l=(m.lift||0)*.75,e=gDir(-1,0,.35);list.push({m:mugM.set(...rigid([m.x,m.h,m.z],SG,m.yaw,m.tx+e[0]*l,m.tz+e[2]*l)),k:11,sc:SG,mo:[clamp(m.sx,-2.4,2.4),clamp(m.sz,-2.4,2.4),0,0],occ:occ(...cs,bs,...ds)})}
  {const c=cos(board.yaw),n=sin(board.yaw),q=board.lean,U=[n*sin(q),cos(q),-c*sin(q)],R=[-n*cos(q),sin(q),c*cos(q)];list.push({m:boardM.set([board.x,0,board.z],[c*S,0,n*S],U.map(v=>v*S),R.map(v=>v*S)),k:17,occ:occ(...cs,bs,...ds)},{m:stumpM.set([stump.x,0,stump.z],[S,0,0],[0,S,0],[0,0,S]),k:16,occ:occ(...cs,bs,...ds)})}
  list.push({m:sackM.lay(sackAxes(sack,bowl.x,bowl.z,S),sack.open),k:12,occ:occ(...cs,bs,...ds)},
    {m:padM.set([pad.x,0,pad.z],[S,0,0],[0,S,0],[0,0,S]),k:13,occ:occ(...cs,bs,...ds)},{m:domeM.set([pad.x,(3.4-pad.down*3.1)*S,pad.z],[S,0,0],[0,S,0],[0,0,S]),k:14,C0:[.93,.30,.21],occ:occ(...cs,bs,...ds)});
  if(bowl.level>.02)list.push({m:moundM.set([bowl.x,5.5*S,bowl.z],[13*S,0,0],[0,(1+bowl.level*5)*S,0],[0,0,13*S]),k:6,noShadow:true});
  for(const[b,R,L]of[[bf,wingR,wingL],[bf2,wingR2,wingL2]]){const s=S*(b.two?5.9:6.8),c=cos(b.yaw),n=sin(b.yaw);for(const[m,k]of[[R,1],[L,-1]]){const a=.16+b.flap*.6,f=[c*s*.9,s*.12,n*s*.9],o=[-n*k*cos(a)*s,sin(a)*s,c*k*cos(a)*s];list.push({m:m.set(add([b.x,b.y,b.z],o,.86),f,o,[0,1,0]),k:b.two?7.25:7})}}
  if(fl.grow>.02||fl.held){const s=13*S*(fl.held||fl.give>0?1:smooth(0,1,fl.grow)),y=fl.y+s*(fl.held?.6:.95);list.push({m:daisyM.set([fl.x,y,fl.z],[s*.8,0,0],Yv.map(n=>n*s),[0,K,CU]),k:8})}
  const parts=bits.filter(p=>!(p.wait>0)).map(p=>{const k=p.t/p.life,q=[p.x,p.y,p.z],s=pr(q),r=({kib:2.6,steam:4.6+k*5,drop:1.9,grass:3.8,crumb:2.3,heart:6,z:4.4}[p.kind])*S*p.r*(p.kind==='heart'?min(1,p.t*7)*(.8+k*.25):p.kind==='z'?.7+k*.7:1);return[...s,p.z*CU+p.y*K+(p.kind==='heart'||p.kind==='z'?60:4),r,p.a,KIND[p.kind],p.kind==='grass'&&p.r>1?[.5,.64,.18]:HUES[p.kind],p.kind==='steam'?.24*sin(min(1,k)*PI):k>.6?max(0,(1-k)/.4):1]});
  for(let i=0;i<yarn.str.length-1;i++){const a=yarn.str[i],b=yarn.str[i+1];for(let j=0;j<3;j++){const t=j/3,q=[lerp(a.x,b.x,t),lerp(a.h,b.h,t)+.8*S,lerp(a.z,b.z,t)],s=pr(q);parts.push([...s,q[2]*CU+q[1]*K+.5,1.5*S,0,0,[.91,.47,.56],1])}}
  if(cat.stars)for(let i=0;i<4;i++){const a=now*4.6+i*TAU/4,q=add(cat.head,[cos(a)*21*S,17*S,sin(a)*21*S]),s=pr(q);parts.push([...s,q[2]*CU+q[1]*K+20,5*S,a,3,HUES.star,1])}
  daisies(parts);render(list,parts);drawWater();if(!fine&&!ball.gone){const p=bScr();grip.style.transform=`translate(${p[0]}px,${p[1]}px)`;const q=pr([yarn.x,yarn.h+yarn.r,yarn.z]);grip2.style.transform=`translate(${q[0]}px,${q[1]}px)`}
}
function step(dt){
  ptr.still+=dt;if(fine&&mine&&ball.held&&!ptr.ui&&hintT<7&&(hintT+=dt)>=7)hint('drop','right click to let go of the ball');const held=ball.held||ball.gone||ball.caught;if(held)ballStep(dt);const n=max(1,Math.ceil(dt/.0084)),h=dt/n;
  for(let i=0;i<n;i++){now+=h;if(!held)ballStep(h);if(!i){think(dt);thinkD(dt)}catBody(h);duckBody(h)}sndTick(dt);
  if(drag?.o===box)dragStep(dt);knock();boardStep(dt);if(now-kept>2.5)keep();guyStep(dt);bfStep(dt,bf);bfStep(dt,bf2);flStep(dt);shadeStep(dt);rest(dt);hiStep(dt);yarnStep(dt);cupStep(dt);collide();
}
const thrift={sum:0,n:0,gap:1,wait:0,i:0};let peep=1;
let raf=0,prev=0,playing=false,visible=true,cost=0,odd=0;
const pace={sum:0,n:0,base:0,wait:0,done:false};               // if frames run long, try fewer pixels; if that doesn't help, put them back and leave it alone
function watchPace(dt){const p=pace;if(p.done||dt>.2)return;if(p.wait>0){p.wait--;return}p.sum+=dt;if(++p.n<80)return;const a=p.sum/p.n;p.sum=p.n=0;if(p.base){if(a>p.base*.88){quality=p.keep;size();p.done=true;return}p.base=0}if(a>.0215&&quality>.45){p.base=a;p.keep=quality;quality*=.72;size();p.wait=20}}
function frame(t){                                              // the cards borrow the canvas first, the lawn is always drawn last
  raf=requestAnimationFrame(frame);const dt=(t-prev)/1000;prev=t;if(dt<=0)return;const a=performance.now(),live=playing&&visible,on=mq.matches?[]:stages.filter(c=>c.on);let drew=0;
  if(on.length){thrift.sum+=min(dt,.1);if(++thrift.n>45){const m=thrift.sum/thrift.n;thrift.sum=thrift.n=0;if(m>.024&&thrift.gap<4)thrift.gap+=.5;else if(m<.0175&&thrift.gap>1)thrift.gap-=.25}for(const c of on)c.owed=(c.owed||0)+dt;if((thrift.wait-=1)<=0){thrift.wait=round(thrift.gap);const c=on[thrift.i++%on.length];c.play(min(c.owed,.1));c.owed=0;drew=1}}   // one card a frame, fewer if this device is busy
  if(live){if(!on.length)watchPace(dt);step(min(dt,.05));if(drew||!on.length||++odd%2||peep>.4)draw();if(++odd%2||plane.on)drawShade()}else if(drew&&visible)draw();cost=lerp(cost,performance.now()-a,.05)}
function run(on){playing=on;$('#play').hidden=on||!mq.matches;dress();tick()}
function tick(){const on=(playing&&visible||!mq.matches&&stages.some(c=>c.on))&&!document.hidden;if(on&&!raf){prev=performance.now();raf=requestAnimationFrame(frame)}else if(!on&&raf){cancelAnimationFrame(raf);raf=0}}
const upright=()=>W<720||W<H*.86;
let HX=0,HY=0;                                                 // where the words are
function size(){
  const w=hero.clientWidth,h=hero.clientHeight,first=!W,old=first?null:upright(),fx=first?1:w/W,fz=first?1:h/H;W=w;H=h;const full=min(devicePixelRatio||1,2.5);DPR=max(min(full,W<720?1.5:1),min(full,2)*quality);const tall=upright(),sc=clamp(min(W/(tall?560:1270),H/760),.62,1.4);SG=sc*1.3;S=tall?max(.8,sc*1.12):sc*.97;
  glEl.width=round(W*DPR);glEl.height=round(H*DPR);if(back.width!==round(W*full)||back.height!==round(H*full)||!first){back.width=round(W*full);back.height=round(H*full)}const sq=W<720?1.25:.75;shadeEl.width=round(W*sq);shadeEl.height=round(H*sq);BD=full;{const q=hero.querySelector('.go').getBoundingClientRect(),t=hero.getBoundingClientRect();HY=q.bottom-t.top;HX=hero.querySelector('.copy').getBoundingClientRect().right-t.left}ZT=(tall?max(H*.36,HY+34*S):120)/K;ZB=(H-14*S)/K;ball.r=13.5*S;
  Object.assign(pond,tall?{x:W*.255,z:H*.84/K,rx:min(W*.222,150*sc),rz:86*sc}:{x:W*.17,z:H*.72/K,rx:min(W*.125,190*sc),rz:118*sc});[guy.x,guy.z]=tall?[W*.7,H*.63/K]:[W*.795,H*.61/K];bowl.x=tall?W*.67:W*.47;bowl.z=H*.9/K;yarn.r=9.5*S;if(first||old!==tall){[box.x,box.z]=tall?[W*.165,H*.5/K]:[W*.545,H*.27/K];box.yaw=.2}else{box.x*=fx;box.z*=fz}jar.x=bowl.x+SACK.home[0]*S;jar.z=bowl.z+SACK.home[2]*S;[stump.x,stump.z]=tall?[W*.86,max(ZT+46*S,H*.475/K)]:[W*.675,H*.27/K];if(first||old!==tall){[board.x,board.z]=tall?[W*.8,H*.795/K]:[W*.725,H*.875/K];board.yaw=-.22}else{board.x*=fx;board.z*=fz}board.goal=null;board.v=0;drag=null;pad.x=tall?min(W*.88,bowl.x+134*S):bowl.x+138*S;pad.z=bowl.z-(tall?6:10)*S;{const p=gSpot(...mug.home);mug.x=p[0];mug.z=p[1];mug.h=0;mug.by=null}layRoads();if(old!==tall)unpack(false);{const f=$('#feed'),w=max(56,46*S),h=w;f.classList.toggle('up',tall);f.style.cssText=`width:${w}px;height:${h}px;transform:translate(${pad.x-w/2}px,${pad.z*K-w*.5}px)`}
  water.w=pond.rx*2.3;water.h=pond.rz*2.3*K;water.x0=pond.x-water.w/2;water.y0=pond.z*K-water.h/2;Object.assign(water.style,{left:water.x0+'px',top:water.y0+'px',width:water.w+'px',height:water.h+'px'});const wd=min(DPR,1.5);water.width=round(water.w*wd);water.height=round(water.h*wd);
  if(first){cat.x=W*(tall?.45:.5);cat.z=H*(tall?.7:.56)/K;duck.x=W*(tall?.17:.37);duck.z=H*(tall?.62:.5)/K;duck.fy=duck.yaw=.3;yarn.x=W*(tall?.42:.46);yarn.z=H*(tall?.7:.62)/K;ball.x=W*(tall?.6:.58);ball.z=H*(tall?.78:.66)/K;for(const e of[cat,duck])for(const f of e.feet){f.x=e.x;f.z=e.z}bf.x=W*.62;bf.z=H*.4/K;bf.y=40*S;bf2.x=W*(tall?.25:.3);bf2.z=H*(tall?.55:.52)/K;bf2.y=30*S;fl.x=W*(tall?.5:.4);fl.z=H*(tall?.93:.84)/K;fl.grow=1;for(let i=0;i<6;i++)guy.lines.push({in:pick([0,8,16]),w:[[rand(12,26),pick(HUE)],[rand(14,34),pick(HUE)],[rand(6,20),pick(HUE)]],max:60});unpack(true);yarn.str.length=0;for(const e of[cat,duck])for(const f of e.feet){f.x=e.x;f.z=e.z}}
  else for(const o of[cat,duck,ball,bf,bf2,fl,yarn,...yarn.str,...cat.feet,...duck.feet]){o.x*=fx;o.z*=fz}guy.hp=[[0,0,0],[0,0,0]];if(!first){guy.hand=null;for(let i=0;i<40;i++)guyStep(1/60)}
  const k=clamp(min(W,H*1.5)/1290,.6,1.3)*(tall?.66:1);canopy=[[1.03,-.1,2.62,.8,0],[1.05,.06,2.86,.86,1],[.97,-.14,2.28,.72,2],[1.05,.2,3.1,.78,2],[1.04,.36,3.02,.66,0]].map(([x,y,a,s,i],n)=>({x:(x+(tall?.07:0))*W,y:y*H*(tall?.72:1),a,s:s*k,i,p:n*1.7,f:.62+n*.05}));paintBack();sow();
}

