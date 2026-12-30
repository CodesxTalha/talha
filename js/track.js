/* where the booking script lives, and one anonymous count per page view (no cookies, no IP, no names) */
(()=>{
window.BOOKING_API='https://script.google.com/macros/s/AKfycbyQrv_TEvJHJY6AjIYmWtdm1pxTBBNv9jTJl702cmG730kERwYMkzOv-SIqD4iZIkQW/exec';
const q=new URLSearchParams(location.search);
let id='',isNew=false,source='';
try{
  if(q.has('notrack'))localStorage.notrack='1';                 // open the site once with ?notrack to leave your own visits out
  id=localStorage.visitor;if(!id){id=localStorage.visitor='v'+Math.random().toString(36).slice(2,12);isNew=true}
  source=sessionStorage.source;
}catch{}
let ref='';try{const h=new URL(document.referrer).hostname.replace(/^www\./,'');if(h!==location.hostname)ref=h}catch{}
source=q.get('utm_source')||q.get('ref')||source||ref||'Direct';
try{sessionStorage.source=source}catch{}
const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';
const places={'Asia/Karachi':'Pakistan','Asia/Kolkata':'India','Asia/Calcutta':'India','Asia/Dhaka':'Bangladesh','Asia/Dubai':'UAE','Asia/Riyadh':'Saudi Arabia','Asia/Qatar':'Qatar','Europe/London':'United Kingdom','Europe/Dublin':'Ireland','Europe/Berlin':'Germany','Europe/Paris':'France','Europe/Amsterdam':'Netherlands','Europe/Madrid':'Spain','Europe/Rome':'Italy','Europe/Stockholm':'Sweden','Europe/Istanbul':'Turkey','Europe/Moscow':'Russia','Asia/Singapore':'Singapore','Asia/Shanghai':'China','Asia/Tokyo':'Japan','Asia/Jakarta':'Indonesia','Asia/Manila':'Philippines','Africa/Lagos':'Nigeria','Africa/Cairo':'Egypt','Africa/Johannesburg':'South Africa','America/Toronto':'Canada','America/Vancouver':'Canada','America/New_York':'United States','America/Chicago':'United States','America/Denver':'United States','America/Los_Angeles':'United States','America/Phoenix':'United States','America/Sao_Paulo':'Brazil','America/Mexico_City':'Mexico','Australia/Sydney':'Australia','Australia/Melbourne':'Australia','Pacific/Auckland':'New Zealand'};
window.visitor={id,source,tz};
let skip=false;try{skip=localStorage.notrack==='1'}catch{}
if(!window.BOOKING_API||skip||location.hostname!=='talha.hs.vc'||navigator.webdriver)return;
const ua=navigator.userAgent;
fetch(window.BOOKING_API,{method:'POST',keepalive:true,mode:'no-cors',body:JSON.stringify({type:'visit',visitor:id,isNew,source,referrer:ref,tz,
  country:places[tz]||tz,page:location.pathname,device:/iPad|Tablet/.test(ua)?'Tablet':/Mobi|Android/.test(ua)?'Phone':'Computer',
  browser:/Edg\//.test(ua)?'Edge':/OPR\//.test(ua)?'Opera':/Firefox\//.test(ua)?'Firefox':/Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'Other'})}).catch(()=>{});
})();
