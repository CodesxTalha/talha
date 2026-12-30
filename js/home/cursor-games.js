// The "Say hi" button being towed, and your cursor being borrowed.
/* the Say hi button can be towed: hi.x, hi.y are how far it is from its own place */
const hiEl=$('#hi'),hi={x:0,y:0,get over(){const[x,y]=hiAt();return ptr.seen&&Math.abs(ptr.x-x)<hiEl.offsetWidth/2+4&&Math.abs(ptr.y-y)<hiEl.offsetHeight/2+4},wait:rand(16,28),w:0};
const hiAt=()=>{const p=hiEl.offsetParent;return[p.offsetLeft+hiEl.offsetLeft+hiEl.offsetWidth/2+hi.x,p.offsetTop+hiEl.offsetTop+hiEl.offsetHeight/2+hi.y]};   // in the lawn's own pixels
hiEl.addEventListener('click',()=>{hi.x=hi.y=0;hiEl.classList.remove('towed','under');hiEl.style.translate=hiEl.style.rotate='';hi.wait=rand(90,150);if(cat.state==='bring'){hearts(3);go('stretch')}});
const hiHome=()=>{const[x,y]=hiAt();return[x-hi.x,y-hi.y]};
function hiStep(dt){
  if(hi.w!==W){hi.w=W;hi.x=hi.y=0}
  const away=!!(hi.x||hi.y);if(away&&cat.state!=='bring')hi.wait=min(hi.wait,4);       // left lying about: he owes it a trip home
  if(cat.state!=='bring'&&(hi.wait-=dt)<=0&&!(away&&hi.over)){hi.wait=3;                                 // now and then, when he has nothing on and you are up here
    if((away||fine&&ptr.seen&&!mine&&scrollY<H*.25)&&W>=720&&FREE.has(cat.state)&&!['pet','beg','drink','sniff','nap','perch'].includes(cat.state)&&!cat.up&&!cat.in&&!cat.air&&!cat.hop){const bite=!away&&!ptr.ui&&hypot(ptr.x-hiAt()[0],ptr.y-hiAt()[1])>220&&Math.random()<.35;go(bite?'nab':'bring',{home:away});hi.wait=rand(55,110)}}}
function pawsOn(d,f){                                          // lying on it with his front legs, rump up, hauling with the back two
  pose('bow',{py:33-f*3,cy:10+f,px:-24-f*5,cx:15,hx:3,hy:24+f*2,my:0,nod:.05,earB:.2+.15*f,lid:1-.25*f,pup:.8,tA:1.4,tC:.05});paw(0,d.reach+3,2,10);paw(1,d.reach+3,2,-10)}
const fake=hero.appendChild(document.createElement('i'));fake.id='fake';   // your cursor, drawn by the page while he is the one moving it
/* Your cursor is drawn by this page while he has it, and afterwards: it stays where he leaves it, comes back under your hand
   as you move (as the football does after a kick), and a click lands where the cursor is seen. */
const cur={on:false,ox:0,oy:0,px:0,py:0};
function cursorPut(x,y,turn=0){
  const[bx,by]=hiAt();hiEl.classList.toggle('vhover',abs(x-bx)<hiEl.offsetWidth/2&&abs(y-by)<hiEl.offsetHeight/2);
  fake.style.transform=`translate(${x-4}px,${y-3}px) rotate(${turn}rad)`}
function cursorDrop(){cur.on=false;cur.ox=cur.oy=0;hero.classList.remove('nabbed');hiEl.classList.remove('vhover')}
function nabHold(){
  const d=cat.d;
  if(cat.state!=='nab'||!d.held||d.placed){if(cur.on)cursorPut(ptr.x+cur.ox,ptr.y+cur.oy);return}
  if(!cur.on){cur.on=true;cur.px=ptr.x;cur.py=ptr.y;hero.classList.add('nabbed');const u=getComputedStyle(document.documentElement).getPropertyValue('--cur').match(/url\([^)]*\)/g);fake.style.backgroundImage=u?u[u.length-1]:''}
  cur.ox=d.tip[0]-ptr.x;cur.oy=d.tip[1]-ptr.y;cursorPut(d.tip[0],d.tip[1],d.turn);if(d.drop)d.placed=1}
const cursorBack=()=>{if(cat.state==='nab'&&cat.d.held)next();cursorDrop()};
hero.addEventListener('pointermove',e=>{if(!cur.on)return;const[x,y]=at(e),m=hypot(x-cur.px,y-cur.py);cur.px=x;cur.py=y;
  if(cat.state==='nab'&&cat.d.held&&!cat.d.placed)return;const k=exp(-m/240);cur.ox*=k;cur.oy*=k;if(hypot(cur.ox,cur.oy)<4)cursorDrop();else cursorPut(x+cur.ox,y+cur.oy)});
hero.addEventListener('pointerdown',e=>{if(cur.on&&e.pointerType==='mouse'){e.stopImmediatePropagation();e.preventDefault()}},true);
hero.addEventListener('click',e=>{if(!cur.on||!e.detail)return;e.preventDefault();e.stopImmediatePropagation();
  const r=hero.getBoundingClientRect(),el=document.elementFromPoint(r.left+ptr.x+cur.ox,r.top+ptr.y+cur.oy)?.closest('a,button');cursorBack();el?.click()},true);
hero.addEventListener('pointerleave',cursorBack);addEventListener('scroll',cursorBack,{passive:true});addEventListener('keydown',e=>{if(e.key==='Escape')cursorBack()});
function hiHold(){
  nabHold();                                             // while it is in his mouth the button is wherever his mouth is, and nowhere else
  const d=cat.d,held=cat.state==='bring'&&d.held;let tilt=0;
  if(held&&d.paws){const h=cat.yaw,[bx,by]=hiAt(),hw=hiEl.offsetWidth/2,m=pr([cat.x+cos(h)*d.reach*cat.kx*S,5*S,cat.z+sin(h)*d.reach*cat.kx*S]);
    const k=smooth(0,.3,cat.t-d.held),x=m[0]+cos(h)*hw*.68,y=m[1]+sin(h)*hiEl.offsetHeight*.3;
    hi.x+=lerp(d.from[0],x,k)-bx;hi.y+=lerp(d.from[1],y,k)-by;tilt=cos(h)*5*k}
  else if(held){const h=cat.hyaw,[bx,by]=hiAt(),hw=hiEl.offsetWidth/2,m=pr(add(cat.head,[cos(h)*9*S,-6*S,sin(h)*9*S]));
    const k=smooth(0,.3,cat.t-d.held),x=m[0]+cos(h)*hw*.8,y=m[1]+sin(h)*(hiEl.offsetHeight/2+6)+4;
    hi.x+=lerp(d.from[0],x,k)-bx;hi.y+=lerp(d.from[1],y,k)-by;tilt=cos(h)*8*k}
  const on=!!(held||hi.x||hi.y);hiEl.classList.toggle('towed',on);{const[x,y]=hiAt()}
  hiEl.style.translate=on?hi.x.toFixed(1)+'px '+hi.y.toFixed(1)+'px':'';hiEl.style.rotate=on&&tilt?tilt.toFixed(1)+'deg':''}
function think(dt){
  const e=cat,s=e.state;e.gentle=false;e.t+=dt;e.dt=dt;e.cool-=dt;Object.assign(T,BASE);e.feet.forEach((f,i)=>{f.ov=0;f.t=[...POSE.stand.f[i]]});e.swish=.8;e.stars=0;e.back=e.loose=e.fyLock=false;e.fix=null;e.quick=.13;feel(dt);
  e.ease=['keys','gift','greet','toBowl','beg','perch'].includes(s)?46:16;
  if(FREE.has(s)&&!e.air&&!e.hop){
    if(bowl.level>.9)go('sniff');else if(ball.gone&&!e.lost){e.lost=true;if(mind.focus>.25||s==='chase')go('lost',{x:clamp(ball.exit.x,-60,W+60),z:clamp(ball.exit.y,0,H)/K})}
    else if(!ball.gone){if(e.lost){e.lost=false;mind.focus=.85;mind.bored=0}const w=WANT.chase(mind);if(s!=='chase'&&e.t>.5&&w>(HOLD[s]??.4)+.06-(s==='nap'?min(.3,e.t*.022):0)){const sleepy=s==='nap';go('perk',{hop:sleepy?2:1})}}
    if(yarn.held&&s!=='tease'&&s!=='wiggle'&&e.t>.4&&hypot(yarn.vx,yarn.vz)>60*S&&dist(e,yarn)<460*S&&mind.play>.12)go('tease');
    if(plane.on&&!e.sawPlane&&['chase','sit','groom','stretch','watchDuck'].includes(e.state)&&mind.focus<.4&&e.y<4&&plane.x>40&&plane.x<W-40&&mind.curious>.3){e.sawPlane=true;go('shadow')}
    if(ptr.shake>1&&!ball.gone&&!ball.caught&&dist(ball,e)<200*S&&e.y<4){ptr.shake=0;go('daze')}}
  if(!plane.on)e.sawPlane=false;if(e.t===0)e.t=.0001;A[e.state](e.t);if(e.in&&!e.hop&&!e.air&&!['box','perk','lost','daze','pet'].includes(e.state)&&dist(e,box)<30*S)hopOut(...(e.wx||e.wz?[box.x+e.wx,box.z+e.wz]:[box.x+30,box.z+90]));if(e.in&&!e.air&&!e.hop&&dist(e,box)>40*S)e.in=false;
  if(e.up&&!e.hop&&!e.air&&(e.up===stump?!['stump','sit','perk','lost','daze','pet','groom','nibbled','watchDuck','stretch'].includes(e.state):!['skate','pet'].includes(e.state)))hopDown(...(e.wx||e.wz?[e.x+e.wx,e.z+e.wz]:[e.x+20,e.z+80]));
  if(e.fed){e.fed=0;if(s===e.state&&!['toBowl','sniff'].includes(s)){nope[s==='wiggle'||s==='kick'?'chase':s]=now+rand(9,15);if(s==='chase')mind.over=now+7;next()}}if(e.hop)hopStep(dt);
}

