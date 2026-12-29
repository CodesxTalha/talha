/* the home page's grass, for the case study pages: its texture and the fringe where it meets the paper */
(()=>{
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
})();
