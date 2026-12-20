/* SkillShow – India ka Talent, India ke liye */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CATS=[['tech','Technology','तकनीक'],['science','Science','विज्ञान'],['agri','Agriculture','कृषि'],['innov','Innovation','नवाचार'],['art','Art','कला'],['music','Music','संगीत'],['sports','Sports','खेल']];
const AV=['🧑‍💻','👩‍🔬','🧑‍🌾','🎨','🎵','⚽','🛠️','🎓'];
const MAXMB=50;
const S={lang:'en',screen:'welcome',cat:'all',q:'',user:null,me:null,priv:null,videos:[],cnt:{},mine:new Set(),ccount:{},draft:null,au:{email:'',password:''},authMode:'login',busy:false,dirty:false,sheet:null};
const t=(en,hi)=>S.lang==='hi'?hi:en;
const bi=(a,b)=>a+' / '+b;
const catName=id=>{const c=CATS.find(x=>x[0]===id);return c?(S.lang==='hi'?c[2]:c[1]):''};
let toastT;
function toast(m){const el=$('#toast');el.textContent=m;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),3200)}
try{S.lang=localStorage.getItem('ss_lang')||'en'}catch(e){}

const cfg=window.SS_CONFIG||{};
const configured=!!(cfg.url&&cfg.key&&window.supabase);
const sb=configured?window.supabase.createClient(cfg.url,cfg.key):null;
const pubUrl=p=>sb.storage.from('videos').getPublicUrl(p).data.publicUrl;

const BULB='<svg viewBox="0 0 24 34"><circle cx="12" cy="12" r="9.5" fill="#ffc933"/><path d="M8 22h8v6a4 4 0 0 1-8 0z" fill="#6b7a99"/><path d="M8.5 31h7" stroke="#4a5875" stroke-width="2.5" stroke-linecap="round"/></svg>';
const logo=sm=>`<div class="logo${sm?' sm':''}"><div class="l1">SK${BULB}LL</div><div class="l2">SHOW</div></div>`;
const langSwitch=()=>`<div class="lang"><span>Language:</span><button data-a="lang" data-v="hi" class="${S.lang==='hi'?'on':''}">हिन्दी</button><button data-a="lang" data-v="en" class="${S.lang==='en'?'on':''}">English</button></div>`;
const FOOT=`<p class="foot">© 2026 SkillShow · India ka Talent, India ke liye</p>`;

/* ---------- data ---------- */
function actInner(a,id){const c=S.cnt[id]||{like:0,rec:0};
  if(a==='like'){const on=S.mine.has('like:'+id);return[on,`<i>${on?'❤️':'🤍'}</i> ${c.like}`]}
  if(a==='rec'){const on=S.mine.has('rec:'+id);return[on,`<i>⭐</i> ${t('Recommend','सिफ़ारिश')} ${c.rec}`]}
  return[false,`<i>💬</i> ${S.ccount[id]||0}`]}
const actBtn=(a,id)=>{const[on,h]=actInner(a,id);return`<button class="act ${on?'on':''}" data-a="${a}" data-id="${esc(id)}">${h}</button>`};
async function loadAll(){
  const [v,r,c]=await Promise.all([
    sb.from('videos').select('id,owner,title,cat,path,created_at,profiles(name,skill,avatar)').order('created_at',{ascending:false}).limit(200),
    sb.from('reactions').select('video_id,user_id,kind').limit(5000),
    sb.from('comments').select('video_id').limit(5000)]);
  if(v.error){toast(t('Could not load videos. Check your internet.','वीडियो लोड नहीं हुए। इंटरनेट जाँचें।'));return}
  S.videos=v.data||[];S.cnt={};S.mine=new Set();S.ccount={};
  (r.data||[]).forEach(x=>{(S.cnt[x.video_id]=S.cnt[x.video_id]||{like:0,rec:0})[x.kind]++;if(S.user&&x.user_id===S.user.id)S.mine.add(x.kind+':'+x.video_id)});
  (c.data||[]).forEach(x=>S.ccount[x.video_id]=(S.ccount[x.video_id]||0)+1);
  refresh()}
async function loadMe(){if(!S.user){S.me=null;S.priv=null;return}
  const [p,q]=await Promise.all([sb.from('profiles').select('*').eq('id',S.user.id).maybeSingle(),sb.from('private_info').select('*').eq('id',S.user.id).maybeSingle()]);
  S.me=p.data||null;S.priv=q.data||null}

/* ---------- views ---------- */
function V_setup(){return`<section class="welcome">${logo()}<h2>⚙️ Website setup baaki hai</h2><p>config.js me Supabase URL aur key daalna baaki hai. README.txt ke Step 4 follow karein.</p></section>`}
function V_welcome(){return`<section class="welcome">
<div class="stripe"></div>${logo()}
<p class="tag">India ka Talent – India ke liye</p>
<div class="floaty">🤖 🌾 🎨 🔬 🎵 ⚽</div>
<ul class="pts"><li>📝 ${t('Register & get your SkillShow ID','रजिस्टर करें और अपनी SkillShow ID पाएँ')}</li><li>🎬 ${t('Upload videos of your skill','अपने हुनर के वीडियो अपलोड करें')}</li><li>⭐ ${t('Let India watch, like & recommend','पूरा India देखे, लाइक और सिफ़ारिश करे')}</li></ul>
<button class="btn green" data-a="start">${bi('Get Started','शुरू करें')}</button>
<button class="link" data-a="guest">${t('Just watch videos (no login)','बिना लॉगिन सिर्फ़ वीडियो देखें')}</button>
${langSwitch()}${FOOT}</section>`}
function V_auth(){const reg=S.authMode==='register';return`<section class="form">
<button class="ibtn" data-a="go" data-to="welcome" aria-label="Back">←</button>
<div style="margin-top:6px">${logo(true)}</div>
<h2>${reg?bi('Create Account','नया खाता बनाएँ'):bi('Log In','लॉग इन')}</h2>
<div class="fcard">
<div class="tabs"><button class="${reg?'':'on'}" data-a="mode" data-v="login">${t('Log In','लॉग इन')}</button><button class="${reg?'on':''}" data-a="mode" data-v="register">${t('Register','रजिस्टर')}</button></div>
<label>✉️ Email<input data-g="email" type="email" value="${esc(S.au.email)}" autocomplete="email" placeholder="you@example.com"></label>
<label>🔒 ${bi('Password','पासवर्ड')}<input data-g="password" type="password" value="${esc(S.au.password)}" autocomplete="${reg?'new-password':'current-password'}" placeholder="${t('At least 6 characters','कम से कम 6 अक्षर')}"></label>
<button class="btn" id="authbtn" data-a="auth">${reg?bi('Create Account','खाता बनाएँ'):bi('Log In','लॉग इन')}</button>
${reg?'':`<button class="link" data-a="forgot">${t('Forgot Password?','पासवर्ड भूल गए?')}</button>`}
${langSwitch()}</div>${FOOT}</section>`}
function draftInit(){if(S.draft)return;const m=S.me||{},p=S.priv||{};S.draft={name:m.name||'',mobile:p.mobile||'',address:p.address||'',skill:m.skill||'tech',avatar:m.avatar??0}}
function V_register(){draftInit();const d=S.draft;return`<section class="form">
${S.me?`<button class="ibtn" data-a="go" data-to="profile" aria-label="Back">←</button>`:''}
<div style="margin-top:6px">${logo(true)}</div>
<h2>${bi('User Profile','उपयोगकर्ता प्रोफ़ाइल')}</h2>
<div class="fcard">
<div class="avwrap"><button class="avbtn" data-a="avatar" aria-label="Change avatar">${AV[d.avatar]}<b>✎</b></button><label style="flex:1">${bi('Full Name','पूरा नाम')}<input data-d="name" value="${esc(d.name)}" maxlength="40" placeholder="${t('Enter your full name','अपना पूरा नाम लिखें')}" autocomplete="name"></label></div>
<label>${bi('Mobile Number','मोबाइल नंबर')}<input data-d="mobile" value="${esc(d.mobile)}" inputmode="numeric" maxlength="10" placeholder="${t('10-digit number','10 अंकों का नंबर')}" autocomplete="tel"></label>
<label>${bi('Address','पता')}<input data-d="address" value="${esc(d.address)}" maxlength="120" placeholder="${t('Village / City, State','गाँव / शहर, राज्य')}"></label>
<label>${bi('Choose Skill','कौशल चुनें')}<select data-d="skill">${CATS.map(c=>`<option value="${c[0]}" ${d.skill===c[0]?'selected':''}>${c[1]} / ${c[2]}</option>`).join('')}</select></label>
<button class="btn" id="savebtn" data-a="save">${bi('Continue','जारी रखें')}</button>
${langSwitch()}
<p style="font-size:12px;color:var(--muted);text-align:center">🔒 ${t('Your mobile number and address stay private. Only your name, skill and videos are public.','आपका मोबाइल नंबर और पता निजी रहते हैं। सिर्फ़ नाम, हुनर और वीडियो सार्वजनिक हैं।')}</p>
</div></section>`}
function V_home(){return`<div class="hdr">${logo(true)}<button class="ibtn" data-a="go" data-to="explore" aria-label="Search">🔍</button></div>
${S.user&&S.me?`<button class="hello" data-a="go" data-to="upload"><span class="av">${AV[S.me.avatar??0]}</span><span style="flex:1"><b>${t('Namaste','नमस्ते')}, ${esc(S.me.name)} 👋</b><small>${t('Show your talent to India','अपना टैलेंट दिखाओ')}</small></span><span>»</span></button>`
:`<button class="hello" data-a="go" data-to="auth"><span class="av">🙂</span><span style="flex:1"><b>${t('Namaste! Join SkillShow','नमस्ते! SkillShow से जुड़ें')} 👋</b><small>${t('Log in to upload your talent','टैलेंट अपलोड करने के लिए लॉग इन करें')}</small></span><span>»</span></button>`}
<div class="chips"><button class="chip ${S.cat==='all'?'on':''}" data-a="chip" data-v="all">${t('All','सभी')}</button>${CATS.map(c=>`<button class="chip ${S.cat===c[0]?'on':''}" data-a="chip" data-v="${c[0]}">${t(c[1],c[2])}</button>`).join('')}</div>
<div id="list"></div>${FOOT}`}
function V_explore(){return`<div class="hdr">${logo(true)}<span></span></div><input class="search" id="q" value="${esc(S.q)}" placeholder="${t('Search talent, names, skills…','टैलेंट, नाम या हुनर खोजें…')}" autocomplete="off"><div id="list"></div>`}
function V_top(){return`<div class="hdr">${logo(true)}<span></span></div><h2 class="h3">⭐ ${bi('Top Picks','टॉप पिक्स')}</h2><p style="margin:-4px 16px 10px;font-size:13px;color:var(--muted)">${t('Most recommended talent on SkillShow','SkillShow पर सबसे ज़्यादा सिफ़ारिश पाने वाला टैलेंट')}</p><div id="list"></div>`}
function V_upload(){return`<div class="hdr">${logo(true)}<span></span></div><h2 class="h3">${bi('Upload Talent','टैलेंट अपलोड करें')}</h2>
<div class="fcard" style="margin:0 14px">
<label class="drop" for="file"><input type="file" id="file" accept="video/*" hidden><span style="font-size:34px">🎬</span><b id="fname">${t('Tap to choose a video','वीडियो चुनने के लिए टैप करें')}</b><small style="color:var(--muted)">${t('MP4 works best','MP4 सबसे अच्छा रहता है')}</small></label>
<label>${bi('Title','शीर्षक')}<input id="title" maxlength="80" placeholder="${t('e.g. Solar water pump I built','जैसे: मेरा बनाया सोलर वाटर पंप')}"></label>
<label>${bi('Category','श्रेणी')}<select id="ucat">${CATS.map(c=>`<option value="${c[0]}" ${(S.me?.skill===c[0])?'selected':''}>${c[1]} / ${c[2]}</option>`).join('')}</select></label>
<button class="btn" id="upbtn" data-a="upload">${bi('Upload','अपलोड करें')}</button></div>`}
const myVideos=()=>S.videos.filter(v=>v.owner===S.user?.id);
function profileBody(){const mv=myVideos();let l=0,r=0;mv.forEach(v=>{const c=S.cnt[v.id]||{like:0,rec:0};l+=c.like;r+=c.rec});const m=S.me||{},p=S.priv||{};
  return`<div class="pcard"><div class="avbig">${AV[m.avatar??0]}</div><h2>${esc(m.name)}</h2><span class="chip on">${catName(m.skill)}</span>
<p style="font-size:13px;color:var(--muted)">🆔 SkillShow ID: <b style="color:var(--navy)">${esc(m.sid)}</b></p>
<div class="stats"><div><b>${mv.length}</b>${t('Videos','वीडियो')}</div><div><b>${l}</b>${t('Likes','लाइक')}</div><div><b>${r}</b>${t('Recommends','सिफ़ारिश')}</div></div>
<div class="priv">✉️ ${esc(S.user?.email||'')}<br>📱 ${esc(p.mobile||'-')}<br>📍 ${esc(p.address||'-')}<br><small>🔒 ${t('Only you can see this','सिर्फ़ आप यह देखते हैं')}</small></div>
<div class="row" style="width:100%"><button class="btn ghost" data-a="edit">${t('Edit profile','प्रोफ़ाइल बदलें')}</button><button class="btn" data-a="go" data-to="upload">+ ${t('Upload','अपलोड')}</button></div>
<button class="link" data-a="logout">${t('Log out','लॉग आउट')}</button>${langSwitch()}</div>
<h3 class="h3">${bi('My Videos','मेरे वीडियो')}</h3>${mv.length?mv.map(v=>vcard(v,0,{del:true})).join(''):`<div class="empty">🎬<br>${t('No videos yet. Upload your first talent!','अभी कोई वीडियो नहीं। अपना पहला टैलेंट अपलोड करें!')}</div>`}${FOOT}`}
function V_profile(){return`<div class="hdr">${logo(true)}<span></span></div><div id="list"></div>`}
function vcard(v,i,o={}){const p=v.profiles||{};
  return`<article class="vc">${o.rank?`<span class="rank">#${i+1}</span>`:''}
<div class="owner"><span class="av">${AV[p.avatar??0]}</span><div><b>${esc(p.name||'SkillShow user')}</b><small>${catName(v.cat)}</small></div></div>
<video src="${esc(pubUrl(v.path))}#t=0.1" controls playsinline preload="metadata"></video>
<h3>${esc(v.title)}</h3>
<div class="acts">${actBtn('like',v.id)}${actBtn('cmt',v.id)}${actBtn('rec',v.id)}<button class="act" data-a="share" data-id="${esc(v.id)}">↗ ${t('Share','शेयर')}</button>${o.del?`<button class="act" data-a="del" data-id="${esc(v.id)}">🗑</button>`:''}</div></article>`}
function feed(arr,o={}){return arr.length?arr.map((v,i)=>vcard(v,i,o)).join(''):`<div class="empty">🎬<br>${S.videos.length?t('No videos found.','कोई वीडियो नहीं मिला।'):t('No videos yet. Be the first to upload your talent!','अभी कोई वीडियो नहीं। सबसे पहले आप अपना टैलेंट अपलोड करें!')}</div>`}
function listHTML(){const s=S.screen;
  if(s==='home')return feed(S.videos.filter(v=>S.cat==='all'||v.cat===S.cat));
  if(s==='explore'){const q=S.q.trim().toLowerCase();return feed(S.videos.filter(v=>!q||(v.title+' '+(v.profiles?.name||'')+' '+catName(v.cat)).toLowerCase().includes(q)))}
  if(s==='top'){const g=id=>S.cnt[id]||{like:0,rec:0};return feed([...S.videos].sort((x,y)=>g(y.id).rec-g(x.id).rec||g(y.id).like-g(x.id).like),{rank:true})}
  if(s==='profile')return profileBody();return''}

/* ---------- render ---------- */
const VIEWS={setup:V_setup,welcome:V_welcome,auth:V_auth,register:V_register,home:V_home,explore:V_explore,top:V_top,upload:V_upload,profile:V_profile};
const NAVS=['home','explore','upload','top','profile'];
function renderNav(){const n=$('#nav');const show=NAVS.includes(S.screen);n.hidden=!show;$('#app').classList.toggle('hasnav',show);if(!show)return;
  const it=(k,ic,l)=>`<button class="${S.screen===k?'on':''}" data-a="go" data-to="${k}"><span>${ic}</span>${l}</button>`;
  n.innerHTML=it('home','🏠',t('Home','होम'))+it('explore','🔍',t('Explore','खोजें'))+`<button class="fab" data-a="go" data-to="upload" aria-label="Upload">+</button>`+it('top','⭐',t('Top','टॉप'))+it('profile','👤',t('Profile','प्रोफ़ाइल'))}
function render(){$('#view').innerHTML=VIEWS[S.screen]();renderNav();refresh(true);window.scrollTo(0,0)}
function go(s){
  if(['upload','profile'].includes(s)){if(!S.user){S.authMode='login';toast(t('Please log in first.','पहले लॉग इन करें।'));s='auth'}else if(!S.me)s='register'}
  S.screen=s;if(s!=='register')S.draft=null;render()}
function needLogin(){if(S.user&&S.me)return true;if(S.user)go('register');else{S.authMode='login';toast(t('Please log in first.','पहले लॉग इन करें।'));go('auth')}return false}
function patchActs(){document.querySelectorAll('#list [data-a="like"],#list [data-a="rec"],#list [data-a="cmt"]').forEach(b=>{const[on,h]=actInner(b.dataset.a,b.dataset.id);b.classList.toggle('on',on);b.innerHTML=h})}
function refresh(force){const el=$('#list');if(!el)return;
  const playing=[...el.querySelectorAll('video')].some(v=>!v.paused&&!v.ended);
  if(playing&&!force){S.dirty=true;patchActs()}else{el.innerHTML=listHTML();S.dirty=false}}
addEventListener('pause',e=>{if(S.dirty&&e.target.tagName==='VIDEO')setTimeout(()=>refresh(),50)},true);

/* ---------- sheet / comments ---------- */
function openSheet(h,kind,vid){S.sheet={kind,vid};$('#sheet').innerHTML=h;$('#sheetbg').hidden=false}
function closeSheet(){S.sheet=null;$('#sheetbg').hidden=true}
$('#sheetbg').addEventListener('click',e=>{if(e.target.id==='sheetbg')closeSheet()});
async function renderComments(){const el=$('#cl');if(!el)return;const vid=S.sheet.vid;
  const {data,error}=await sb.from('comments').select('body,created_at,profiles(name)').eq('video_id',vid).order('created_at').limit(200);
  if(!S.sheet||S.sheet.vid!==vid||!$('#cl'))return;
  if(error){el.textContent=t('Could not load comments.','कमेंट लोड नहीं हुए।');return}
  S.ccount[vid]=(data||[]).length;patchActs();
  el.innerHTML=data.length?data.map(c=>`<div class="cm"><small>${esc(c.profiles?.name||'SkillShow user')}</small>${esc(c.body)}</div>`).join(''):`<div class="empty" style="padding:16px">${t('Be the first to comment!','पहले कमेंट आप करें!')}</div>`;el.scrollTop=el.scrollHeight}
function openComments(vid){openSheet(`<h3>💬 ${bi('Comments','टिप्पणियाँ')}</h3><div id="cl" style="display:grid;gap:6px;max-height:40dvh;overflow:auto">…</div><div class="row"><input id="cin" maxlength="300" placeholder="${t('Write a comment…','कमेंट लिखें…')}"><button class="btn" data-a="send">${t('Send','भेजें')}</button></div>`,'cm',vid);renderComments()}

/* ---------- actions ---------- */
function genSid(){const c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='SS-';for(let i=0;i<6;i++)s+=c[Math.floor(Math.random()*c.length)];return s}
const friendly=e=>/Invalid login/i.test(e.message)?t('Wrong email or password.','ईमेल या पासवर्ड गलत है।'):/already registered/i.test(e.message)?t('This email is already registered. Please log in.','यह ईमेल पहले से रजिस्टर है। लॉग इन करें।'):/rate limit/i.test(e.message)?t('Too many tries. Please wait a few minutes.','बहुत बार कोशिश हुई। कुछ मिनट रुकें।'):(e.message||t('Something went wrong.','कुछ गड़बड़ हुई।'));
async function doAuth(){if(S.busy)return;const {email,password}=S.au;
  if(!/^\S+@\S+\.\S+$/.test(email.trim()))return toast(t('Enter a valid email.','सही ईमेल लिखें।'));
  if(password.length<6)return toast(t('Password must be at least 6 characters.','पासवर्ड कम से कम 6 अक्षर का हो।'));
  S.busy=true;const b=$('#authbtn');b.disabled=true;
  try{
    if(S.authMode==='register'){
      const {data,error}=await sb.auth.signUp({email:email.trim(),password});if(error)throw error;
      if(!data.session){toast(t('Check your email to confirm, then log in.','ईमेल में कन्फ़र्म करें, फिर लॉग इन करें।'));S.authMode='login';render();return}
      S.user=data.user;S.me=null;S.priv=null;S.au.password='';go('register')}
    else{
      const {data,error}=await sb.auth.signInWithPassword({email:email.trim(),password});if(error)throw error;
      S.user=data.user;S.au.password='';await loadMe();await loadAll();go(S.me?'home':'register')}
  }catch(e){toast(friendly(e));b.disabled=false}finally{S.busy=false}}
async function forgot(){const email=S.au.email.trim();if(!/^\S+@\S+\.\S+$/.test(email))return toast(t('Type your email first.','पहले अपना ईमेल लिखें।'));
  const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
  toast(error?friendly(error):t('Password reset link sent to your email.','पासवर्ड रीसेट लिंक आपके ईमेल पर भेजा गया।'))}
async function saveProfile(){if(S.busy)return;const d=S.draft;
  if(d.name.trim().length<2)return toast(t('Please enter your full name.','कृपया पूरा नाम लिखें।'));
  if(!/^[6-9]\d{9}$/.test(d.mobile.trim()))return toast(t('Enter a valid 10-digit mobile number.','सही 10 अंकों का मोबाइल नंबर लिखें।'));
  S.busy=true;const b=$('#savebtn');b.disabled=true;
  try{
    const base={name:d.name.trim(),skill:d.skill,avatar:d.avatar};let pub;
    if(S.me){const {data,error}=await sb.from('profiles').update(base).eq('id',S.user.id).select().single();if(error)throw error;pub=data}
    else{for(let i=0;i<4;i++){const {data,error}=await sb.from('profiles').insert({id:S.user.id,sid:genSid(),...base}).select().single();
        if(!error){pub=data;break}if(error.code!=='23505'||i===3)throw error}}
    const {error:e2}=await sb.from('private_info').upsert({id:S.user.id,mobile:d.mobile.trim(),address:d.address.trim()});if(e2)throw e2;
    S.me=pub;S.priv={mobile:d.mobile.trim(),address:d.address.trim()};
    toast(t('Profile saved! Your ID: ','प्रोफ़ाइल सेव हुई! आपकी ID: ')+pub.sid);S.draft=null;await loadAll();go('home')
  }catch(e){toast(friendly(e));b.disabled=false}finally{S.busy=false}}
async function toggleRx(kind,id){if(!needLogin())return;const key=kind+':'+id,has=S.mine.has(key);
  const c=S.cnt[id]=S.cnt[id]||{like:0,rec:0};has?S.mine.delete(key):S.mine.add(key);c[kind]+=has?-1:1;patchActs();
  const {error}=await(has?sb.from('reactions').delete().match({video_id:id,user_id:S.user.id,kind}):sb.from('reactions').insert({video_id:id,kind}));
  if(error&&error.code!=='23505'){has?S.mine.add(key):S.mine.delete(key);c[kind]+=has?1:-1;patchActs();toast(friendly(error))}}
function showFile(){const f=$('#file').files[0];$('#fname').textContent=f?`${f.name} (${(f.size/1048576).toFixed(1)} MB)`:t('Tap to choose a video','वीडियो चुनने के लिए टैप करें')}
function upBar(html,cls){let el=document.getElementById('upbar');
  if(!html){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='upbar';
    el.style.cssText='position:fixed;left:12px;right:12px;top:10px;z-index:999;padding:11px 14px;border-radius:14px;font-weight:600;font-size:14px;line-height:1.3;color:#fff;box-shadow:0 6px 20px #0004;text-align:center';
    document.body.appendChild(el)}
  el.style.background=cls==='ok'?'#16a34a':cls==='err'?'#dc2626':'#1d4ed8';el.innerHTML=html}
addEventListener('beforeunload',e=>{if(S.upl){e.preventDefault();e.returnValue=''}});
async function upload(){if(S.upl)return toast(t('One upload is already running.','एक अपलोड पहले से चल रहा है।'));
  const f=$('#file').files[0],title=$('#title').value.trim(),cat=$('#ucat').value;
  if(!f)return toast(t('Choose a video first.','पहले वीडियो चुनें।'));
  if(f.type&&!f.type.startsWith('video/'))return toast(t('Please choose a video file.','कृपया वीडियो फ़ाइल चुनें।'));
  if(f.size>MAXMB*1048576)return toast(t('Video is too big. Please choose a smaller video.','वीडियो बहुत बड़ा है। छोटा वीडियो चुनें।'));
  if(title.length<3)return toast(t('Add a short title.','एक छोटा शीर्षक लिखें।'));
  S.upl=true;const uid=S.user.id;
  upBar('<span class="spin"></span>'+t('Uploading in background… keep this tab open','बैकग्राउंड में अपलोड हो रहा है… इस टैब को खुला रखें'));
  toast(t('Upload started. You can browse the app meanwhile.','अपलोड शुरू हो गया। आप ऐप चला सकते हैं।'));
  go('home');
  let path;
  try{const ext=(f.name.split('.').pop()||'mp4').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,5)||'mp4';
    path=`${uid}/${Date.now()}_${Math.random().toString(36).slice(2,8)}.${ext}`;
    const up=await sb.storage.from('videos').upload(path,f,{contentType:f.type||'video/mp4',cacheControl:'31536000'});if(up.error)throw up.error;
    const ins=await sb.from('videos').insert({title,cat,path});if(ins.error){await sb.storage.from('videos').remove([path]);throw ins.error}
    upBar('✅ '+t('Video uploaded!','वीडियो अपलोड हो गया!'),'ok');setTimeout(()=>upBar(''),3500);
    await loadAll();
    if(['home','explore','top'].includes(S.screen))refresh(true);else if(S.screen==='profile')render()
  }catch(e){upBar('❌ '+friendly(e),'err');setTimeout(()=>upBar(''),6000)}finally{S.upl=false}}
async function delVideo(id){closeSheet();const v=S.videos.find(x=>x.id===id);if(!v)return;
  const {error}=await sb.from('videos').delete().eq('id',id);if(error)return toast(friendly(error));
  await sb.storage.from('videos').remove([v.path]);await loadAll();refresh(true);toast(t('Video deleted.','वीडियो हटा दिया।'))}
async function sendComment(){if(!needLogin())return;const el=$('#cin');const body=el.value.trim();if(!body)return;el.value='';
  const {error}=await sb.from('comments').insert({video_id:S.sheet.vid,body});if(error)return toast(friendly(error));renderComments()}
async function logout(){await sb.auth.signOut();S.user=null;S.me=null;S.priv=null;S.mine=new Set();go('welcome')}
function act(a,b){const id=b.dataset.id;switch(a){
  case'start':return S.user&&S.me?go('home'):(S.authMode='login',go('auth'));
  case'guest':return go('home');
  case'lang':S.lang=b.dataset.v;try{localStorage.setItem('ss_lang',S.lang)}catch(e){}return render();
  case'mode':S.authMode=b.dataset.v;return render();
  case'auth':return doAuth();
  case'forgot':return forgot();
  case'avatar':S.draft.avatar=(S.draft.avatar+1)%AV.length;b.firstChild.textContent=AV[S.draft.avatar];return;
  case'save':return saveProfile();
  case'go':return go(b.dataset.to);
  case'edit':S.draft=null;return go('register');
  case'logout':return logout();
  case'chip':S.cat=b.dataset.v;return render();
  case'like':return toggleRx('like',id);
  case'rec':return toggleRx('rec',id);
  case'cmt':return openComments(id);
  case'send':return sendComment();
  case'share':{const link=location.origin+location.pathname;return(navigator.share?navigator.share({title:'SkillShow',url:link}):navigator.clipboard.writeText(link).then(()=>toast(t('Link copied!','लिंक कॉपी हुआ!')))).catch(()=>{})}
  case'upload':return upload();
  case'del':return openSheet(`<h3>🗑 ${t('Delete this video?','यह वीडियो हटाएँ?')}</h3><p style="color:var(--muted);font-size:14px">${t('This cannot be undone.','इसे वापस नहीं लाया जा सकता।')}</p><div class="row"><button class="btn ghost" data-a="closesheet">${t('Cancel','रद्द करें')}</button><button class="btn red" data-a="delok" data-id="${esc(id)}">${t('Delete','हटाएँ')}</button></div>`,'del');
  case'delok':return delVideo(id);
  case'closesheet':return closeSheet()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act(b.dataset.a,b)});
document.addEventListener('input',e=>{const el=e.target;
  if(el.dataset.d&&S.draft){S.draft[el.dataset.d]=el.dataset.d==='mobile'?el.value.replace(/\D/g,''):el.value;if(el.dataset.d==='mobile'&&el.value!==S.draft.mobile)el.value=S.draft.mobile}
  if(el.dataset.g)S.au[el.dataset.g]=el.value;
  if(el.id==='q'){S.q=el.value;refresh(true)}});
document.addEventListener('change',e=>{if(e.target.id==='file')showFile()});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;if(e.target.id==='cin')sendComment();else if(e.target.dataset.g)doAuth()});

/* ---------- boot ---------- */
async function boot(){
  if(!configured){S.screen='setup';return render()}
  render();
  try{const {data}=await sb.auth.getSession();S.user=data.session?.user||null;await loadMe()}catch(e){}
  sb.auth.onAuthStateChange((ev,s)=>{S.user=s?.user||null;if(ev==='PASSWORD_RECOVERY')toast(t('Set a new password from Profile after login.','लॉग इन के बाद नया पासवर्ड सेट करें।'))});
  if(S.user&&S.me)S.screen='home';
  render();await loadAll();
  setInterval(()=>{if(document.hidden||S.sheet||!['home','explore','top'].includes(S.screen))return;if([...document.querySelectorAll('video')].some(v=>!v.paused&&!v.ended))return;loadAll()},45000)}
boot();
