/* three steps: what you need, when, who you are */
(()=>{
const $=s=>document.querySelector(s),form=$('#form'),API=window.BOOKING_API;
const el=(tag,props,...kids)=>{const n=Object.assign(document.createElement(tag),props);n.append(...kids);return n};
const tz=Intl.DateTimeFormat().resolvedOptions().timeZone;
const fmt=(ms,o)=>new Date(ms).toLocaleString('en-GB',o);
const long=ms=>fmt(ms,{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit',hour12:true});
let step=0,slots=null,length=30,busy=false;

const ranges=tz==='Asia/Karachi'?['Under PKR 50,000','PKR 50,000 to 150,000','PKR 150,000 to 300,000','PKR 300,000 and above','Not sure yet']
  :['Under $500','$500 to $1,000','$1,000 to $2,500','$2,500 and above','Not sure yet'];
$('#budget').append(...ranges.map(r=>el('label',{},el('input',{type:'radio',name:'budget',value:r}),el('span',{textContent:r}))));
$('#zone').textContent=`Shown in your time zone (${tz.replace(/_/g,' ')}).`;

const picked=()=>Number(form.querySelector('[name=time]:checked')?.value||0);
const services=()=>[...form.querySelectorAll('[name=service]:checked')].map(i=>i.value);
function fail(message,contact){const e=$('#error');e.hidden=!message;e.textContent=message||'';if(contact)e.append(' ',el('a',{href:'./#contact',textContent:'Get in touch'}))}

function show(n){
  step=n;fail('');
  for(const s of form.querySelectorAll('[data-step]'))s.hidden=+s.dataset.step!==n;
  [...form.querySelectorAll('.steps li')].forEach((li,i)=>li.classList.toggle('on',i<=n));
  $('#prev').hidden=n===0||n===3;$('#nav').hidden=n===3;$('#next').textContent=n===2?'Book the call':'Continue';
  if(n===2)$('#summary').textContent=long(picked())+' · '+services().join(', ');
  if(n)form.querySelector(`[data-step="${n}"] h2`).focus({preventScroll:true});
  if(form.getBoundingClientRect().top<0)form.scrollIntoView();
}

async function load(){
  $('#loading').hidden=false;$('#days').hidden=$('#times').hidden=true;
  try{
    if(!API)throw new Error('no api');
    const d=await(await fetch(API+'?a=slots')).json();
    slots=d.slots;length=d.slot;$('#len').textContent=length;
  }catch{slots=null;$('#loading').hidden=true;if(step===1)fail('The calendar is not loading.',true);return}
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
    res=await(await fetch(API,{method:'POST',body:JSON.stringify({type:'book',name,email:from,start,phone:f.phone.value,company:f.company.value,website:f.website.value,
      services:services(),budget:form.querySelector('[name=budget]:checked')?.value||'',note:f.note.value,tz,source:v.source,visitor:v.id})})).json();
  }catch{res={}}
  busy=false;$('#next').disabled=false;$('#next').textContent='Book the call';
  if(res.ok){
    const stamp=ms=>new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g,'');
    $('#when').textContent=long(start);
    $('#cal').href='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Call with Talha')+'&dates='+stamp(start)+'/'+stamp(start+length*60000);
    return show(3);
  }
  if(res.error==='taken'){show(1);await load();return fail('That time was just taken. Please pick another.')}
  fail(res.error==='busy'?'Too many tries for now.':'That did not go through. Please try again.',true);
}

form.addEventListener('change',e=>{if(e.target.name==='day')times();fail('')});
form.addEventListener('input',e=>e.target.removeAttribute('aria-invalid'));
form.addEventListener('submit',e=>{
  e.preventDefault();if(busy)return;
  if(step===0){if(!services().length)return fail('Pick at least one thing you need.');show(1);if(!slots)load()}
  else if(step===1){if(!picked())return slots?fail('Pick a day and a time.'):fail('The calendar is not loading.',true);show(2)}
  else send();
});
$('#prev').addEventListener('click',()=>show(step-1));
show(0);load();
})();
