/* db.js: Supabase (asli backend) agar config.js mein keys hon, warna demo mode (browser storage). */
(function(){
const C=window.CC_CONFIG||{},live=!!(C.SUPABASE_URL&&C.SUPABASE_ANON_KEY&&window.supabase),sb=live?window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY):null;
const L={g(k,d){try{const v=JSON.parse(localStorage.getItem('cc_'+k));return v==null?d:v}catch(e){return d}},s(k,v){localStorage.setItem('cc_'+k,JSON.stringify(v))},r(k){localStorage.removeItem('cc_'+k)}};
const pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),plus=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)},uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const hash=async s=>{try{return[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('cc'+s)))].map(b=>b.toString(16).padStart(2,'0')).join('')}catch(e){return btoa(unescape(encodeURIComponent(s)))}};
const digits=s=>String(s).replace(/\D/g,''),isMail=s=>s.includes('@'),err=m=>({error:{message:m}});
const key=n=>{const s=L.g('session',null);return(s?s.id:'x')+'_'+n};

/* ---------- Doctors & facilities (SAMPLE data: apni asli list yahan ya Supabase 'doctors' table mein daalein) ---------- */
const D=(id,name,spec,role,creds,yrs,rev,f)=>({id,name,spec,role,creds,yrs,rating:4.9,reviews:rev,price:95,female:!!f,photo:''});
const DOCS=[
 D('afaque','Dr. Syed Muhammad Afaque','Cardiologist','Cardiac Surgeon','MBBS, FRCS (Cardio-thoracic), CCST (U.K) 15+ Years Of Experience',15,184),
 D('sarah-lin','Dr. Sarah Lin, MD, FACC','Cardiologist','Senior Cardiologist \u2022 Department of Cardiovascular Medicine','MBBS, MRCP(UK), MRCP(London), MRCPE, FCPS (Cardiology), 8 Years of Experience',8,35,1),
 D('baqai','Dr. Muhammad Asad Baqai','Cardiologist','Cardiologist \u2022 PMDC Verified','MBBS, FCPS Cardiovascular Diseases, 10 Yrs Experience',10,184),
 D('farman','Prof. Dr. M. Tariq Farman','Cardiologist','Cardiologist \u2022 Department of Cardiovascular Medicine','MBBS | FCPS (Cardiology) | FESC | FSCAI | 15 yrs Experience',15,184)];
[['Dermatologist',['Dr. Marcus Thorne','Dr. Hina Qureshi*']],['Gynecologist',['Dr. Ayesha Malik*','Dr. Rabia Siddiqui*']],['Psychiatrist',['Dr. Omar Farooq','Dr. Nadia Hashmi*']],['Psychologist',['Dr. Sana Iqbal*','Dr. Bilal Ahmed']],['Urologist',['Dr. Kamran Yousuf','Dr. Imran Shah']],['General Physician',['Dr. Michael Vance','Dr. Zainab Raza*']],['Gastroenterologist',['Dr. Faisal Mehmood','Dr. Maria Anwar*']],['Pediatrician',['Dr. Hira Naveed*','Dr. Usman Ghani']],['General Practitioner',['Dr. Salman Rauf','Dr. Fatima Noor*']]]
.forEach(([s,ns])=>ns.forEach((n,i)=>{const f=n.endsWith('*');n=n.replace('*','');DOCS.push(D(n.toLowerCase().replace(/[^a-z]+/g,'-'),n+', MD',s,'Consultant '+s,'MBBS, FCPS ('+s+'), '+(8+i*4)+' Years of Experience',8+i*4,40+i*60,f))}));
const FAC={'Hospitals':['City General Hospital','St. Jude Medical Center','Lakeside Heart Institute'],'Diagnostic Labs':['Precision Diagnostics Lab','HealthFirst Labs','ClearView Diagnostics'],'Radiology & Imaging':['Metro Imaging Center','Apex Radiology','OpenScan MRI & CT'],'Pathology & Blood Tests':['Central Pathology Lab','QuickDraw Blood Tests','BioCheck Pathology'],'Emergency & Trauma Centers':['Riverside Trauma Center','Level-1 Emergency Care','Northgate Emergency Hospital'],'Pharmacies':['CareConnect Pharmacy','24/7 Wellness Pharmacy','Green Cross Pharmacy']};

/* ---------- Auth ---------- */
const findU=id=>L.g('users',[]).find(x=>isMail(id)?x.email.toLowerCase()===id.toLowerCase():x.phone===digits(id));
const A={
 async signUp(f){const meta={full_name:f.full_name,phone:f.phone,dob:f.dob,gender:f.gender,camera_ready:f.camera};
  if(sb){const r=await sb.auth.signUp({email:f.email,password:f.password,options:{data:meta}});return r.error?{error:r.error}:{confirm:!r.data.session}}
  const us=L.g('users',[]);if(us.some(u=>u.email.toLowerCase()===f.email.toLowerCase()))return err('An account with this email already exists');
  us.push({id:uid(),email:f.email,phone:digits(f.phone),hash:await hash(f.password),meta});L.s('users',us);return{confirm:true}},
 async signIn(id,pw){
  if(sb){if(!isMail(id))return err('Please log in with your email address.');const r=await sb.auth.signInWithPassword({email:id,password:pw});return r.error?{error:r.error}:{}}
  const h=await hash(pw),u=findU(id);if(!u||u.hash!==h)return err('Incorrect email/mobile or password');L.s('session',{id:u.id,email:u.email});return{}},
 async sendOtp(id){
  if(sb){if(!isMail(id))return err('OTP by SMS needs an SMS provider. Please use your email address.');const r=await sb.auth.signInWithOtp({email:id,options:{shouldCreateUser:false}});return r.error?{error:r.error}:{}}
  return findU(id)?{}:err('No account found for this email/mobile')},
 async verifyOtp(id,code){ /* demo mode: koi bhi 6 digits chalte hain */
  if(sb){const r=await sb.auth.verifyOtp({email:id,token:code,type:'email'});return r.error?{error:r.error}:{}}
  const u=findU(id);if(!u)return err('No account found');L.s('session',{id:u.id,email:u.email});return{}},
 async user(){
  if(sb){const r=await sb.auth.getSession(),u=r.data.session&&r.data.session.user;return u?{id:u.id,email:u.email,meta:u.user_metadata||{}}:null}
  const s=L.g('session',null);if(!s)return null;const u=L.g('users',[]).find(x=>x.id===s.id);return u?{id:u.id,email:u.email,meta:u.meta}:null},
 async signOut(){if(sb)await sb.auth.signOut();L.r('session')},
 async setPassword(pw){if(sb){const r=await sb.auth.updateUser({password:pw});return r.error?{error:r.error}:{}}
  const s=L.g('session',null),us=L.g('users',[]),u=us.find(x=>x.id===(s&&s.id));if(!u)return err('Not logged in');u.hash=await hash(pw);L.s('users',us);return{}}};

/* ---------- Profile ---------- */
const P={async get(){const u=await A.user();if(!u)return{};const m=u.meta||{};let p;
  if(sb){const r=await sb.from('profiles').select('*').eq('id',u.id).maybeSingle();p=r.data||{}}else p=L.g(key('profile'),{});
  Object.keys(p).forEach(k=>p[k]==null&&delete p[k]);return Object.assign({full_name:m.full_name,phone:m.phone,dob:m.dob,gender:m.gender,blood_type:'A+',organ_donor:'No',share_data:true},p,{email:u.email})},
 async save(p){const u=await A.user();p=Object.assign({},p);delete p.email;
  if(sb){const r=await sb.from('profiles').upsert(Object.assign({id:u.id},p));if(r.error)throw r.error}else L.s(key('profile'),Object.assign(L.g(key('profile'),{}),p))}};

/* ---------- Generic tables ---------- */
const tbl=(n,seed)=>({
 async list(){if(sb){const r=await sb.from(n).select('*').order('created_at');if(r.error)throw r.error;return r.data||[]}let v=L.g(key(n),null);if(!v){v=seed?seed():[];L.s(key(n),v)}return v},
 async add(row){if(sb){const r=await sb.from(n).insert(row).select().single();if(r.error)throw r.error;return r.data}const v=await this.list();row=Object.assign({id:uid(),created_at:new Date().toISOString()},row);v.push(row);L.s(key(n),v);return row},
 async update(id,p){if(sb){const r=await sb.from(n).update(p).eq('id',id);if(r.error)throw r.error;return}const v=await this.list(),i=v.findIndex(x=>x.id===id);if(i>-1)Object.assign(v[i],p);L.s(key(n),v)}});
const appts=tbl('appointments',()=>[
 {id:uid(),doctor:'Dr. Sarah Lin, MD, FACC',spec:'Cardiology',date:plus(1),time:'10:00 AM',mode:'In-Person',place:'In-Clinic (Suite 304)',status:'Confirmed',reason:'6-Month Comprehensive Post-Op Review & Echocardiogram Analysis',prep:'Fasting (4 Hours Prior)'},
 {id:uid(),doctor:'Dr. Marcus Thorne, MD',spec:'Dermatology',date:plus(7),time:'2:15 PM',mode:'Telehealth',place:'Telehealth Room #A4',status:'Confirmed',reason:'Skin check follow-up',prep:''}]);
const rx=tbl('prescriptions',()=>[['Lisinopril 10mg Tablet','Take 1 tablet daily in the morning.'],['Atorvastatin 20mg Tablet','Take 1 tablet daily at bedtime.'],['Aspirin 81mg Chewable','Chew 1 tablet daily with food or a full glass of water at bedtime.']].map(m=>({id:uid(),doctor:'Dr. Sarah Lin, MD',medication:m[0],instructions:m[1],active:true})));
const reviews=tbl('progress_reviews',null);

/* ---------- AI ---------- */
const localAI=q=>{q=q.toLowerCase();
 if(/chest pain|can.?t breathe|trouble breathing|stroke|faint/.test(q))return'These can be serious. Please call Ambulance 115 now or use the Emergency Ambulance button. Do not wait for an online reply.';
 if(/report|lab|result|cholesterol|glucose|sugar/.test(q))return'Paste your lab values (name, value, unit and the reference range) and I will explain which are normal, high or low in plain language. Your doctor should confirm what they mean for you.';
 if(/medic|tablet|dose|drug|side effect|prescri/.test(q))return'Check your Active Prescription page first: your doctor\u2019s instructions always come first. In general, take medicines at the same time daily, do not stop them without asking your doctor, and ask a pharmacist about interactions before adding anything new.';
 if(/symptom|pain|headache|dizzy|fever|cough/.test(q))return'Tell me what you feel, when it started and how strong it is (0-10). I can share what it may mean and when to seek care. For severe, sudden or worsening symptoms, call 115.';
 if(/heart|blood pressure|bp|post-?op|recovery|cardio/.test(q))return'Good habits after heart procedures: log BP at the same time each day, keep the incision clean and dry, take medicines as directed, and walk gently as your team advises. Complete your Patient Progress Review before your next visit.';
 if(/appointment|doctor|prepare|fasting|visit/.test(q))return'Before your visit: follow the preparation note on your appointment (for example fasting), bring your medicine list and recent readings, and write down 2-3 questions for your doctor.';
 return'I can help you understand reports, symptoms, medications, heart health and appointment preparation. What would you like to know?'};
const ai=async msgs=>{if(sb&&C.AI_FUNCTION){try{const r=await sb.functions.invoke(C.AI_FUNCTION,{body:{messages:msgs}});if(r.data&&r.data.reply)return{text:r.data.reply,live:true}}catch(e){}}return{text:localAI(msgs[msgs.length-1].content),live:false}};

window.DB={live,L,k:key,iso,plus,uid,auth:A,profile:P,appts,rx,reviews,ai,
 specs:['Dermatologist','Gynecologist','Psychiatrist','Psychologist','Urologist','General Physician','Gastroenterologist','Pediatrician','General Practitioner'],kinds:Object.keys(FAC),
 async doctors(spec){let all=DOCS;if(sb){const r=await sb.from('doctors').select('*');if(r.data&&r.data.length)all=r.data}return spec?all.filter(d=>d.spec===spec):all},
 async doctor(id){return(await this.doctors()).find(d=>d.id===id)},
 async facilities(k){return(FAC[k]||[]).map((n,i)=>({id:n,name:n,kind:k,line:['Open 24/7','Open 8 AM - 10 PM','Open 24/7'][i%3]+' \u2022 '+(1.2+i*1.7).toFixed(1)+' km away',rating:4.6+i/10,reviews:90+i*37}))}};
})();
