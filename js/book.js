/* four steps: what you need, budget, when, who you are */
(()=>{
const $=s=>document.querySelector(s),form=$('#form'),API=window.BOOKING_API;
const el=(tag,props,...kids)=>{const n=Object.assign(document.createElement(tag),props);n.append(...kids);return n};
const tz=Intl.DateTimeFormat().resolvedOptions().timeZone;
const fmt=(ms,o)=>new Date(ms).toLocaleString('en-GB',o);
const long=ms=>fmt(ms,{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit',hour12:true});
let step=0,reached=0,moved=false,slots=null,length=30,busy=false;

// the foot of the page is lawn: reuse the grass texture lawn.js painted on the body
document.documentElement.style.setProperty('--foot',document.body.style.backgroundImage);document.body.style.backgroundImage='';

const ranges=tz==='Asia/Karachi'?['Under PKR 50,000','PKR 50,000 to 150,000','PKR 150,000 to 300,000','PKR 300,000 and above','Not sure yet']
  :['Under $500','$500 to $1,000','$1,000 to $2,500','$2,500 and above','Not sure yet'];
$('#budget').append(...ranges.map(r=>el('label',{},el('input',{type:'radio',name:'budget',value:r}),el('span',{textContent:r}))));
$('#zone').textContent=`Times are in ${tz.replace(/_/g,' ')}.`;
const rail=[...document.querySelectorAll('#rail button')];

const picked=()=>Number(form.querySelector('[name=time]:checked')?.value||0);
const services=()=>[...form.querySelectorAll('[name=service]:checked')].map(i=>i.value);
function fail(message,contact){const e=$('#error');e.hidden=!message;e.textContent=message||'';if(contact)e.append(' ',el('a',{href:'./#contact',textContent:'Get in touch'}))}

function show(n){
  step=n;reached=Math.max(reached,n);fail('');
  for(const x of form.querySelectorAll('[data-step]'))x.hidden=+x.dataset.step!==n;
  rail.forEach((b,i)=>{b.toggleAttribute('aria-current',i===n);b.classList.toggle('done',i<n);b.disabled=n===4||i>reached});
  $('#count').textContent=`Step ${n+1} of 4`;$('#count').hidden=$('#nav').hidden=n===4;
  $('#prev').hidden=n===0;$('#next').textContent=n===3?'Book the call':'Continue';
  if(n===3)$('#summary').textContent=long(picked())+' · '+services().join(', ');
  if(moved)form.querySelector(`[data-step="${n}"] h1`).focus({preventScroll:true});
  moved=true;scrollTo(0,0);
}

async function load(){
  $('#loading').hidden=false;$('#days').hidden=$('#times').hidden=true;
  try{
    if(!API)throw new Error('no api');
    const d=await(await fetch(API+'?a=slots')).json();
    slots=d.slots;length=d.slot;$('#len').textContent=length;
  }catch{slots=null;$('#loading').hidden=true;if(step===2)fail('The calendar is not loading.',true);return}
  $('#loading').hidden=slots.length>0;
  if(!slots.length){$('#loading').textContent='No open times right now. Get in touch and we will find one.';return}
  const days=[...new Set(slots.map(t=>new Date(t).toDateString()))],box=$('#strip');
  box.replaceChildren(...days.map((d,i)=>el('label',{},el('input',{type:'radio',name:'day',value:d,checked:i===0}),
    el('span',{},fmt(d,{weekday:'short'}),el('b',{textContent:new Date(d).getDate()}),fmt(d,{month:'short'})))));
  $('#days').hidden=false;times();
}
function times(){
  const day=form.querySelector('[name=day]:checked').value,box=$('#times');
  box.querySelectorAll('label').forEach(l=>l.remove());
  box.append(...slots.filter(t=>new Date(t).toDateString()===day).map(t=>el('label',{},el('input',{type:'radio',name:'time',value:t}),
    el('span',{textContent:fmt(t,{hour:'numeric',minute:'2-digit',hour12:true})}))));
  box.hidden=false;
}

async function send(){
  const f=form.elements,name=f.name.value.trim(),from=f.email.value.trim();
  const okName=!!name,okMail=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(from);
  f.name.toggleAttribute('aria-invalid',!okName);f.email.toggleAttribute('aria-invalid',!okMail);
  if(!okName||!okMail){(okName?f.email:f.name).focus();return fail(okName?'Please check your email address.':'Please enter your name.')}
  const start=picked(),v=window.visitor||{};
  busy=true;$('#next').disabled=true;$('#next').textContent='Booking…';fail('');
  let res;
  try{
    res=await(await fetch(API,{method:'POST',body:JSON.stringify({type:'book',name,email:from,start,website:f.website.value,
      services:services(),budget:form.querySelector('[name=budget]:checked')?.value||'',note:f.note.value,tz,source:v.source,visitor:v.id})})).json();
  }catch{res={}}
  busy=false;$('#next').disabled=false;$('#next').textContent='Book the call';
  if(res.ok){
    const stamp=ms=>new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g,'');
    $('#when').textContent=long(start);
    $('#cal').href='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Call with Talha')+'&dates='+stamp(start)+'/'+stamp(start+length*60000);
    return show(4);
  }
  if(res.error==='taken'){show(2);await load();return fail('That time was just taken. Please pick another.')}
  fail(res.error==='busy'?'Too many tries for now.':'That did not go through. Please try again.',true);
}

form.addEventListener('change',e=>{if(e.target.name==='day')times();fail('')});
form.addEventListener('input',e=>e.target.removeAttribute('aria-invalid'));
form.addEventListener('submit',e=>{
  e.preventDefault();if(busy)return;
  if(step===0){if(!services().length)return fail('Pick at least one thing you need.');show(1)}
  else if(step===1){show(2);if(!slots)load()}
  else if(step===2){if(!picked())return slots?fail('Pick a day and a time.'):fail('The calendar is not loading.',true);show(3)}
  else send();
});
rail.forEach((b,i)=>b.addEventListener('click',()=>show(i)));
$('#prev').addEventListener('click',()=>show(step-1));
show(0);load();
})();
