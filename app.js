/* app.js: shared helpers, sidebar + navbar (with dropdowns), ambulance popup, login guard */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const pad=n=>String(n).padStart(2,'0');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ini=n=>String(n||'').replace(/\b(Prof|Dr)\.?\s*/gi,'').split(/[ ,]+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const to24=t=>{const m=/(\d+):(\d+)\s*(AM|PM)/i.exec(t);let h=+m[1]%12;if(m[3].toUpperCase()==='PM')h+=12;return pad(h)+':'+m[2]};
const at=a=>new Date(a.date+'T'+to24(a.time)+':00');
const fmtDay=d=>d===DB.iso(new Date())?'Today':d===DB.plus(1)?'Tomorrow':new Date(d+'T00:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
function toast(m){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.append(t)}t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2800)}
function modal(h){const m=document.createElement('div');m.className='modal';m.innerHTML='<div class="dlg" role="dialog" aria-modal="true">'+h+'</div>';m.onclick=e=>{if(e.target===m||e.target.closest('[data-close]'))m.remove()};document.body.append(m);return m}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$$('.modal').forEach(m=>m.remove());closeMenus()}});
function ambulance(){const m=modal('<header><div><h2>Emergency Ambulance Dispatch (115)</h2><p>Immediate Cardiopulmonary Rapid Response</p></div><button class="x" data-close aria-label="Close">\u2715</button></header><div class="alert"><b>\u26A0 Confirm Emergency Dispatch</b><p>Dispatching Ambulance 115 immediately shares your live Home Care Monitor vitals (BP 118/76, HR 72 bpm), Blood Group A+, and address with emergency responders.</p></div><footer><button class="btn ghost" data-close>Cancel</button><button class="btn red" id="go">Confirm Call Ambulance 115</button></footer>');$('#go',m).onclick=()=>{m.remove();toast('Ambulance 115 request recorded (demo). In a real emergency, also dial 115.')}}
function validate(form){let first=null;$$('.f',form).forEach(f=>{const i=$$('input,select,textarea',f),n=i[0];if(!n)return;let bad='';if(n.type==='radio'){if(n.required&&!i.some(x=>x.checked))bad='Please choose an option'}else if(n.type==='checkbox'){if(n.required&&!n.checked)bad='This is required'}else{const v=n.value.trim();if(n.required&&!v)bad='This field is required';else if(v&&n.type==='email'&&!/^\S+@\S+\.\S+$/.test(v))bad='Enter a valid email address';else if(v&&n.minLength>0&&v.length<n.minLength)bad='Use at least '+n.minLength+' characters';else if(v&&n.dataset.pattern&&!new RegExp(n.dataset.pattern).test(v))bad=n.dataset.msg||'Invalid value'}
f.classList.toggle('invalid',!!bad);let m=$('.msg',f);if(bad){if(!m){m=document.createElement('small');m.className='msg';f.append(m)}m.textContent=bad;first=first||n}else if(m)m.remove()});if(first)first.focus();return!first}

/* Login guard: har page (login/signup/forgot ke ilawa) par user hona chahiye */
const PUBLIC=document.body.hasAttribute('data-public');
const ME=PUBLIC?Promise.resolve(null):DB.auth.user().then(u=>u||(location.replace('login.html'),new Promise(()=>{})));
const PROF=PUBLIC?null:ME.then(()=>DB.profile.get());

/* Sidebar + navbar */
const CAL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>',PUL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>';
const NAV=[['home','Patient Portal','index.html'],['book','Booking Appointment','find-doctors.html'],['status','Booking Appointment Status','appointment-status.html'],['settings','System Setting','settings.html'],['rx','Active Prescription','prescription.html'],['review','Patient progress review','progress-review.html']];
const closeMenus=()=>$$('.ddb').forEach(b=>{b.setAttribute('aria-expanded','false');b.nextElementSibling.hidden=true});
if(document.body.hasAttribute('data-shell')){const main=$('main'),act=document.body.dataset.nav,a=document.createElement('div');a.className='app';
const menu=(items,qk)=>items.map(x=>'<a role="menuitem" href="find-doctors.html?'+qk+'='+encodeURIComponent(x)+'">'+esc(x)+'</a>').join('');
a.innerHTML='<aside class="sidebar"><a href="index.html" class="logo" aria-label="Home"><img src="logo.png" alt="Care Connect"></a><button class="amb" data-ambulance>'+CAL+'Emergency Ambulance</button><div class="nav-label">Care &amp; Clinical</div><nav class="nav">'+NAV.map(n=>'<a href="'+n[2]+'" class="'+(n[0]===act?'active':'')+'">'+(n[0]===act?PUL:CAL)+n[1]+'</a>').join('')+'</nav><button class="lo" data-logout>\u21AA Log out</button></aside><div class="mainwrap"><div class="topbar"><label class="search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input type="search" id="q" placeholder="Search doctors" aria-label="Search doctors" autocomplete="off"></label><div class="seg"><div class="dd"><button class="ddb" aria-haspopup="true" aria-expanded="false"><span class="cl">Doctor</span><span class="op">Find Doctors</span><i>&#9662;</i></button><div class="menu" role="menu" hidden>'+menu(DB.specs,'spec')+'</div></div><div class="dd"><button class="ddb" aria-haspopup="true" aria-expanded="false"><span class="cl">Hospitals and Labs</span><span class="op">Hospitals and Labs</span><i>&#9662;</i></button><div class="menu" role="menu" hidden>'+menu(DB.kinds,'kind')+'</div></div></div><button class="ask" data-go="ai.html">&#10022; Ask AI</button><button class="bell" aria-label="Notifications" data-toast="No new notifications"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21h4"/></svg></button><button class="avatar" id="av" style="width:40px;height:40px" data-go="settings.html" aria-label="Account settings"></button></div></div>';
document.body.prepend(a);$('.mainwrap',a).append(main);
$('#q').addEventListener('input',e=>window.CC_SEARCH&&window.CC_SEARCH(e.target.value));
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'&&!window.CC_SEARCH)location.href='find-doctors.html?q='+encodeURIComponent(e.target.value.trim())});
PROF.then(p=>{const v=$('#av');if(p.avatar_url&&/^data:image\//.test(p.avatar_url))v.style.backgroundImage='url('+p.avatar_url+')';else v.textContent=ini(p.full_name||'U')})}

document.addEventListener('click',e=>{const t=e.target;let el;
 const dd=t.closest('.ddb');if(dd){const open=dd.getAttribute('aria-expanded')==='true';closeMenus();if(!open){dd.setAttribute('aria-expanded','true');dd.nextElementSibling.hidden=false}return}
 if(!t.closest('.menu'))closeMenus();
 if(el=t.closest('[data-go]'))return void(location.href=el.dataset.go);
 if(t.closest('[data-ambulance]'))return ambulance();
 if(t.closest('[data-logout]'))return void DB.auth.signOut().then(()=>location.href='login.html');
 if(el=t.closest('[data-eye]')){const i=el.parentElement.querySelector('input');i.type=i.type==='password'?'text':'password'}
 if(el=t.closest('[data-toast]'))toast(el.dataset.toast)});

/* Koi bhi chhupa hua error screen par dikhao (diagnosis ke liye) */
window.addEventListener('unhandledrejection',e=>{const r=e.reason;toast('Error: '+((r&&(r.message||r.details))||r))});
