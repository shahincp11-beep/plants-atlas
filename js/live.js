/* ---------- live data (refreshed when you tell Claude "update now") ---------- */
/* Clean-up: remove browser keys this app no longer uses (only this app's own "pa_" keys). */
(()=>{const keep=new Set(["pa_appf_v1","pa_contacts_v1","pa_cvproj_v1","pa_jobf_v1","pa_li_v1","pa_lockout_v1","pa_mode_v1","pa_mysites_v1","pa_remember","pa_road_v1","pa_seen_v1","pa_skills_v1","pa_track_v1","pa_stealth_v1","pa_hidelock_v1","pa_drive_v1","pa_alerts_v1"]);
  try{Object.keys(localStorage).forEach(k=>{if(/^pa_/.test(k)&&!keep.has(k))localStorage.removeItem(k)})}catch(e){}
  try{Object.keys(sessionStorage).forEach(k=>{if(/^pa_/.test(k)&&k!=="pa_unlock")sessionStorage.removeItem(k)})}catch(e){}})();
let UPDATED="2026-10-29T22:00:00+11:00";
function fmtUpdated(){const d=new Date(UPDATED);return isNaN(d)?UPDATED:d.toLocaleString("en-AU",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}
const SITE_URL="https://shahincp11-beep.github.io/plants-atlas/";
let LIVE=null,LOADED_AT=null,MENU_MSG="";
const SEENKEY="pa_seen_v1";
function ageH(){const t=new Date(UPDATED).getTime();return isNaN(t)?null:(Date.now()-t)/36e5}
function relAge(){const h=ageH();if(h==null)return "";if(h<1/60)return "just now";if(h<1)return Math.round(h*60)+" min ago";if(h<48)return Math.round(h)+" h ago";return Math.round(h/24)+" days ago"}
function health(){const h=ageH();if(h==null)return ["","Unknown"];if(h<=24)return ["ok","Up to date"];return ["warn","Ready for a refresh"]}
function nextRun(){const n=new Date(),t=new Date(n);t.setMinutes(20,0,0);while(t<=n||t.getHours()%4!==0)t.setHours(t.getHours()+1);return t}
const fmtT=d=>d.toLocaleString("en-AU",{weekday:"short",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"});
function newSinceVisit(){let seen=null;try{seen=JSON.parse(localStorage.getItem(SEENKEY)||"null")}catch(e){}return seen?JOBS.filter(j=>!seen.includes(j.u)).length:null}
function markSeen(){try{localStorage.setItem(SEENKEY,JSON.stringify(JOBS.map(j=>j.u)))}catch(e){}}
function paintStatus(){const [c]=health();const dot=$("#upddot");if(dot)dot.className="dot "+c;const u=$("#updated");if(u)u.innerHTML=`<span class="long">Updated </span>${esc(relAge()||fmtUpdated())}`;if(!$("#menu").hidden)renderMenu()}
function renderMenu(){
  const [c,label]=health();const by={};JOBS.forEach(j=>by[j.src||"web"]=(by[j.src||"web"]||0)+1);
  const jd=JOBS.filter(j=>j.jd).length;const runs=(LIVE&&Array.isArray(LIVE.runs))?LIVE.runs.slice(0,8):[];const nv=newSinceVisit();
  const lastRun=runs[0];const ghBad=lastRun&&lastRun.github&&!/^ok/i.test(lastRun.github);
  const help=`Updates only when you ask. Tell Claude “update now” for the latest jobs.`;
  $("#menu").innerHTML=`<section><h3>Data status</h3>
    <div class="st"><i class="dot ${c}"></i><div><b>${esc(label)}</b><p>Last updated ${esc(fmtT(new Date(UPDATED)))} (${esc(relAge())})</p><p>${help}</p></div></div>
    <div class="counts"><span><b>${JOBS.length}</b> jobs</span>${Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([s,n])=>`<span>${esc(s)} <b>${n}</b></span>`).join("")}<span><b>${NEWS.length}</b> news</span><span><b>${jd}</b> job descriptions</span>${nv?`<span style="background:#dcfce7;color:#166534"><b>${nv}</b> new since your last visit</span>`:""}</div>
    ${ghBad?`<p class="mnote" style="color:#b45309">The last update could not save to your website copy (${esc(lastRun.github)}). Tell Claude so it can fix it.</p>`:""}
    <div class="mrow"><button class="btn primary" id="mcheck" type="button">Check for updates</button></div>${MENU_MSG?`<p class="mnote">${esc(MENU_MSG)}</p>`:""}</section>
   <section><h3>Recent updates</h3>${runs.length?`<ul class="runs">${runs.map(r=>{const ok=!r.github||/^ok/i.test(r.github);const bits=[r.added!=null?`+${r.added} jobs`:"",r.seek?`${r.seek} from Seek`:"",r.indeed?`${r.indeed} from Indeed`:"",r.removed?`${r.removed} removed`:"",r.news?`+${r.news} news`:"",r.jd?`${r.jd} descriptions`:""].filter(Boolean).join(", ");
      return `<li><i class="dot ${ok?"ok":"warn"}"></i><span><b>${esc(fmtT(new Date(r.at)))}</b><br>${esc(bits||"No changes")}${r.note?`<br>${esc(r.note)}`:""}${ok?"":`<br><span style="color:#b45309">Website save: ${esc(r.github)}</span>`}</span></li>`}).join("")}</ul>`:`<p class="mnote" style="margin:0">The update log starts with the next automatic refresh.</p>`}</section>
   <section><h3>Privacy</h3><p class="mnote" style="margin:0 0 8px">Your statuses, notes, Gmail findings and career profile are encrypted, and only your PIN opens them. The app asks for the PIN in each new browser tab, locks after 15 minutes without use, and locks for 1 hour after 3 wrong PINs (3 hours if it happens again).</p><div class="mrow" style="margin-top:0"><button class="btn" id="mlock" type="button">Lock now</button></div>
    <label class="mtog"><input type="checkbox" id="mstealth"${STEALTH?" checked":""}> Stealth mode: neutral page addresses, no job words in the URL bar or history</label>
    <label class="mtog"><input type="checkbox" id="mhide"${HIDELOCK?" checked":""}> Lock as soon as I switch to another app or tab</label>
    <p class="mnote" style="margin:6px 0 0">Panic lock: tap the lock button at the top, or press Esc twice.</p></section>
   ${driveMenu()}
   <section><h3>Website link</h3><a class="urlbox" href="${SITE_URL}" target="_blank" rel="noopener">${SITE_URL}</a>
    <div class="mrow"><button class="btn" id="mcopy" type="button">Copy link</button>${navigator.share?`<button class="btn" id="mshare" type="button">Share</button>`:""}<a class="btn" href="${SITE_URL}" target="_blank" rel="noopener">Open</a></div>
    <p class="mnote">Open this on any PC or phone. On iPhone, open it in Safari and tap Share → Add to Home Screen.</p></section>`;
}

/* ---------- PIN lock ---------- */
const LOCK_IDLE_MIN=15;let lastAct=Date.now();
/* Your PIN unlocks the private vault in data.json; the page holds no copy or fingerprint of it.
   3 wrong PINs lock the app for 1 hour; 3 more after that lock it for 3 hours. */
const LOK="pa_lockout_v1";let liveResolve;const LIVE_P=new Promise(r=>liveResolve=r);
function lockState(){try{return JSON.parse(localStorage.getItem(LOK)||"{}")||{}}catch(e){return {}}}
function setLockState(o){try{localStorage.setItem(LOK,JSON.stringify(o))}catch(e){}}
function lockMsg(){const st=lockState();if(!st.until||Date.now()>=st.until)return "";const m=Math.ceil((st.until-Date.now())/6e4);return `Too many wrong PINs. The app is locked for ${m>60?Math.ceil(m/60)+" more hours":m+" more minute"+(m>1?"s":"")}.`}
function isLocked(){return document.documentElement.classList.contains("locked")}
function lockNow(){try{sessionStorage.removeItem("pa_unlock");localStorage.removeItem("pa_remember")}catch(e){}idbClear();VAULT_KEY=null;VAULT_OK=false;TRACK_REMOTE={};EVENTS=[];
  $("#menu").hidden=true;document.documentElement.classList.add("locked");$("#pinin").value="";$("#lockerr").textContent=lockMsg();setTimeout(()=>$("#pinin").focus(),50);
  try{renderJobs();renderCareer();renderCalendar();renderApps()}catch(e){}}
async function finishUnlock(key,rem){VAULT_KEY=key;await idbPut({key,exp:Date.now()+(rem?30*864e5:12*36e5),rem:!!rem});
  try{sessionStorage.setItem("pa_unlock","1");if(rem)localStorage.setItem("pa_remember",String(Date.now()+30*864e5))}catch(e){}
  setLockState({});lastAct=Date.now();document.documentElement.classList.remove("locked");$("#pinin").value="";$("#lockerr").textContent="";if(map)map.invalidateSize();applyVault()}
async function restoreKey(){if(VAULT_KEY){applyVault();return}if(isLocked()||!LIVE||!LIVE.vault)return;const rec=await idbGet();let ses=false;try{ses=sessionStorage.getItem("pa_unlock")==="1"}catch(e){}
  if(rec&&rec.key&&rec.exp>Date.now()&&(rec.rem||ses)){VAULT_KEY=rec.key;applyVault()}else lockNow()}
$("#lockform").addEventListener("submit",async e=>{e.preventDefault();const inp=$("#pinin"),err=$("#lockerr");
  const lm=lockMsg();if(lm){err.textContent=lm;inp.value="";return}
  const pin=inp.value.trim();if(!pin)return;err.textContent="Checking…";
  const d=await Promise.race([LIVE_P,new Promise(r=>setTimeout(()=>r(null),15000))]);
  if(!d||!d.vault){err.textContent="Can't reach your data. Check your connection and try again.";return}
  let key=null;try{key=await unwrapKey(pin,d.vault)}catch(_){}
  if(key){await finishUnlock(key,$("#pinrem").checked);return}
  const st=lockState();st.f=(st.f||0)+1;inp.value="";const f=$("#lockform");f.classList.remove("shake");void f.offsetWidth;f.classList.add("shake");
  if(st.f>=3){st.lvl=(st.lvl||0)+1;st.until=Date.now()+(st.lvl>=2?3:1)*36e5;st.f=0;setLockState(st);err.textContent=lockMsg()}
  else{setLockState(st);const left=3-st.f;err.textContent=`Wrong PIN. ${left} ${left===1?"try":"tries"} left before the app locks for ${(st.lvl||0)>=1?"3 hours":"1 hour"}.`}});
["pointerdown","keydown","scroll","touchstart"].forEach(t=>addEventListener(t,()=>{lastAct=Date.now()},{passive:true}));
setInterval(()=>{let rem=false;try{rem=(+localStorage.getItem("pa_remember")||0)>Date.now()}catch(e){}if(!isLocked()&&!rem&&Date.now()-lastAct>LOCK_IDLE_MIN*6e4)lockNow()},30000);
if(isLocked())setTimeout(()=>{$("#pinin").focus();$("#lockerr").textContent=lockMsg()},100);
function toggleMenu(open){const m=$("#menu");const o=open??m.hidden;m.hidden=!o;$("#more").setAttribute("aria-expanded",o);$("#upd").setAttribute("aria-expanded",o);if(o){MENU_MSG="";renderMenu()}else markSeen()}
$("#more").onclick=e=>{e.stopPropagation();toggleMenu()};
/* Panic lock: the lock button, or Esc twice, hides everything at once and forgets this device until the PIN is entered again. */
function panicLock(){try{history.replaceState(null,"","#"+aliasOf("map"))}catch(e){}lockNow();window.scrollTo(0,0)}
$("#panic").onclick=e=>{e.stopPropagation();panicLock()};
{let lastEsc=0;document.addEventListener("keydown",e=>{if(e.key!=="Escape"||isLocked())return;const t=Date.now();if(t-lastEsc<700){panicLock();lastEsc=0}else lastEsc=t})}
const HIDELOCK_KEY="pa_hidelock_v1";let HIDELOCK=(()=>{try{return localStorage.getItem(HIDELOCK_KEY)==="on"}catch(e){return false}})();
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&HIDELOCK&&!isLocked())panicLock()});$("#upd").onclick=e=>{e.stopPropagation();toggleMenu()};
document.addEventListener("click",e=>{const m=$("#menu");if(m.hidden||m.contains(e.target))return;toggleMenu(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("#menu").hidden)toggleMenu(false)});
$("#menu").addEventListener("change",e=>{const t=e.target;
  if(t.id==="mstealth"){STEALTH=t.checked;try{localStorage.setItem(STEALTH_KEY,STEALTH?"on":"off")}catch(_){}history.replaceState(null,"","#"+aliasOf(curHash()));renderJobs();renderCareer()}
  if(t.id==="mhide"){HIDELOCK=t.checked;try{localStorage.setItem(HIDELOCK_KEY,HIDELOCK?"on":"off")}catch(_){}}});
$("#menu").addEventListener("click",async e=>{const t=e.target.closest("button");if(!t)return;
  if(t.id==="mcheck"){t.textContent="Checking…";t.disabled=true;const before=UPDATED;await loadLive();MENU_MSG=UPDATED!==before?"New data loaded.":`You already have the latest data (${relAge()}).`;renderMenu()}
  if(t.id==="mcopy"){try{await navigator.clipboard.writeText(SITE_URL);t.textContent="Copied"}catch(err){const r=document.createRange();r.selectNodeContents($(".urlbox"));const s=getSelection();s.removeAllRanges();s.addRange(r);t.textContent="Selected, now copy"}}
  if(t.id==="mlock"){panicLock();return}
  if(t.id==="dcidsave"){const v=($("#dcid").value||"").trim();if(!/^[\w-]+\.apps\.googleusercontent\.com$/.test(v)){DRV.err="That doesn't look like a Google client ID (it ends in .apps.googleusercontent.com).";renderMenu();return}DRV.cid=v;DRV.err="";saveDrv();renderMenu();return}
  if(t.id==="dcidclr"){DRV.cid="";DRV.on=false;saveDrv();renderMenu();return}
  if(t.id==="don"){DRV.on=true;saveDrv();driveSync(true);return}
  if(t.id==="dsync"){driveSync(true);return}
  if(t.id==="doff"){DRV.on=false;DTOK=null;DRV.err="";saveDrv();renderMenu();return}
  if(t.id==="mshare"){try{await navigator.share({title:"Plants Atlas",url:SITE_URL})}catch(err){}}});
setInterval(paintStatus,60000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")loadLive();else markSeen()});
async function fetchGithubData(){try{const r=await fetch("data.json?t="+Date.now(),{cache:"no-store"});return r.ok?await r.json():null}catch(e){return null}}
async function loadLive(){
  try{const d=await fetchGithubData();if(!d){paintStatus();return}
    LIVE=d;LOADED_AT=new Date();liveResolve(d);
    if(Array.isArray(d.jobs)&&d.jobs.length){JOBS.length=0;JOBS.push(...d.jobs)}
    if(Array.isArray(d.news)&&d.news.length){NEWS.length=0;NEWS.push(...d.news.filter(n=>CATS[n.tag]))}
    if(Array.isArray(d.people)&&d.people.length){PEOPLE.length=0;PEOPLE.push(...d.people)}
    if(d.updated)UPDATED=d.updated;
    /* LIVE_SITES: extra companies and sites added by the daily research run */
    if(d.track&&typeof d.track==="object"&&!Array.isArray(d.track))TRACK_REMOTE=d.track;JOBS.forEach(j=>{delete j._m;delete j._g});
    if(d.profile&&typeof d.profile==="object")Object.assign(CAREER,d.profile);
    if(Array.isArray(d.skills)){DATA_SKILLS=d.skills.filter(x=>typeof x==="string");JOBS.forEach(j=>{delete j._m;delete j._g})}
    if(Array.isArray(d.companies))d.companies.forEach(c=>{if(!c||!c.k)return;if(!CO[c.k])CO[c.k]={n:c.n||c.k};if(c.dom&&!LOGO_DOMAINS[c.k])LOGO_DOMAINS[c.k]=c.dom;if(c.watch)PRIORITY_COS.add(c.k);const ex=COMPANIES.find(x=>x.k===c.k);if(ex){if(c.watch)ex.watch=true}else if(c.list)COMPANIES.push({k:c.k,n:c.n,t:c.t||"",hq:c.hq||"",f:c.f||"",tier:c.tier||undefined,watch:!!c.watch})});
    if(Array.isArray(d.sites))d.sites.forEach(s=>{if(!s||!s.n||typeof s.lat!=="number"||typeof s.lon!=="number"||!Array.isArray(s.cats))return;const cats=s.cats.filter(c=>CATS[c]);if(!cats.length)return;const key=s.n.toLowerCase();if(ITEMS.some(i=>i.n.toLowerCase()===key))return;
      const it={...s,cats,kind:s.kind==="project"?"project":"plant"};if(it.kind==="project"){it.st="prop";if(!STAGES[it.sg])it.sg="feas"}else if(!PST[it.st])it.st="op";
      it.i=ITEMS.length;it.jobs=jobsOf(cos(it));ITEMS.push(it);if(map&&typeof L!=="undefined")addMarker(it)});
    try{if(!localStorage.getItem(SEENKEY))markSeen()}catch(e){}
    ITEMS.forEach(it=>{it.jobs=jobsOf(cos(it));if(it.m)it.m.setIcon(pinIcon(it))});
    drawMarkers();
    paintStatus();
    renderIndustries();renderProjects();renderJobs();renderCareer();renderCalendar();renderApps();renderCompanies();renderNews();renderContacts();updateBadge();restoreKey();
    if(current==="detail")renderDetail(curHash());
  }catch(e){paintStatus()}
}
