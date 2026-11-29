/* ---------- private vault: personal data encrypted so only your PIN opens it ---------- */
const b64d=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));const VINFO=new TextEncoder().encode("plants-atlas-v1");
let VAULT_KEY=null,VAULT_OK=false,EVENTS=[];
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open("pa_vault",1);r.onupgradeneeded=()=>r.result.createObjectStore("k");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function idbPut(v){try{const db=await idb();await new Promise((res,rej)=>{const t=db.transaction("k","readwrite");t.objectStore("k").put(v,"key");t.oncomplete=res;t.onerror=()=>rej(t.error)})}catch(e){}}
async function idbGet(){try{const db=await idb();return await new Promise(res=>{const r=db.transaction("k","readonly").objectStore("k").get("key");r.onsuccess=()=>res(r.result||null);r.onerror=()=>res(null)})}catch(e){return null}}
async function idbClear(){try{const db=await idb();db.transaction("k","readwrite").objectStore("k").delete("key")}catch(e){}}
async function unwrapKey(pin,v){const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(pin),"PBKDF2",false,["deriveKey"]);
  const k=await crypto.subtle.deriveKey({name:"PBKDF2",salt:b64d(v.kdf.salt),iterations:v.kdf.iter,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["decrypt"]);
  const der=await crypto.subtle.decrypt({name:"AES-GCM",iv:b64d(v.wrapped.iv)},k,b64d(v.wrapped.ct));
  return crypto.subtle.importKey("pkcs8",der,{name:"ECDH",namedCurve:"P-256"},false,["deriveBits"])}
async function openRec(priv,r){const eph=await crypto.subtle.importKey("raw",b64d(r.e),{name:"ECDH",namedCurve:"P-256"},false,[]);
  const bits=await crypto.subtle.deriveBits({name:"ECDH",public:eph},priv,256);const hk=await crypto.subtle.importKey("raw",bits,"HKDF",false,["deriveKey"]);
  const k=await crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:new Uint8Array(32),info:VINFO},hk,{name:"AES-GCM",length:256},false,["decrypt"]);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b64d(r.iv)},k,b64d(r.ct))))}
async function applyVault(){if(!VAULT_KEY||!LIVE||!LIVE.vault)return;const tr={},ev=new Map();
  for(const r of (LIVE.vault.recs||[])){let b;try{b=await openRec(VAULT_KEY,r)}catch(e){continue}
    if(b.track)for(const[k,x] of Object.entries(b.track)){if(!tr[k]||(x.at||"")>=(tr[k].at||""))tr[k]={...(tr[k]||{}),...x}}
    (b.events||[]).forEach(x=>ev.set(x.id||JSON.stringify(x),x));
    if(b.profile)Object.assign(CAREER,b.profile);
    if(Array.isArray(b.skills))DATA_SKILLS=[...new Set([...DATA_SKILLS,...b.skills])];
    if(Array.isArray(b.skillsRemove))DATA_SKILLS=DATA_SKILLS.filter(x=>!b.skillsRemove.includes(x))}
  TRACK_REMOTE=tr;EVENTS=[...ev.values()];VAULT_OK=true;if(typeof DRV!=="undefined"&&DRV.on&&!DRV.auto){DRV.auto=1;setTimeout(()=>driveSync(false),300)}JOBS.forEach(j=>{delete j._m;delete j._g});
  renderJobs();renderCareer();renderCalendar();renderApps();if(current==="detail")renderDetail(curHash())}

/* ---------- calendar ---------- */
const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
let calY,calM,calSel;(()=>{const t=new Date();calY=t.getFullYear();calM=t.getMonth();calSel=ymd(t)})();
const CAL_T={interview:["Interview","#7c3aed"],offer:["Offer","#15803d"],applied:["Applied","#1d4ed8"],confirm:["Application confirmed","#2563eb"],followup:["Follow-up sent","#b45309"],remind:["Follow-up due","#ea8a0c"],rejected:["Rejected","#c0262d"],status:["Status set","#64748b"],update:["Job update","#0f766e"],posted:["Jobs posted","#9aa19e"]};
function calEvents(){const m={};const add=(dt,x)=>{if(!dt)return;dt=String(dt).slice(0,10);(m[dt]=m[dt]||[]).push(x)};
  const byJ={};JOBS.forEach(j=>byJ[jid(j)]=j);const hrefOf=(k,u)=>byJ[k]?jobHref(byJ[k]):(u||"");
  JOBS.forEach(j=>add(j.d,{k:"posted",t:j.t,s:jobCo(j)+", "+j.loc,h:jobHref(j),sc:matchOf(j).score}));
  ((LIVE&&LIVE.runs)||[]).forEach(r=>add(r.at,{k:"update",t:`${r.added} new job${r.added===1?"":"s"} added`,s:""}));
  const seen=new Set();
  EVENTS.forEach(e=>{const j=e.jid&&byJ[e.jid];if(e.jid)seen.add(e.jid+":"+e.k);add(e.date,{k:CAL_T[e.k]?e.k:"status",t:e.t||(j&&j.t)||"Job",s:[e.co||(j&&jobCo(j))||"",e.loc||""].filter(Boolean).join(", ")+(e.via==="sent"?" · you emailed":""),h:hrefOf(e.jid,e.u),time:e.time||""})});
  const hist={};const push=(k,dt,kind)=>{if(dt)(hist[k]=hist[k]||[]).push([String(dt).slice(0,10),kind])};
  trackedAll().forEach(([k,e])=>{if(!e.at)return;const kk=["applied","interview","rejected","offer"].includes(e.s)?e.s:"status";push(k,e.at,e.s);if(seen.has(k+":"+kk))return;
    add(e.at,{k:kk,t:e.t||(byJ[k]&&byJ[k].t)||"Job",s:(kk==="status"?stLabel(e.s)+" · ":"")+(e.co||(byJ[k]&&jobCo(byJ[k]))||""),h:hrefOf(k,e.u)})});
  EVENTS.forEach(e=>e.jid&&push(e.jid,e.date,e.k));
  Object.entries(hist).forEach(([k,a])=>{a.sort((x,y)=>x[0].localeCompare(y[0]));const last=a[a.length-1];if(!["applied","confirm","followup"].includes(last[1]))return;
    const d=new Date(last[0]+"T00:00");d.setDate(d.getDate()+7);const t=TRACK[k]||TRACK_REMOTE[k]||{};const j=byJ[k];
    add(ymd(d),{k:"remind",t:"Follow up: "+(t.t||(j&&j.t)||"your application"),s:t.co||(j&&jobCo(j))||"",h:hrefOf(k,t.u)})});
  return m}
function renderCalendar(){const V=$("#v-calendar");if(!V)return;const ev=calEvents();const first=new Date(calY,calM,1);const lead=(first.getDay()+6)%7;
  const days=new Date(calY,calM+1,0).getDate();const rows=Math.ceil((lead+days)/7);const today=ymd(new Date());
  let cells="";for(let i=0;i<rows*7;i++){const d=new Date(calY,calM,1-lead+i);const k=ymd(d);const es=ev[k]||[];const kinds=[...new Set(es.map(e=>e.k))];const out=d.getMonth()!==calM;
    cells+=`<button type="button" class="cday${out?" out":""}${k===today?" today":""}${k===calSel?" sel":""}${kinds.includes("interview")?" hasint":""}" data-day="${k}" aria-label="${d.toLocaleDateString("en-AU",{weekday:"long",day:"numeric",month:"long"})}${es.length?`, ${es.length} item${es.length>1?"s":""}`:""}" aria-pressed="${k===calSel}"><span class="dn">${d.getDate()}</span><span class="dots">${Object.keys(CAL_T).filter(x=>x!=="posted"&&kinds.includes(x)).slice(0,4).map(x=>`<i style="background:${CAL_T[x][1]}"></i>`).join("")}${kinds.includes("posted")?'<i class="pd"></i>':""}</span></button>`}
  const sel=ev[calSel]||[];const order=["interview","offer","applied","confirm","followup","remind","rejected","status","update","posted"];
  const groups=order.map(k=>[k,sel.filter(e=>e.k===k)]).filter(([,a])=>a.length);const selD=new Date(calSel+"T00:00");
  const item=e=>{const ext=/^https?:/.test(e.h||"");return `<a class="citem k-${e.k}" ${e.h?`href="${esc(e.h)}"${ext?' target="_blank" rel="noopener"':""}`:""} style="--kc:${CAL_T[e.k][1]}">${e.time?`<span class="ctime">${esc(e.time)}</span>`:""}<span class="cbody"><b>${esc(e.t)}</b>${e.s?`<span>${esc(e.s)}</span>`:""}</span>${e.sc?`<span class="csc">${e.sc}%</span>`:""}</a>`};
  const up=sel.length?"":(()=>{const nx=Object.keys(ev).filter(k=>k>calSel&&ev[k].some(e=>e.k!=="posted"&&e.k!=="update")).sort()[0];return nx?`<p class="muted">Next: <a class="xl" href="#calendar" data-day="${nx}">${new Date(nx+"T00:00").toLocaleDateString("en-AU",{weekday:"short",day:"numeric",month:"short"})}</a></p>`:""})();
  V.innerHTML=`<div class="calwrap"><div class="cal"><div class="calhead"><h1>${first.toLocaleDateString("en-AU",{month:"long"})} <span>${calY}</span></h1><div class="calnav"><button type="button" class="btn" data-cal="prev" aria-label="Previous month">‹</button><button type="button" class="btn" data-cal="today">Today</button><button type="button" class="btn" data-cal="next" aria-label="Next month">›</button></div></div>
    <div class="cwk" aria-hidden="true">${["M","T","W","T","F","S","S"].map(x=>`<span>${x}</span>`).join("")}</div><div class="cgridm" id="cgridm">${cells}</div>
    <div class="ckey">${["interview","applied","followup","remind","rejected","update"].map(k=>`<span><i style="background:${CAL_T[k][1]}"></i>${CAL_T[k][0]}</span>`).join("")}<span><i class="pd"></i>Jobs posted</span></div></div>
   <section class="clist"><h2>${selD.toLocaleDateString("en-AU",{weekday:"long",day:"numeric",month:"long"})}</h2>
    ${groups.length?groups.map(([k,a])=>k==="posted"?`<details class="cgrp"${groups.length===1?" open":""}><summary><i style="background:${CAL_T[k][1]}"></i>${a.length} job${a.length===1?"":"s"} posted</summary>${a.sort((x,y)=>y.sc-x.sc).map(item).join("")}</details>`:`<div class="cgrp"><h3><i style="background:${CAL_T[k][1]}"></i>${CAL_T[k][0]}</h3>${a.map(item).join("")}</div>`).join(""):`<p class="muted">Nothing on this day.</p>${up}`}
    ${!VAULT_OK&&LIVE&&LIVE.vault?'<p class="muted">Your private items appear once the app is unlocked.</p>':""}</section></div>`}
/* ---------- applications list ---------- */
let appF={s:"all",q:"",sort:"last"};try{Object.assign(appF,JSON.parse(localStorage.getItem("pa_appf_v1")||"{}"))}catch(e){}
const saveAF=()=>{try{localStorage.setItem("pa_appf_v1",JSON.stringify({s:appF.s,sort:appF.sort}))}catch(e){}};
function appRows(){const evBy={};EVENTS.forEach(e=>{(evBy[e.jid]=evBy[e.jid]||[]).push(e)});const byJ={};JOBS.forEach(j=>byJ[jid(j)]=j);const today=ymd(new Date());
  return trackedAll().map(([k,e])=>{const ev=(evBy[k]||[]).slice().sort((a,b)=>a.date.localeCompare(b.date));const j=byJ[k];
    const applied=(ev.find(x=>x.k==="applied"||x.k==="confirm")||{}).date||(e.s==="applied"?e.at||"":"");
    const last=[e.at||"",...ev.map(x=>x.date)].filter(x=>x<=today).sort().pop()||"";const iv=ev.filter(x=>x.k==="interview");
    return {k,s:e.s,t:e.t||(j&&j.t)||"Job",co:e.co||(j&&jobCo(j))||"",loc:e.loc||(j&&j.loc)||"",applied,last,fu:ev.filter(x=>x.k==="followup").length,iv:iv.length,nextIv:iv.find(x=>x.date>=today),href:j?jobHref(j):(e.u||""),n:e.n||"",sc:j?matchOf(j).score:null}})}
function renderApps(){const V=$("#v-apps");if(!V)return;const rows=appRows();const cnt=v=>rows.filter(r=>r.s===v).length;const act=r=>!["rejected","no"].includes(r.s);
  const q=(appF.q||"").toLowerCase();let r=rows.filter(x=>(appF.s==="all"||(appF.s==="active"?act(x):x.s===appF.s))&&(!q||(x.t+" "+x.co+" "+x.loc).toLowerCase().includes(q)));
  const by={last:(a,b)=>(b.last||"").localeCompare(a.last||""),applied:(a,b)=>(b.applied||"").localeCompare(a.applied||""),co:(a,b)=>a.co.localeCompare(b.co),status:(a,b)=>STATUSES.findIndex(x=>x[0]===a.s)-STATUSES.findIndex(x=>x[0]===b.s)||(b.last||"").localeCompare(a.last||"")};r.sort(by[appF.sort]||by.last);
  const chip=(v,l,n)=>`<button type="button" class="chip st-${v}" data-af="${v}" aria-pressed="${appF.s===v}">${l} <span class="n">${n}</span></button>`;
  const ext=h=>/^https?:/.test(h||"")?' target="_blank" rel="noopener"':"";
  V.innerHTML=`<div class="vhead"><div class="grow"><h1>Applications</h1><p>${rows.length} tracked · ${cnt("applied")} applied · ${cnt("interview")} at interview · ${cnt("rejected")} rejected${!VAULT_OK&&LIVE&&LIVE.vault?" · unlock to see everything":""}</p></div></div>
   <div class="atools"><label class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="aq" type="search" placeholder="Search job, company, city" value="${esc(appF.q||"")}" aria-label="Search applications"></label>
    <label class="jsel"><span>Sort</span><select id="asort">${[["last","Latest activity"],["applied","Date applied"],["status","Status"],["co","Company A–Z"]].map(([v,l])=>`<option value="${v}"${appF.sort===v?" selected":""}>${l}</option>`).join("")}</select></label></div>
   <div class="chips achips">${chip("all","All",rows.length)}${chip("active","Active",rows.filter(act).length)}${STATUSES.map(([v,l])=>chip(v,l,cnt(v))).join("")}</div>
   ${r.length?`<div class="atable"><div class="arow ahead"><span>Job</span><span>Status</span><span>Applied</span><span>Last update</span><span>Follow-ups</span><span>Interview</span></div>${r.map(x=>`<div class="arow"><a class="ajob" href="${esc(x.href||"#")}"${ext(x.href)}><b>${esc(x.t)}</b><span>${esc(x.co)}${x.loc?" · "+esc(x.loc):""}${x.sc!=null?` · <i class="asc">${x.sc}% match</i>`:""}</span>${x.n?`<em>${esc(x.n)}</em>`:""}</a><span class="ast">${stSelK(x.k,x.s)}</span><span class="ad" data-l="Applied">${x.applied?fmtD(x.applied):"–"}</span><span class="ad" data-l="Last update">${x.last?fmtD(x.last):"–"}</span><span class="ad" data-l="Follow-ups">${x.fu||"–"}</span><span class="ad${x.nextIv?" aiv":""}" data-l="Interview">${x.nextIv?fmtD(x.nextIv.date)+(x.nextIv.time?", "+x.nextIv.time:""):x.iv?"Done":"–"}</span></div>`).join("")}</div>`:`<div class="empty">No applications match these filters.</div>`}`;
  const qi=$("#aq");qi.oninput=()=>{appF.q=qi.value;const p=qi.selectionStart;renderApps();const n=$("#aq");n.focus();n.setSelectionRange(p,p)};
  $("#asort").onchange=e=>{appF.sort=e.target.value;saveAF();renderApps()}}
function calGo(k){calSel=k;const d=new Date(k+"T00:00");calY=d.getFullYear();calM=d.getMonth();renderCalendar()}
function calShift(n){calM+=n;if(calM<0){calM=11;calY--}if(calM>11){calM=0;calY++}renderCalendar()}
function careerCard([k,e]){const j=JOBS.find(x=>jid(x)===k);const href=j?jobHref(j):(e.u||"#");const ext=!j;const sc=j?matchOf(j).score:null;
  return `<div class="ccard"><a href="${esc(href)}"${ext?' target="_blank" rel="noopener"':""}><b>${esc(e.t||(j&&j.t)||"Job")}</b><span>${esc(e.co||(j&&jobCo(j))||"")}${e.loc?", "+esc(e.loc):""}</span></a><div class="cmeta">${sc!=null?`<span class="cs">${sc}% match</span>`:`<span class="cs off">Ad closed or removed</span>`}${e.at?`<span>${fmtD(e.at)}</span>`:""}</div>${e.n?`<p class="cnote">${esc(e.n)}</p>`:""}${stSelK(k,e.s)}</div>`}
function renderCareer(){const V=$("#v-career");if(!V)return;const all=trackedAll();const by=v=>all.filter(([,e])=>e.s===v).sort((a,b)=>(b[1].at||"").localeCompare(a[1].at||""));
  const cols=[["saved","Saved"],["toapply","To apply"],["applied","Applied"],["interview","Interview"],["chance","Good chance"]];
  const closed=[...by("rejected"),...by("no")];
  const top=[...JOBS].filter(j=>!trk(j)&&!isPoor(j)&&inTarget(j)).sort((a,b)=>matchOf(b).score-matchOf(a).score).slice(0,6);
  const lastRun=(LIVE&&LIVE.runs&&LIVE.runs[0])||null;
  const L=(a)=>a&&a.length?`<ul class="plist">${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"";
  const prompt="Update my Plants Atlas career profile. My new priorities are: ";
  V.innerHTML=`<div class="vhead"><div class="grow"><h1>My career</h1><p>${esc(CAREER.stage)}. ${esc(CAREER.goal)}.</p></div><a class="btn" id="chgprio" href="https://claude.ai/new?q=${enc(prompt)}" target="_blank" rel="noopener">Change my priorities</a></div>
   <div class="kpis">${[["Tracked",all.length],["To apply",by("toapply").length],["Applied",by("applied").length],["Interviews",by("interview").length],["Strong matches waiting",top.filter(j=>matchOf(j).score>=75).length]].map(([l,n])=>`<div class="kpi"><b>${n}</b><span>${l}</span></div>`).join("")}</div>
   ${roadmapSec()}
   <section class="csec"><h2>Best matches you haven't acted on</h2><p class="muted">Top jobs in your target regions with no status yet. Set a status to move them onto your board.</p>
     ${top.length?`<div class="joblist2">${top.map(jobRow).join("")}</div>`:`<div class="empty">Nothing waiting. Say "update now" to Claude to find new jobs.</div>`}</section>
   <section class="csec"><h2>Application board</h2><div class="board">${cols.map(([v,l])=>{const c=by(v);return `<div class="bcol st-${v}"><h3><i></i>${l}<span class="n">${c.length}</span></h3>${c.length?c.map(careerCard).join(""):`<p class="bempty">None yet</p>`}</div>`}).join("")}</div>
     ${closed.length?`<details class="bclosed"><summary>Rejected and not interested <span class="n">${closed.length}</span></summary><div class="board">${closed.map(careerCard).join("")}</div></details>`:""}
     <p class="muted" style="margin-top:10px">Statuses are saved on this device. <button class="btn" id="trksync2">Copy for my other devices</button> then paste it to Claude to show them everywhere.</p></section>
   <div class="cgrid"><section class="csec"><h2>Career profile</h2><p class="muted">What the job search and ranking aim for now${CAREER.updated?` (set ${fmtD(CAREER.updated)})`:""}.</p>
      <h3>Target roles</h3>${L(CAREER.titles)}<h3>Regions</h3>${L(CAREER.regions)}<h3>Salary</h3><p>${esc(CAREER.salary)}</p><h3>Industries</h3>${L(CAREER.industries)}<h3>Leave out</h3>${L(CAREER.exclude)}
      <h3>Priority employers</h3><p>${COMPANIES.filter(c=>c.watch).length+PRIORITY_COS.size>0?`Your watchlist and priority employers rank higher. <a class="xl" href="#companies">See companies</a>`:""}</p>
      <p class="dnote" style="margin-top:12px">${esc(CAREER.next)}</p></section>
    <section class="csec"><h2>Your skills</h2><p class="muted">From your Master CV and experience document. Jobs that mention them rank higher.</p><div class="kws">${CV_SKILLS.map(([l])=>`<span>${esc(l)}</span>`).join("")}</div>
      <h3 style="margin-top:14px">Skills you added</h3><div class="kws mine">${userSkills().map(x=>`<span>${esc(x)}${LOCAL_SKILLS.includes(x)?`<button data-skdel="${esc(x)}" aria-label="Remove ${esc(x)}">×</button>`:""}</span>`).join("")||'<i class="muted" style="font-size:13px">None yet.</i>'}</div>
      <div class="cvrow" style="margin-top:8px"><input id="skadd" placeholder="Add a skill, e.g. SAP PM"><button class="btn" id="skbtn">Add</button></div>
      ${lastRun?`<h3 style="margin-top:18px">Last job search</h3><p class="muted">${fmtD(String(lastRun.at).slice(0,10))}: ${lastRun.added} new job${lastRun.added===1?"":"s"}. ${esc(lastRun.note||"")}</p>`:""}</section></div>`;
  const sb=$("#skbtn"),si=$("#skadd");if(sb){const add=()=>{const v=si.value.trim();if(v&&!userSkills().some(x=>x.toLowerCase()===v.toLowerCase())){LOCAL_SKILLS.push(v);saveSkills()}renderCareer();renderJobs()};sb.onclick=add;si.onkeydown=e=>{if(e.key==="Enter")add()}}
}
const ROADKEY="pa_road_v1";
let ROAD=(()=>{try{const o=JSON.parse(localStorage.getItem(ROADKEY)||"{}");return {done:o.done||{},custom:Array.isArray(o.custom)?o.custom:[]}}catch(e){return {done:{},custom:[]}}})();
const saveRoad=quiet=>{try{localStorage.setItem(ROADKEY,JSON.stringify(ROAD))}catch(e){}if(!quiet&&typeof driveDirty==="function")driveDirty("road")};
function roadSteps(topGap){const a=CMODE==="passive"?[["settle","Pass probation and settle into the new role"],["proj","Lead a capital project end to end in Australia"],["cpeng","Get chartered: CPEng / NER"],["gap","Close your top skill gap"+(topGap?": "+topGap:"")],["senior","Step up to Senior or Lead engineer"],["mgr","Move into engineering or maintenance management"]]
  :[["cv","Tailor your CV to the top skill gaps"],["strong","Apply to every Strong match in your target regions"],["follow","Follow up each application after 7 days"],["iv","Turn applications into interviews"],["land","Land a mechanical or project engineering role in a process plant"],["cpeng","Get chartered: CPEng / NER"]];
  return [...a,...ROAD.custom.map(c=>["c:"+c.id,c.t,1])]}
function roadmapSec(){
  const all=trackedAll();const cnt=a=>all.filter(([,e])=>a.includes(e.s)).length;
  const sent=cnt(["applied","interview","chance","rejected","offer"]),heard=cnt(["interview","chance","offer"]),rej=cnt(["rejected"]);const rate=sent?Math.round(heard/sent*100):0;
  const pool=[...JOBS].filter(j=>!isPoor(j)&&inTarget(j)).sort((a,b)=>matchOf(b).score-matchOf(a).score).slice(0,40);const withTxt=pool.filter(j=>gapOf(j).txt);
  const gaps={};withTxt.forEach(j=>gapOf(j).gap.forEach(x=>gaps[x]=(gaps[x]||0)+1));const gl=Object.entries(gaps).sort((a,b)=>b[1]-a[1]).slice(0,8);
  const good=JOBS.filter(j=>!isPoor(j)&&(matchOf(j).band==="strong"||matchOf(j).band==="good"));
  const tally=(f,list)=>{const o={};good.forEach(j=>{const k=f(j);o[k]=(o[k]||0)+1});return Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,n])=>[(list.find(x=>x[0]===k)||[0,k])[1],n])};
  const inds=tally(catOf,INDUSTRIES),roles=tally(roleOf,ROLES);
  const steps=roadSteps(gl[0]&&gl[0][0]);const doneN=steps.filter(x=>ROAD.done[x[0]]).length;
  const bar=(l,n,max)=>`<div class="dm"><span>${esc(l)}</span><span class="mbar"><i style="width:${max?Math.round(n/max*100):0}%"></i></span><b>${n}</b></div>`;
  return `<section class="csec road"><div class="rhead"><div><h2>Career roadmap</h2><p class="muted">${CMODE==="passive"?"Growth mode: you're settled in a role. Jobs rank toward your next step up (senior, lead and manager roles), and milestones focus on growing your career.":"Job search mode: the roadmap focuses on landing your next role."}</p></div>
   <div class="seg" role="group" aria-label="Career mode"><button data-cmode="active" aria-pressed="${CMODE!=="passive"}">Job search</button><button data-cmode="passive" aria-pressed="${CMODE==="passive"}">Settled in a role</button></div></div>
   <div class="rgrid">
    <div class="rcard"><h3>Where you are now</h3><p>${esc(CAREER.stage)}</p><div class="rstats"><span><b>${sent}</b>applications</span><span><b>${heard}</b>interviews</span><span><b>${rate}%</b>response rate</span><span><b>${rej}</b>rejected</span></div>${VAULT_OK?"":`<p class="muted" style="font-size:12.5px;margin:8px 0 0">Unlock with your PIN to include your Gmail-tracked applications.</p>`}</div>
    <div class="rcard"><h3>Next goal</h3><p>${esc(CAREER.goal)}</p><p class="muted" style="font-size:13.5px;margin:6px 0 0">Target ${esc(CAREER.salary)}<br>${esc((CAREER.titles||[]).slice(0,4).join(" · "))}</p></div>
    <div class="rcard"><h3>Skills to build next</h3>${gl.length?`<p class="muted" style="font-size:13px;margin:0 0 8px">Asked for in your top ${withTxt.length} matching ads but not in your CV.</p>${gl.map(([x,n])=>`<div class="dm"><span>${esc(x)}</span><span class="mbar"><i style="width:${Math.round(n/gl[0][1]*100)}%"></i></span><b>${n}</b><button class="mini" data-skadd="${esc(x)}" title="I already have this">I have it</button></div>`).join("")}`:`<p class="muted">Not enough ad text yet. Gaps appear as updates add job descriptions.</p>`}</div>
    <div class="rcard"><h3>Where the demand is</h3><p class="muted" style="font-size:13px;margin:0 0 8px">Across your ${good.length} Strong and Good matches.</p>${inds.map(([l,n])=>bar(l,n,inds[0][1])).join("")}<h4>Role types</h4>${roles.map(([l,n])=>bar(l,n,roles[0][1])).join("")}</div>
   </div>
   <h3 style="margin-top:18px">Milestones <span class="n">${doneN} of ${steps.length}</span></h3>
   <ul class="miles">${steps.map(([k,t,c])=>`<li${ROAD.done[k]?' class="done"':""}><label><input type="checkbox" data-road="${esc(k)}"${ROAD.done[k]?" checked":""}><span>${esc(t)}</span></label>${c?`<button class="mini" data-roaddel="${esc(k.slice(2))}" aria-label="Remove milestone">×</button>`:""}</li>`).join("")}</ul>
   <div class="cvrow" style="margin-top:8px"><input id="roadadd" placeholder="Add your own milestone"><button class="btn" id="roadbtn">Add</button></div>
   <p class="dnote" style="margin-top:14px">${CMODE==="passive"?"When you're ready to move again, switch back to Job search.":`Got the job? Switch to "Settled in a role", then <a class="xl" href="https://claude.ai/new?q=${enc("I got a new job. Update my Plants Atlas career profile for growth mode. My new role is ")}" target="_blank" rel="noopener">tell Claude about your new role</a> so your profile and priorities update.`} Milestones are saved on this device.</p></section>`}
document.addEventListener("click",e=>{
  const a=e.target.closest("[data-skadd]");if(a){const v=a.dataset.skadd;if(!userSkills().some(x=>x.toLowerCase()===v.toLowerCase())){LOCAL_SKILLS.push(v);saveSkills()}rerenderTrk();return}
  const m=e.target.closest("[data-cmode]");if(m){CMODE=m.dataset.cmode;try{localStorage.setItem(MODEKEY,CMODE)}catch(_){}driveDirty("mode");JOBS.forEach(j=>{delete j._m;delete j._g});rerenderTrk();return}
  const d=e.target.closest("[data-roaddel]");if(d){ROAD.custom=ROAD.custom.filter(c=>c.id!==d.dataset.roaddel);delete ROAD.done["c:"+d.dataset.roaddel];saveRoad();renderCareer();return}
  if(e.target.closest("#roadbtn")){const i=$("#roadadd");const v=i&&i.value.trim();if(v){ROAD.custom.push({id:Date.now().toString(36),t:v.slice(0,140)});saveRoad();renderCareer()}}});
document.addEventListener("change",e=>{const r=e.target.closest("[data-road]");if(!r)return;if(r.checked)ROAD.done[r.dataset.road]=new Date().toISOString().slice(0,10);else delete ROAD.done[r.dataset.road];saveRoad();renderCareer()});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="roadadd"){e.preventDefault();$("#roadbtn").click()}});
function rerenderTrk(){renderJobs();renderCareer();renderCalendar();renderApps();if(current==="detail")renderDetail(curHash())}
function archRow([k,e]){return `<div class="jobwrap arch"><a class="job" href="${esc(e.u||"#")}" target="_blank" rel="noopener"><span class="ring" style="--p:0;--rc:#b4bab6"><b>–</b></span><span><b>${esc(e.t||"Job")}</b><span class="stp st-${e.s}">${stLabel(e.s)}</span><span class="sub">${esc(e.co||"")}${e.loc?", "+esc(e.loc):""}<span class="sumtag">No longer in the job list</span></span>${e.n?`<span class="why"><i>${esc(e.n)}</i></span>`:""}</span><span class="right"><span>${e.at?"Updated "+fmtD(e.at):""}</span></span></a><div class="cvbar">${stSelK(k,e.s)}</div></div>`}
function trkOk(j){const f=jobF.trk||"all";if(f==="all")return true;const t=trk(j);if(f==="active")return !t||!["rejected","no"].includes(t.s);if(f==="tracked")return !!t;if(f==="none")return !t;return !!t&&t.s===f}
function salOk(j){return jobF.sal==="all"||(jobF.sal==="listed"?salaryOf(j)>0:salaryOf(j)>=+jobF.sal*1000)}
const bandOk=j=>{const b=matchOf(j).band;return jobF.band==="all"||(jobF.band==="strong"?b==="strong":jobF.band==="good"?b==="strong"||b==="good":jobF.band==="maybe"?b!=="weak":true)};
function renderJobs(){
  const V=$("#v-jobs");const today=new Date();const ageOk=j=>{if(jobF.age==="all")return true;const dd=(today-new Date(j.d+"T00:00:00"))/864e5;return dd<=+jobF.age};
  const base=[...JOBS].filter(j=>(jobF.type==="all"||(jobF.type==="con")===CONTRACTORS.has(j.co))&&(jobF.lvl==="all"||lvlClass(j.lvl||"")===jobF.lvl)&&(jobF.src==="all"||(j.src||"").toLowerCase()===jobF.src)
    &&(jobF.st==="all"||(jobF.st==="east"?matchOf(j).tier<=3:jobF.st==="vicnsw"?matchOf(j).tier<=2:stateOf(j.loc)===jobF.st))&&ageOk(j)&&trkOk(j)&&salOk(j)&&(jobF.cat==="all"||catOf(j)===jobF.cat)&&(jobF.role==="all"||roleOf(j)===jobF.role)&&(jobF.fit==="all"||!isPoor(j))&&matchOf(j).score>=+jobF.min&&bandOk(j)&&(jobF.life==="all"||(jobF.life==="live"?lifeOf(j)[0]!=="exp":lifeOf(j)[0]===jobF.life))&&(jobF.sum==="all"||(jobF.sum==="yes"?!!(j.sum&&j.sum.req):jobF.sum==="pri"?PRIORITY_COS.has(j.co):true))
    &&(!jobF.q||(j.t+" "+jobCo(j)+" "+j.loc+" "+((j.sum&&j.sum.kw)||[]).join(" ")).toLowerCase().includes(jobF.q)));
  const ch=(grp,val,label,cur)=>`<button class="chip" data-jf="${grp}:${val}" aria-pressed="${cur===val}">${label}</button>`;
  const sel=(id,cur,opts,label)=>`<label class="jsel${cur!==opts[0][0]?" on":""}"><span>${label}</span><select data-js="${id}">${opts.map(([v,l])=>`<option value="${v}"${cur===v?" selected":""}>${l}</option>`).join("")}</select></label>`;
  const byMatch=(a,b)=>matchOf(b).score-matchOf(a).score||matchOf(a).tier-matchOf(b).tier||b.d.localeCompare(a.d);
  const sorts={match:byMatch,new:(a,b)=>b.d.localeCompare(a.d)||byMatch(a,b),sal:(a,b)=>salaryOf(b)-salaryOf(a)||byMatch(a,b),loc:(a,b)=>matchOf(a).tier-matchOf(b).tier||byMatch(a,b),pri:(a,b)=>(PRIORITY_COS.has(b.co)-PRIORITY_COS.has(a.co))||byMatch(a,b)};
  const js=base.sort(sorts[jobF.sort]||byMatch);
  let body;
  const live=new Set(JOBS.map(jid));const arch=(jobF.trk&&!["all","active","none"].includes(jobF.trk))?trackedAll().filter(([k,e])=>!live.has(k)&&(jobF.trk==="tracked"||e.s===jobF.trk)):[];
  if(!js.length&&!arch.length)body=`<div class="empty">No roles match these filters. Clear a filter to see more.</div>`;
  else if(jobF.sort==="loc"){body=TIERS.map(t=>{const g=js.filter(j=>matchOf(j).tier===t.k);if(!g.length)return"";
      return `<section class="tier"><h2><span class="tn">${t.k}</span>${esc(t.l)}<small>${g.length} role${g.length>1?"s":""}</small></h2><div class="joblist2">${g.map(jobRow).join("")}</div></section>`}).join("")}
  else body=`<div class="joblist2">${js.map(jobRow).join("")}</div>`;
  if(arch.length)body+=`<section class="tier"><h2>Tracked jobs no longer listed<small>${arch.length}</small></h2><div class="joblist2">${arch.map(archRow).join("")}</div></section>`;
  const toolbar=`<div class="jtools">${sel("sort",jobF.sort,[["match","Best match first"],["new","Newest first"],["sal","Highest salary first"],["pri","Priority employers first"],["loc","Grouped by location"]],"Sort")}
    ${sel("trk",jobF.trk,[["active","Hide rejected"],["all","All jobs"],["tracked","Any status"],["none","No status yet"],...STATUSES],"My status")}
    ${sel("st",jobF.st,[["all","All states"],["east","Your target areas"],["vicnsw","Sydney 200 km + Melbourne"],["vic","Victoria"],["nsw","NSW"],["qld","Queensland"],["wa","WA"],["other","Other"]],"Location")}
    ${sel("cat",jobF.cat,[["all","All industries"],...INDUSTRIES.map(([k,l])=>[k,`${l} (${JOBS.filter(j=>catOf(j)===k).length})`]).filter(x=>!/\(0\)$/.test(x[1])||x[0]===jobF.cat)],"Industry")}
    ${sel("role",jobF.role,[["all","All roles"],...ROLES.map(([k,l])=>[k,l])],"Role type")}
    ${sel("sal",jobF.sal,[["all","Any salary"],["listed","Salary listed"],["120","$120k and up"],["150","$150k and up"]],"Salary")}
    ${sel("fit",jobF.fit,[["good","Hide poor fits"],["all","Show all"]],"Fit")}
    ${sel("age",jobF.age,[["all","Any time"],["3","Last 3 days"],["7","Last 7 days"],["14","Last 14 days"],["30","Last 30 days"]],"Posted")}
    ${sel("min",jobF.min,[["0","Any match"],["60","60% and up"],["70","70% and up"],["80","80% and up"]],"Match")}
    ${sel("life",jobF.life,[["all","All"],["new","New"],["upd","Updated"],["live","Hide expired"],["exp","Expired"]],"Job status")}
    ${sel("band",jobF.band,[["all","Any band"],["strong","Strong only"],["good","Good or better"],["maybe","Maybe or better"]],"Fit band")}
    ${sel("sum",jobF.sum,[["all","All jobs"],["yes","With summary"],["pri","Priority employers"]],"Show")}
    <span class="jcount">${js.length} of ${JOBS.length}</span></div>`;
  body=toolbar+body;
  V.innerHTML=`<div class="vhead"><div class="grow"><h1>Engineering jobs</h1><p>${JOBS.length} live roles, best matches to your CV first.</p></div>
    <label class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="jq" type="search" placeholder="Search roles, companies, cities" value="${esc(jobF.q)}" aria-label="Search jobs"></label></div>
   <div class="jobs-layout"><aside class="side">
     <div class="trkbox"><h3>My applications <a class="xl" style="font:500 13px var(--body);margin-left:6px" href="#career">Open board</a></h3><div class="chips">${STATUSES.map(([v,l])=>{const n=trackedAll().filter(([,e])=>e.s===v).length;return ch("trk",v,`${l} <span class="n">${n}</span>`,jobF.trk)}).join("")}</div><p class="muted" style="margin:8px 0 6px">Set a status on any job. Statuses and notes are saved on this device. To see them on your phone and work PC, copy them and paste to Claude.</p><button class="btn" id="trksync">Copy for my other devices</button></div>
     <div class="me"><h3>Matched to your CV</h3><p>${esc(PROFILE.summary)}</p><p class="muted" style="margin:6px 0 0">The score weighs your skills found in the job title and ad, role type, sector, seniority, priority and watchlist employers, salary ($140k target scores highest, $120k+ some), and your location priority: Sydney, Wollongong, Nowra and Newcastle first, then Melbourne and Geelong, then Brisbane and SEQ, with Perth secondary. Graduate, FIFO/DIDO, trade, sales, building-services and senior-management roles are marked poor fits. Each job gets a band: Strong (80%+), Good (65%+), Maybe (45%+) or Weak. Open a job to see the full breakdown and a CV gap check.</p></div>
     <div class="skillbox"><h3>Your skills</h3><p class="muted" style="margin:0 0 8px">${CV_SKILLS.length} from your CV${userSkills().length?` and ${userSkills().length} you added`:""}. Jobs that mention them rank higher.</p><a class="btn" href="#career">Manage skills and profile</a></div>
     <div class="cvset"><h3>Your CV project</h3>${CVPROJ?`<p class="muted" style="margin:0 0 6px">CV buttons open your Claude project.</p>`:`<p class="muted" style="margin:0 0 6px">Paste the link to your Claude CV project so the CV buttons open it.</p>`}<div class="cvrow"><input id="cvproj" type="url" placeholder="https://claude.ai/project/…" value="${esc(CVPROJ)}"><button class="btn" id="cvsave">${CVPROJ?"Update":"Save"}</button></div></div>
     <div><h3>Employer</h3><div class="chips">${ch("type","all","All",jobF.type)}${ch("type","own","Owners & developers",jobF.type)}${ch("type","con","Contractors",jobF.type)}</div></div>
     <div><h3>Level</h3><div class="chips">${ch("lvl","all","All levels",jobF.lvl)}${ch("lvl","junior","Junior",jobF.lvl)}${ch("lvl","mid","Mid",jobF.lvl)}${ch("lvl","senior","Senior & lead",jobF.lvl)}${ch("lvl","manager","Manager",jobF.lvl)}</div></div>
     <div><h3>Source</h3><div class="chips">${ch("src","all","All",jobF.src)}${["Seek","Indeed","LinkedIn"].map(s=>{const n=JOBS.filter(j=>j.src===s).length;return n?ch("src",s.toLowerCase(),`${s} <span class="n">${n}</span>`,jobF.src):""}).join("")}</div></div>
     <div><h3>Search Seek</h3><div class="links">${SEEK_SEARCHES.map(([l,u])=>`<a href="${u}" target="_blank" rel="noopener">${l}</a>`).join("")}</div></div>
     <div><h3>Find recruiters</h3><div class="links">
      <a href="https://www.linkedin.com/search/results/people/?keywords=process%20engineering%20recruiter%20Melbourne" target="_blank" rel="noopener">Melbourne process recruiters</a>
      <a href="https://www.linkedin.com/search/results/people/?keywords=process%20engineering%20recruiter%20Sydney" target="_blank" rel="noopener">Sydney process recruiters</a>
      <a href="https://www.linkedin.com/search/results/people/?keywords=SAF%20renewable%20fuels%20talent%20acquisition%20Australia" target="_blank" rel="noopener">Renewable fuels talent teams</a>
</div></div>
   </aside><div>${body}</div></div>`;
  const cs=$("#cvsave");if(cs)cs.onclick=()=>{const v=$("#cvproj").value.trim();if(v&&!/^https:\/\/claude\.ai\/project\//.test(v)){cs.textContent="Use a claude.ai/project link";return}CVPROJ=v;try{localStorage.setItem(CVPKEY,v)}catch(e){}renderJobs()};
  const sb=$("#skbtn"),si=$("#skadd");if(sb){const add=()=>{const v=si.value.trim();if(v&&!userSkills().some(x=>x.toLowerCase()===v.toLowerCase())){LOCAL_SKILLS.push(v);saveSkills()}renderJobs()};sb.onclick=add;si.onkeydown=e=>{if(e.key==="Enter")add()}}
  if(typeof resetJobMk==="function")resetJobMk();
  const qi=$("#jq");qi.oninput=e=>{jobF.q=e.target.value.trim().toLowerCase();const pos=qi.selectionStart;renderJobs();const n=$("#jq");n.focus();n.setSelectionRange(pos,pos)};
}
$("#v-jobs").addEventListener("click",e=>{const d=e.target.closest("[data-skdel]");if(d){LOCAL_SKILLS=LOCAL_SKILLS.filter(x=>x!==d.dataset.skdel);saveSkills();renderJobs();return}const b=e.target.closest("[data-jf]");if(!b)return;const[g,v]=b.dataset.jf.split(":");jobF[g]=v;renderJobs()});
$("#v-jobs").addEventListener("change",e=>{const s=e.target.closest("[data-js]");if(!s)return;jobF[s.dataset.js]=s.value;try{localStorage.setItem("pa_jobf_v1",JSON.stringify({sort:jobF.sort,st:jobF.st,age:jobF.age,min:jobF.min,sum:jobF.sum,trk:jobF.trk,cat:jobF.cat,role:jobF.role,sal:jobF.sal,fit:jobF.fit,band:jobF.band,life:jobF.life}))}catch(_){}renderJobs()});
try{Object.assign(jobF,JSON.parse(localStorage.getItem("pa_jobf_v1")||"{}"))}catch(_){}
document.addEventListener("change",e=>{const s=e.target.closest("[data-trk]");if(!s)return;setTrk(s.dataset.trk,s.value);rerenderTrk()});
document.addEventListener("click",e=>{const b=e.target.closest("[data-trkb]");if(b){const[k,v]=b.dataset.trkb.split(":");setTrk(k,v);rerenderTrk();return}
  const y=e.target.closest("#trksync,#trksync2");if(y){const m={};trackedAll().forEach(([k,x])=>m[k]=x);const t="Save my job tracker to my Plants Atlas app:\n"+JSON.stringify({track:m,skills:LOCAL_SKILLS});try{navigator.clipboard.writeText(t).catch(()=>{})}catch(_){}y.textContent="Copied. Paste it to Claude";setTimeout(()=>y.textContent="Copy for my other devices",3500)}
  const d=e.target.closest("#v-career [data-skdel]");if(d){LOCAL_SKILLS=LOCAL_SKILLS.filter(x=>x!==d.dataset.skdel);saveSkills();renderCareer();renderJobs()}});
document.addEventListener("input",e=>{const a=e.target.closest("[data-trkn]");if(a)setNote(a.dataset.trkn,a.value)});
$("#v-apps").addEventListener("click",e=>{const b=e.target.closest("[data-af]");if(!b)return;appF.s=b.dataset.af;saveAF();renderApps()});
$("#v-calendar").addEventListener("click",e=>{const d=e.target.closest("[data-day]");if(d){e.preventDefault();calGo(d.dataset.day);return}
  const b=e.target.closest("[data-cal]");if(!b)return;if(b.dataset.cal==="today")calGo(ymd(new Date()));else calShift(b.dataset.cal==="next"?1:-1)});
{let sx=null,sy=null;$("#v-calendar").addEventListener("touchstart",e=>{if(!e.target.closest("#cgridm"))return;sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
 $("#v-calendar").addEventListener("touchend",e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)calShift(dx<0?1:-1)},{passive:true})}
