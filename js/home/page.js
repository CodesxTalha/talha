// The page below the lawn: work videos and the "Copy email" button.
// work videos play only while on screen, and not at all for people who asked for less motion
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){const io=new IntersectionObserver(l=>l.forEach(e=>e.isIntersecting?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.35});document.querySelectorAll('.job video').forEach(v=>io.observe(v))}
{
const cp=document.getElementById('copy');cp.onclick=e=>{if(!navigator.clipboard)return;e.preventDefault();cp.style.minWidth=cp.offsetWidth+'px';cp.style.justifyContent='center';navigator.clipboard.writeText(cp.getAttribute('href').slice(7)).then(()=>{cp.textContent='Copied';setTimeout(()=>cp.textContent='Copy email',1500)},()=>{location.href=cp.href})}
}
