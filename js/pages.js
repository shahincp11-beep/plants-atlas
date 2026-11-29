/* ---------- companies ---------- */
let coF="all";
function renderCompanies(){
  const V=$("#v-companies");
  const grp=c=>CONTRACTORS.has(c.k)?"con":/developer|technology/i.test(c.t)?"dev":"own";
  const list=COMPANIES.filter(c=>coF==="all"||(coF==="watch"?c.watch:grp(c)===coF));
  const ch=(v,l)=>`<button class="chip" data-cf="${v}" aria-pressed="${coF===v}">${l}</button>`;
  V.innerHTML=`<div class="vhead"><div class="grow"><h1>Companies</h1><p>Developers, plant owners and EPC contractors from your research, with the sites they are tied to and the roles they have open.</p><p class="muted" style="margin:4px 0 0">Job alerts set up for <b>${COMPANIES.filter(c=>c.watch&&ALERTS[c.k]).length}</b> of ${COMPANIES.filter(c=>c.watch).length} watchlist companies. Open a company to tick it off.</p></div></div>
   <div class="chips" style="margin-bottom:16px">${ch("all","All")}${ch("watch","Watchlist")}${ch("dev","Developers & technology")}${ch("own","Owners & operators")}${ch("con","EPC & EPCM contractors")}</div>
   <div class="grid">${list.map(c=>{const nm=c.n||coName(c.k);const js=jobsOf([c.k]);const linked=ITEMS.filter(i=>cos(i).includes(c.k));
    const fit=c.tier?`<span class="fit ${/top/i.test(c.tier)?"top":/hiring/i.test(c.tier)?"hire":""}">${esc(c.tier)}</span>`:"";
    return `<article class="co"><div class="co-top">${coAvatar(c.k,nm)}<div><h4><a href="${coHref(c.k)}">${esc(nm)}</a></h4><div class="kind">${esc(c.t)}, ${esc(c.hq)}</div></div></div>${fit}
     <p style="margin:0;color:var(--soft)">${esc(c.f)}</p>
     ${linked.length?`<div class="muted">Sites: ${linked.map(i=>`<a class="xl" href="${siteHref(i)}">${esc(i.n)}</a>`).join(", ")}</div>`:""}
     ${js.length?`<div class="joblist" style="border:0;padding:0">${js.slice(0,3).map(j=>`<a class="mini" href="${jobHref(j)}"><b>${esc(j.t)}</b><span>${esc(j.loc)}, ${fmtD(j.d)}</span></a>`).join("")}${js.length>3?`<span class="muted">and ${js.length-3} more in Jobs</span>`:""}</div>`:""}
     <div class="links"><a href="${coHref(c.k)}" style="border-color:var(--ink)">View company</a></div>${searchLinks(c.k)}</article>`}).join("")}</div>`;
}
$("#v-companies").addEventListener("click",e=>{const b=e.target.closest("[data-cf]");if(b){coF=b.dataset.cf;renderCompanies()}});


/* ---------- detail pages: job, company, site/project ---------- */
const jid=j=>{let h=7;for(const c of (j.u||j.t+j.loc))h=(h*31+c.charCodeAt(0))>>>0;return h.toString(36)};
const jobHref=j=>"#"+aliasOf("job/"+jid(j));
const coHref=k=>"#co/"+enc(k);
const siteHref=it=>"#site/"+it.i;
const coLink=(k,label)=>`<a class="xl" href="${coHref(k)}">${esc(label||coLabel(k))}</a>`;
const BACK_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';
let prevHash="",lastList="jobs";
window.addEventListener("hashchange",e=>{try{prevHash=new URL(e.oldURL).hash}catch(_){prevHash=""}});
function backBtn(fallback,label){return `<button class="dback" type="button" data-back="${fallback}">${BACK_SVG}${esc(label)}</button>`}
document.addEventListener("click",e=>{const b=e.target.closest("[data-back]");if(!b)return;if(prevHash&&prevHash!==location.hash)history.back();else location.hash=b.dataset.back});
const coSites=k=>ITEMS.filter(i=>cos(i).includes(k));
const coNews=k=>{const nm=coLabel(k).replace(/\(.*?\)/g,"").replace(/\b(Australia|Group|Pty|Ltd|Limited)\b/g,"").trim().toLowerCase();if(nm.length<3)return[];return NEWS.filter(n=>(n.h+" "+n.p).toLowerCase().includes(nm))};
function dRowJob(j){const m=matchOf(j);return `<a class="drow" href="${jobHref(j)}"><span style="min-width:0"><b>${esc(j.t)}</b><span>${esc(jobCo(j))}, ${esc(j.loc)}${j.sum?'<span class="sumtag">Summary ready</span>':""}</span></span><span class="r">${m.score}% match<br>${fmtD(j.d)}</span></a>`}
function dRowSite(it){return `<a class="drow" href="${siteHref(it)}"><span style="min-width:0"><b>${esc(it.n)}</b><span>${esc(it.loc)}, ${it.kind==="project"?esc(STAGES[it.sg]||"Project"):esc((PST[it.st]||"")+" plant")}</span></span><span class="r">${it.jobs.length?`${it.jobs.length} job${it.jobs.length>1?"s":""}`:""}</span></a>`}
function secList(title,items,cls){return items&&items.length?`<section class="dsec"><h2>${title}</h2><ul class="dlist ${cls||""}">${items.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></section>`:""}
function renderJobDetail(id){
  const j=JOBS.find(x=>jid(x)===id);const V=$("#v-detail");
  if(!j){V.innerHTML=`${backBtn("#jobs","Jobs")}<div class="empty">This job is no longer listed. It may have closed or been removed in the latest update.</div>`;return}
  const m=matchOf(j),s=j.sum||{},nm=jobCo(j),others=JOBS.filter(x=>x.co===j.co&&x!==j),sites=coSites(j.co),idx=JOBS.indexOf(j);
  V.innerHTML=`${backBtn("#jobs","Jobs")}
   <div class="dhead">${ring(m.score)}<div><h1>${esc(j.t)}</h1><div class="dsub"><span>${miniLogo(j.co)}${coLink(j.co,nm)}</span><span>${esc(j.loc)}</span></div></div></div>
   <div class="dfacts"><span>Status <b>${lifeOf(j)[1]}</b>${j.fs?` (first seen ${fmtD(j.fs)})`:""}</span><span>Level <b>${esc(j.lvl||"Not stated")}</b></span>${s.type?`<span><b>${esc(s.type)}</b></span>`:""}<span class="sal">Salary <b>${esc(s.sal||(j.sum?"Not stated in the ad":"Not known yet"))}</b></span><span>Posted <b>${fmtD(j.d)}</b> on ${esc(j.src||"web")}</span></div>
   <div class="dacts"><a class="btn primary" href="${j.u}" target="_blank" rel="noopener">Open the ad on ${esc(j.src||"the web")}</a><a class="btn" data-cv="cv" data-j="${idx}" href="${cvLink("cv",j)}" target="_blank" rel="noopener">Create CV</a><a class="btn" data-cv="cl" data-j="${idx}" href="${cvLink("cl",j)}" target="_blank" rel="noopener">Cover letter</a><a class="btn" data-cv="cmp" data-j="${idx}" href="${cvLink("cmp",j)}" target="_blank" rel="noopener">Compare with JD</a></div>
   ${(()=>{const k=jid(j),t=trk(j),cur=t?t.s:"";return `<section class="dsec trkd"><h2>Your status</h2><div class="chips">${STATUSES.map(([v,l])=>`<button class="chip st-${v}" data-trkb="${k}:${v}" aria-pressed="${cur===v}">${l}</button>`).join("")}${cur?`<button class="chip" data-trkb="${k}:">Clear</button>`:""}</div>${t&&t.at?`<p class="muted" style="font-size:13px;margin:8px 0 0">Set on ${fmtD(t.at)}</p>`:t&&t.auto?`<p class="muted" style="font-size:13px;margin:8px 0 0">Marked from your Seek application email</p>`:""}<label class="trknote">Your notes<textarea data-trkn="${k}" rows="3" placeholder="Who you spoke to, follow-up dates, interview notes">${esc(((TRACK[k]||TRACK_REMOTE[k]||{}).n)||"")}</textarea></label></section>
   <section class="dsec"><h2>Job ad</h2><p style="margin:0;word-break:break-all"><a class="xl" href="${j.u}" target="_blank" rel="noopener">${esc(j.u)}</a></p><p class="muted" style="font-size:13px;margin:6px 0 0">Industry: ${esc((INDUSTRIES.find(x=>x[0]===catOf(j))||[0,""])[1])} · Role type: ${esc((ROLES.find(x=>x[0]===roleOf(j))||[0,""])[1])}</p></section>`})()}
   ${j.sum?`${s.about?`<section class="dsec"><h2>About the role</h2><p>${esc(s.about)}</p></section>`:""}
     ${secList("Requirements",s.req)}${secList("Duties and responsibilities",s.duties)}
     <section class="dsec"><h2>Benefits</h2>${s.ben&&s.ben.length?`<ul class="dlist ok">${s.ben.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:`<p class="muted" style="font-size:14.5px">No benefits listed in the ad.</p>`}</section>
     ${s.kw&&s.kw.length?`<section class="dsec"><h2>Keywords for your CV</h2><div class="kws">${s.kw.map(k=>`<span>${esc(k)}</span>`).join("")}</div></section>`:""}
     ${s.note?`<section class="dsec"><h2>Good to know</h2><p class="dnote">${esc(s.note)}</p></section>`:""}`
   :`<section class="dsec"><h2>Summary</h2><p class="dnote">There's no summary for this job yet. The automatic update reads the full ad and adds its requirements, duties, benefits, salary and keywords here, starting with your best matches. To read it now, open the ad.</p></section>`}
   ${matchSec(j,m)}${gapSec(j)}
   ${others.length?`<section class="dsec"><h2>More jobs at ${esc(nm)}</h2><div class="drows">${others.slice(0,8).map(dRowJob).join("")}</div></section>`:""}
   ${sites.length?`<section class="dsec"><h2>${esc(nm)} sites and projects</h2><div class="drows">${sites.slice(0,8).map(dRowSite).join("")}</div></section>`:""}`;
}
function renderCoDetail(k){
  const V=$("#v-detail");const c=COMPANIES.find(x=>x.k===k)||{};const nm=c.n||coLabel(k);const js=jobsOf([k]).sort((a,b)=>matchOf(b).score-matchOf(a).score);
  const sites=coSites(k),plants=sites.filter(i=>i.kind==="plant"),projs=sites.filter(i=>i.kind==="project"),news=coNews(k),jj=JOBS.find(x=>x.co===k);
  const kind=c.t?`${c.t}${c.hq?", "+c.hq:""}`:(jj&&jj.sw)?jj.sw:CONTRACTORS.has(k)?"Contractor":"";
  V.innerHTML=`${backBtn("#companies","Companies")}
   <div class="dhead"><span class="dlogo">${coAvatar(k,nm)}</span><div><h1>${esc(nm)}</h1><div class="dsub">${kind?`<span>${esc(kind)}</span>`:""}${c.tier?`<span>${esc(c.tier)}</span>`:""}</div></div></div>
   ${c.f?`<p style="max-width:68ch;margin:0 0 16px">${esc(c.f)}</p>`:""}
   <div class="dfacts"><span><b>${js.length}</b> open job${js.length===1?"":"s"}</span><span><b>${plants.length}</b> plant${plants.length===1?"":"s"}</span><span><b>${projs.length}</b> project${projs.length===1?"":"s"}</span></div>
   ${coFitSec(k,nm,js)}
   <section class="dsec"><h2>Open jobs</h2>${js.length?`<div class="drows">${js.map(dRowJob).join("")}</div>`:`<p class="muted" style="font-size:14.5px">No engineering jobs listed right now. Use the job-board links below to check.</p>`}</section>
   ${sites.length?`<section class="dsec"><h2>Plants and projects</h2><div class="drows">${sites.map(dRowSite).join("")}</div></section>`:""}
   ${news.length?`<section class="dsec"><h2>In the news</h2><div class="drows">${news.slice(0,6).map(n=>`<a class="drow" href="${n.src}" target="_blank" rel="noopener"><span style="min-width:0"><b>${esc(n.h)}</b><span>${esc(n.s)}</span></span><span class="r">${fmtD(n.d)}</span></a>`).join("")}</div></section>`:""}
   <section class="dsec"><h2>Search their jobs</h2>${searchLinks(k)}${(CO[k]||{}).car?"":`<div class="links" style="margin-top:6px"><a href="https://www.google.com/search?q=${enc(nm+" careers jobs Australia")}" target="_blank" rel="noopener">Find their careers page</a></div>`}
     <label class="mtog" style="margin-top:12px"><input type="checkbox" data-alert="${esc(k)}"${ALERTS[k]?" checked":""}> I've set up a job alert for ${esc(nm)}${ALERTS[k]?` (${fmtD(ALERTS[k])})`:""}</label></section>
   <section class="dsec"><h2>Find people at ${esc(nm)}</h2><div class="links">${ROLE_SEARCHES.map(([l,q])=>`<a class="li" href="${liPeople(q+" "+nm)}" target="_blank" rel="noopener">${l}</a>`).join("")}<a href="${liPosts(nm+" hiring engineer")}" target="_blank" rel="noopener">Their hiring posts</a></div></section>`;
}
function renderSiteDetail(i){
  const it=ITEMS[i];const V=$("#v-detail");
  if(!it){V.innerHTML=`${backBtn("#projects","Projects")}<div class="empty">This site isn't in the atlas any more.</div>`;return}
  const owners=cos(it),proj=it.kind==="project";
  const rows=proj?[["Location",it.loc],["Scale",it.cap],["Investment",it.inv],["Timeline",it.tl],["Contractor",it.epc]]:[["Location",it.loc],["Capacity",it.cap],["Feedstock",it.feed]];
  const news=NEWS.filter(n=>{const w=it.n.toLowerCase().replace(/\(.*?\)/g,"").split(/\s+/).filter(x=>x.length>4);return w.length&&w.filter(x=>(n.h+" "+n.p).toLowerCase().includes(x)).length>=Math.min(2,w.length)});
  V.innerHTML=`${backBtn(proj?"#projects":"#industries",proj?"Projects":"Industries")}
   <div style="margin-bottom:8px">${stageTag(it)}</div><h1 style="font:650 clamp(26px,4vw,38px)/1.08 var(--display);letter-spacing:-.035em;margin:0 0 8px">${esc(it.n)}</h1>
   <div class="dsub" style="margin-bottom:14px"><span>${owners.length?owners.map(k=>miniLogo(k)+coLink(k,coName(k))).join(", "):"Owner not stated"}</span></div>
   <div class="tags" style="margin-bottom:18px">${it.cats.map(c=>`<span class="tag" style="--c:${col(c)}"><i class="d"></i>${CATS[c].l}</span>`).join("")}</div>
   <div class="dacts"><button class="btn primary" data-go="${it.i}">Show on map</button>${it.src?`<a class="btn" href="${it.src}" target="_blank" rel="noopener">Read the source</a>`:""}</div>
   <section class="dsec"><h2>Key facts</h2><dl class="facts" style="font-size:14.5px;grid-template-columns:110px minmax(0,1fr);gap:8px 14px">${rows.filter(r=>r[1]&&r[1]!=="—").map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
    ${it.note?`<p style="margin-top:12px">${esc(it.note)}</p>`:""}${it.approx?`<p class="warn">Map position is approximate.</p>`:""}</section>
   <section class="dsec"><h2>Jobs at ${esc(owners.map(coName).join(" and ")||"this site")}</h2>${it.jobs.length?`<div class="drows">${it.jobs.map(dRowJob).join("")}</div>`:`<p class="muted" style="font-size:14.5px">No engineering jobs listed right now.</p>`}</section>
   ${news.length?`<section class="dsec"><h2>In the news</h2><div class="drows">${news.slice(0,5).map(n=>`<a class="drow" href="${n.src}" target="_blank" rel="noopener"><span style="min-width:0"><b>${esc(n.h)}</b><span>${esc(n.s)}</span></span><span class="r">${fmtD(n.d)}</span></a>`).join("")}</div></section>`:""}
   ${owners.map(k=>`<section class="dsec"><h2>Search ${esc(coName(k))} jobs</h2>${searchLinks(k)}</section>`).join("")}`;
}
function renderDetail(h){
  const [kind,raw]=h.split("/");const arg=decodeURIComponent(raw||"");
  if(kind==="job")renderJobDetail(arg);else if(kind==="co")renderCoDetail(arg);else renderSiteDetail(+arg);
}
/* ---------- news ---------- */
function renderNews(){
  const V=$("#v-news");
  V.innerHTML=`<div class="vhead"><div class="grow"><h1>News and updates</h1><p>The project announcements, approvals and setbacks behind the map, newest first.</p></div></div>
   <div class="news-layout"><div class="feed">${NEWS.map(n=>{const d=new Date(n.d+"T00:00:00");return `<article class="story"><time datetime="${n.d}">${d.toLocaleDateString("en-AU",{day:"numeric",month:"short"})}<small>${d.getFullYear()}</small></time>
     <div><span class="tag" style="--c:${col(n.tag)}"><i class="d"></i>${CATS[n.tag].l}</span><h3>${esc(n.h)}</h3><p>${esc(n.p)}</p><a class="src" href="${n.src}" target="_blank" rel="noopener">Read on ${esc(n.s)}</a></div></article>`}).join("")}</div>
   <aside class="watch"><h3>Coming up</h3>${MILESTONES.map(m=>`<div class="ms"><time>${m.w}</time><div><b>${esc(m.h)}</b><span>${esc(m.s)}</span></div></div>`).join("")}
    <p class="muted" style="margin:0">Dates are targets announced by the developers and may move.</p></aside></div>
   <p class="foot">Plant and project data come from operator and government sources, Indeed and LinkedIn listings, and your October 2026 project intelligence notes. Items marked approximate or to verify are unconfirmed. Map imagery © Esri and its data partners.</p>`;
}

/* ---------- People: discover who to approach ---------- */
const PEOPLE=[
 {name:"Sam Edwards",role:"Strategic Talent Acquisition Partner",co:"cleanaway",url:"",why:"Posted the Reliability & Plant Maintenance Supervisor role at the Western Sydney MRF",src:"LinkedIn post",d:"2026-10-29"}
];
const AU_GEO="&geoUrn=%5B%22101452733%22%5D";
const liPeople=q=>"https://www.linkedin.com/search/results/people/?keywords="+enc(q)+AU_GEO;
const liPosts=q=>"https://www.linkedin.com/search/results/content/?keywords="+enc(q)+"&sortBy=%22date_posted%22";
const HIRING_FEEDS=[
 {city:"Melbourne & Victoria",tier:1,q:["mechanical project engineer Melbourne","project engineer process plant Victoria","maintenance planner Melbourne","reliability engineer Victoria"]},
 {city:"Sydney, Wollongong & Newcastle",tier:2,q:["mechanical project engineer Sydney","project engineer Newcastle","maintenance planner Sydney","mechanical engineer Wollongong"]},
 {city:"Brisbane",tier:3,q:["mechanical project engineer Brisbane","maintenance planner Brisbane"]},
 {city:"Perth",tier:4,q:["mechanical project engineer Perth","shutdown planner Perth"]}
];
const SECTOR_FEEDS=[["Refinery and renewable fuels","refinery project engineer Australia"],["Chemical and process plants","chemical plant mechanical engineer Australia"],["Oilseeds and food processing","food processing project engineer Australia"],["Pumps and valves","pumps valves engineer Australia"],["EPCM contractors","EPCM mechanical engineer Australia"]];
const ROLE_SEARCHES=[["Recruiters & HR","talent acquisition"],["Engineering managers","engineering manager"],["Project managers","project manager"],["Maintenance managers","maintenance manager"]];
let peopleSeg="find";
function personCard(p){const nm=coLabel(p.co);const j=bestJob(p.co);
  return `<article class="ct"><div class="co-top"><span class="avatar person" style="--c:${coColor(p.co||p.name)}">${initials(p.name)}${miniLogo(p.co)}</span><div style="min-width:0"><h4>${esc(p.name)}</h4><div class="kind">${esc(p.role||"")}${p.role?", ":""}${p.co?coLink(p.co,nm):esc(nm)}</div></div></div>
   ${p.why?`<p class="muted" style="margin:0">${esc(p.why)}</p>`:""}
   ${j?`<span class="hiring" style="align-self:flex-start">${esc(nm)} has ${JOBS.filter(x=>x.co===p.co).length} open role(s), best ${matchOf(j).score}%</span>`:""}
   <div class="links"><a class="li" href="${p.url||liPeople(p.name+" "+nm)}" target="_blank" rel="noopener">${p.url?"Open LinkedIn profile":"Open on LinkedIn"}</a><a href="${liPosts(p.name+" hiring")}" target="_blank" rel="noopener">Their recent posts</a>
   ${CONTACTS.some(c=>normName(c.name)===normName(p.name))?'<span class="cs" style="--sc:#16a34a">In your contacts</span>':`<button class="linkbtn" data-trackp="${esc(p.name)}">Track this person</button>`}</div></article>`}
function renderFind(){
  const emps=[...new Set(JOBS.map(j=>j.co))].map(k=>({k,best:bestJob(k),n:JOBS.filter(j=>j.co===k).length})).sort((a,b)=>matchOf(a.best).tier-matchOf(b.best).tier||matchOf(b.best).score-matchOf(a.best).score).slice(0,30);
  return `<section><h2 class="section-title" style="margin-top:0">Who's hiring right now</h2>
   <p class="muted" style="margin:0 0 12px">Each card opens LinkedIn's newest posts for that search, so you see who posted a job in the last few days. Follow the people behind relevant posts, then message them.</p>
   <div class="feeds">${HIRING_FEEDS.map(f=>`<div class="feed-card"><div class="fc-h"><span class="tn">${f.tier}</span><b>${esc(f.city)}</b></div><div class="links">${f.q.map(q=>`<a class="li" href="${liPosts("hiring "+q)}" target="_blank" rel="noopener">${esc(q.replace(/ (Melbourne|Victoria|Sydney|Newcastle|Wollongong|Brisbane|Perth)$/,""))}</a>`).join("")}</div></div>`).join("")}
    <div class="feed-card"><div class="fc-h"><b>By industry</b></div><div class="links">${SECTOR_FEEDS.map(([l,q])=>`<a class="li" href="${liPosts("hiring "+q)}" target="_blank" rel="noopener">${esc(l)}</a>`).join("")}</div></div></div></section>
  <section><h2 class="section-title">Named contacts <small class="muted">${PEOPLE.length}</small></h2>
   <p class="muted" style="margin:0 0 12px">People confirmed from job ads and posts as hiring for roles like yours. New names are added automatically when an ad names its recruiter or hiring manager.</p>
   <div class="grid">${PEOPLE.map(personCard).join("")}</div></section>
  <section><h2 class="section-title">Right person at each employer</h2>
   <p class="muted" style="margin:0 0 12px">Ordered by your best job match. Each button opens LinkedIn showing that company's people in Australia.</p>
   <div class="emps two">${emps.map(e=>{const nm=coLabel(e.k);const m=matchOf(e.best);return `<div class="emp"><div class="emp-h">${coAvatar(e.k,nm,"sm")}<div style="min-width:0"><b><a class="xl" href="${coHref(e.k)}">${esc(nm)}</a></b><span class="muted">${e.n} role${e.n>1?"s":""}, best ${m.score}% (${esc(e.best.loc)})</span></div></div>
    <div class="links">${ROLE_SEARCHES.map(([l,q])=>`<a class="li" href="${liPeople(q+" "+nm)}" target="_blank" rel="noopener">${l}</a>`).join("")}<a href="${liPosts(nm+" hiring engineer")}" target="_blank" rel="noopener">Their hiring posts</a><button class="linkbtn" data-addco="${e.k}">Save a person</button></div></div>`}).join("")}</div></section>`;
}

/* ---------- contacts tracker (stored on this device) ---------- */
const CKEY="pa_contacts_v1";
const WITHDRAW_DAYS=14, RETRY_DAYS=21;
const SEED_CONTACTS=[{id:"seed-sam",name:"Sam Edwards",title:"Strategic Talent Acquisition Partner",co:"cleanaway",url:"",follow:false,req:"none",reqDate:"",wdDate:"",note:"Posted the Western Sydney MRF Reliability & Plant Maintenance Supervisor role"}];
function loadContacts(){try{const s=localStorage.getItem(CKEY);if(s)return JSON.parse(s)}catch(e){}return SEED_CONTACTS.map(c=>({...c}))}
let CONTACTS=loadContacts();
function saveContacts(quiet){try{localStorage.setItem(CKEY,JSON.stringify(CONTACTS))}catch(e){}if(!quiet&&typeof driveDirty==="function")driveDirty("contacts")}
const today=()=>new Date().toISOString().slice(0,10);
const daysSince=d=>d?Math.floor((Date.now()-new Date(d+"T00:00:00").getTime())/864e5):0;
const first=n=>(n||"").trim().split(/\s+/)[0]||"there";
const coLabel=k=>{const j=JOBS.find(x=>x.co===k&&x.cn);return (j&&j.cn)||coName(k)};
function liSearch(q){return "https://www.linkedin.com/search/results/people/?keywords="+enc(q)}
function profileLink(c){return c.url||liSearch(c.name+" "+coLabel(c.co))}
function bestJob(k){return JOBS.filter(j=>j.co===k).sort((a,b)=>matchOf(a).tier-matchOf(b).tier||matchOf(b).score-matchOf(a).score)[0]}
function connectNote(c){return `Hi ${first(c.name)}, I'm a Mechanical Project Engineer (Engineers Australia PEng) with 10+ years in refinery and process plant capex: piping installation (ASME B31.3 / AS4041), commissioning, CMMS and shutdown planning. I'm keen on opportunities at ${coLabel(c.co)} and would like to connect. Thanks, Shahin`}
function applyMsg(c){const j=bestJob(c.co);return `Hi ${first(c.name)},\n\nI've just applied for the ${j?j.t:"engineering"} role at ${coLabel(c.co)}${j?` (${j.loc})`:""}. I'm a Mechanical Project Engineer (PEng) with 10+ years delivering brownfield capex in refineries and process plants: equipment and piping installation to ASME B31.3 and AS4041, P&ID and drawing review, pressure/vacuum testing and commissioning support, plus building CMMS, maintenance and shutdown planning.\n\nI'd really value a short chat about the role or the team's upcoming projects.\n\nKind regards,\nShahin C P\n+61 489 206 909 | shahincp11@gmail.com`}
function todoOf(c){
  if(c.req==="pending"&&daysSince(c.reqDate)>=WITHDRAW_DAYS)return {k:"withdraw",t:`Withdraw your request to ${c.name}`,s:`Sent ${daysSince(c.reqDate)} days ago with no reply. Withdraw it on LinkedIn, then tap Withdrawn.`};
  if(c.req==="withdrawn"&&daysSince(c.wdDate)>=RETRY_DAYS)return {k:"retry",t:`Try ${c.name} again`,s:`It's been ${daysSince(c.wdDate)} days since you withdrew. Follow them and send a fresh request.`};
  if(c.req==="none")return {k:"connect",t:`Connect with ${c.name}`,s:`${coLabel(c.co)}. Follow first, then send a request with the note below.`};
  if(c.req==="connected"&&JOBS.some(j=>j.co===c.co))return {k:"message",t:`Message ${c.name} about a role`,s:`${coLabel(c.co)} has ${JOBS.filter(j=>j.co===c.co).length} open role(s). Apply, then send the message below.`};
  return null;
}
function statusChip(c){
  const m={none:["Not connected","#94a3b8"],pending:[`Request sent ${daysSince(c.reqDate)}d ago`,"#d97706"],connected:["Connected","#16a34a"],withdrawn:[`Withdrawn ${daysSince(c.wdDate)}d ago`,"#ef4444"]}[c.req]||["",""];
  return `<span class="cs" style="--sc:${m[1]}">${m[0]}</span>${c.follow?'<span class="cs" style="--sc:#2a5bd7">Following</span>':""}`;
}
function contactCard(c){
  return `<article class="ct" data-id="${c.id}">
   <div class="co-top"><span class="avatar person" style="--c:${coColor(c.co)}">${initials(c.name)}${miniLogo(c.co)}</span><div style="min-width:0"><h4>${esc(c.name)}</h4><div class="kind">${esc(c.title||"")}${c.title?", ":""}${esc(coLabel(c.co))}</div></div></div>
   <div class="tags">${statusChip(c)}</div>
   ${c.note?`<p class="muted" style="margin:0">${esc(c.note)}</p>`:""}
   <div class="links"><a href="${profileLink(c)}" target="_blank" rel="noopener">${c.url?"Open LinkedIn profile":"Find on LinkedIn"}</a></div>
   <div class="acts">
     <button class="btn" data-act="follow">${c.follow?"Not following":"I followed"}</button>
     ${c.req==="none"||c.req==="withdrawn"?'<button class="btn" data-act="sent">Request sent</button>':""}
     ${c.req==="pending"?'<button class="btn" data-act="accepted">Accepted</button><button class="btn" data-act="withdrawn">Withdrawn</button>':""}
     ${c.req==="connected"?'<button class="btn" data-act="reset">Not connected</button>':""}
     <button class="btn" data-act="copynote">Copy connect note</button>
     <button class="btn" data-act="copymsg">Copy job message</button>
     <button class="btn ghost" data-act="remove">Remove</button>
   </div></article>`;
}
let addOpen=false;
function renderContacts(){
  const V=$("#v-contacts");
  const todos=[...CONTACTS.map(c=>[c,todoOf(c)]).filter(x=>x[1]),...liTodos()].sort((a,b)=>["withdraw","retry","message","connect"].indexOf(a[1].k)-["withdraw","retry","message","connect"].indexOf(b[1].k));
  const emps=[...new Set(JOBS.map(j=>j.co))].map(k=>({k,best:bestJob(k),n:JOBS.filter(j=>j.co===k).length})).sort((a,b)=>matchOf(a.best).tier-matchOf(b.best).tier||matchOf(b.best).score-matchOf(a.best).score).slice(0,30);
  if(peopleSeg==="find"){V.innerHTML=`<div class="vhead"><div class="grow"><h1>People</h1><p>The recruiters, engineering managers and project managers to approach at the employers hiring for your roles. Every link opens their LinkedIn.</p></div></div><div class="seg wide" role="tablist"><button aria-pressed="${peopleSeg==="find"}" data-seg="find">Find people</button><button aria-pressed="${peopleSeg==="mine"}" data-seg="mine">My contacts (${CONTACTS.length})</button></div>${renderFind()}`;return}
  V.innerHTML=`<div class="vhead"><div class="grow"><h1>People</h1><p>The people you're tracking. The app tells you when to follow up, message, withdraw a stale request (after ${WITHDRAW_DAYS} days) and try again (${RETRY_DAYS} days later). Saved on this phone.</p></div></div><div class="seg wide" role="tablist"><button aria-pressed="${peopleSeg==="find"}" data-seg="find">Find people</button><button aria-pressed="${peopleSeg==="mine"}" data-seg="mine">My contacts (${CONTACTS.length})</button></div>
  <div class="contacts-layout"><div>
   ${liPanel()}<section class="todo"><h2>To do</h2>${todos.length?todos.map(([c,t])=>`<div class="td td-${t.k}"><b>${esc(t.t)}</b><span>${esc(t.s)}</span><div class="links"><a href="${profileLink(c)}" target="_blank" rel="noopener">Open on LinkedIn</a></div></div>`).join(""):`<p class="muted" style="margin:0">Nothing due. Add people from the employer list to start.</p>`}</section>
   <h2 class="section-title">Your people <small class="muted">${CONTACTS.length}</small></h2>
   <div class="grid">${CONTACTS.map(contactCard).join("")||'<div class="empty">No contacts yet. Use "Find a recruiter" on any employer, then save the person here.</div>'}</div>
   <div style="margin-top:14px"><button class="btn primary" id="addbtn">${addOpen?"Close":"Add a contact"}</button></div>
   ${addOpen?`<form class="addform" id="addform">
     <label>Name<input id="f-name" required placeholder="e.g. Sam Edwards"></label>
     <label>Job title<input id="f-title" placeholder="e.g. Talent Acquisition Partner"></label>
     <label>Company<select id="f-co">${emps.map(e=>`<option value="${e.k}">${esc(coLabel(e.k))}</option>`).join("")}<option value="other">Other</option></select></label>
     <label>Other company name<input id="f-other" placeholder="Only if Other"></label>
     <label>LinkedIn profile link<input id="f-url" type="url" placeholder="https://www.linkedin.com/in/…"></label>
     <button class="btn primary" type="submit">Save contact</button></form>`:""}
  </div>
  <aside>${knownPanel()||`<div class="empty">Import your LinkedIn data to see people you already know at your target employers.</div>`}



  </aside></div>`;
  const ab=$("#addbtn");if(ab)ab.onclick=()=>{addOpen=!addOpen;renderContacts()};
  const f=$("#addform");if(f)f.onsubmit=e=>{e.preventDefault();let co=$("#f-co").value;const other=$("#f-other").value.trim();
    if(co==="other"){co=other?other.toLowerCase().replace(/[^a-z0-9]+/g,""):"other";if(other)JOBS.find(j=>j.co===co)||(CO[co]={n:other})}
    const url=$("#f-url").value.trim();
    CONTACTS.unshift({id:"c"+Date.now(),name:$("#f-name").value.trim(),title:$("#f-title").value.trim(),co,url:/linkedin\.com\//i.test(url)?url:"",follow:false,req:"none",reqDate:"",wdDate:"",note:""});
    saveContacts();addOpen=false;renderContacts();updateBadge()};
}
function copyText(t,btn){const done=()=>{const o=btn.textContent;btn.textContent="Copied";setTimeout(()=>btn.textContent=o,1500)};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done).catch(()=>fallbackCopy(t,done))}else fallbackCopy(t,done)}
function fallbackCopy(t,done){const ta=document.createElement("textarea");ta.value=t;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done()}catch(e){}ta.remove()}
$("#v-contacts").addEventListener("click",e=>{
  const sg=e.target.closest("[data-seg]");if(sg){peopleSeg=sg.dataset.seg;renderContacts();return}
  const tp=e.target.closest("[data-trackp]");if(tp){const p=PEOPLE.find(x=>x.name===tp.dataset.trackp);if(p){CONTACTS.unshift({id:"c"+Date.now(),name:p.name,title:p.role,co:p.co,url:p.url||"",follow:false,req:"none",reqDate:"",wdDate:"",note:p.why||""});saveContacts();renderContacts();updateBadge()}return}
  const ac=e.target.closest("[data-addco]");if(ac){peopleSeg="mine";addOpen=true;renderContacts();const s=$("#f-co");if(s)s.value=ac.dataset.addco;$("#addform").scrollIntoView({behavior:"smooth",block:"center"});return}
  const b=e.target.closest("[data-act]");if(!b)return;const card=b.closest("[data-id]");const c=CONTACTS.find(x=>x.id===card.dataset.id);if(!c)return;
  const a=b.dataset.act;
  if(a==="copynote")return copyText(connectNote(c),b);
  if(a==="copymsg")return copyText(applyMsg(c),b);
  if(a==="follow")c.follow=!c.follow;
  if(a==="sent"){c.req="pending";c.reqDate=today();c.follow=true}
  if(a==="accepted")c.req="connected";
  if(a==="withdrawn"){c.req="withdrawn";c.wdDate=today()}
  if(a==="reset")c.req="none";
  if(a==="remove"){if(b.dataset.confirm!=="1"){b.dataset.confirm="1";b.textContent="Tap again to remove";return}CONTACTS=CONTACTS.filter(x=>x!==c)}
  saveContacts();renderContacts();updateBadge();
});
function updateBadge(){const n=CONTACTS.map(todoOf).filter(t=>t&&(t.k==="withdraw"||t.k==="retry"||t.k==="message")).length+(typeof liTodos==="function"?liTodos().filter(x=>x[1].k!=="connect").length:0);
  document.querySelectorAll('[data-v="contacts"]').forEach(a=>{let s=a.querySelector(".badge");if(n){if(!s){s=document.createElement("span");s.className="badge";a.appendChild(s)}s.textContent=n}else if(s)s.remove()})}

/* ---------- LinkedIn data-export import (stays on this device) ---------- */
const LKEY="pa_li_v1", LI_REFRESH_DAYS=14;
function loadLI(){try{const s=localStorage.getItem(LKEY);if(s)return JSON.parse(s)}catch(e){}return null}
let LI=loadLI();
function saveLI(){try{localStorage.setItem(LKEY,JSON.stringify(LI))}catch(e){}}
const normUrl=u=>(u||"").toLowerCase().replace(/^https?:\/\/(www\.|[a-z]{2}\.)?/,"").replace(/[?#].*$/,"").replace(/\/+$/,"");
const normName=n=>(n||"").toLowerCase().replace(/\s+/g," ").trim();
function parseCSV(text){
  const rows=[];let row=[],f="",q=false;
  for(let i=0;i<text.length;i++){const ch=text[i];
    if(q){if(ch==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=ch}
    else if(ch==='"')q=true;else if(ch===","){row.push(f);f=""}
    else if(ch==="\n"||ch==="\r"){if(ch==="\r"&&text[i+1]==="\n")i++;row.push(f);rows.push(row);row=[];f=""}
    else f+=ch}
  if(f||row.length){row.push(f);rows.push(row)}
  return rows.filter(r=>r.some(c=>c.trim()));
}
function tableFrom(text,mustHave){const rows=parseCSV(text);const h=rows.findIndex(r=>mustHave.every(k=>r.some(c=>c.trim().toLowerCase()===k)));if(h<0)return null;
  const head=rows[h].map(c=>c.trim().toLowerCase());return rows.slice(h+1).map(r=>Object.fromEntries(head.map((k,i)=>[k,(r[i]||"").trim()])))}
const MON={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
function liDate(s){if(!s)return "";let m=s.match(/(\d{1,2})\s+([A-Za-z]{3})\w*\s+(\d{4})/);if(m)return `${m[3]}-${String(MON[m[2].toLowerCase()]||1).padStart(2,"0")}-${m[1].padStart(2,"0")}`;
  m=s.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);if(m){const y=m[3].length===2?"20"+m[3]:m[3];return `${y}-${m[1].padStart(2,"0")}-${m[2].padStart(2,"0")}`}
  m=s.match(/(\d{4})-(\d{2})-(\d{2})/);return m?m[0]:""}
async function readExport(files){
  const texts=[];
  for(const file of files){
    if(/\.zip$/i.test(file.name)||file.type.includes("zip")){
      if(typeof JSZip==="undefined")await new Promise((res,rej)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";s.onload=res;s.onerror=()=>rej(new Error("zip"));document.head.appendChild(s)});
      const z=await JSZip.loadAsync(file);
      for(const name of Object.keys(z.files)){if(/(^|\/)(connections|invitations)\.csv$/i.test(name))texts.push([name,await z.files[name].async("string")])}
    } else texts.push([file.name,await file.text()]);
  }
  let conns=null,invs=null;
  for(const [name,t] of texts){
    const c=tableFrom(t,["first name","last name"]);if(c&&(/connection/i.test(name)||(c[0]&&("connected on" in c[0]))))conns=c;
    const iv=tableFrom(t,["from","to"]);if(iv&&iv[0]&&("direction" in iv[0]||"sent at" in iv[0]))invs=iv;
  }
  return {conns,invs};
}
function applyLI(){
  if(!LI)return {connected:0,pending:0,closed:0};
  const byUrl=new Map(),byName=new Map();LI.connections.forEach(c=>{if(c.url)byUrl.set(normUrl(c.url),c);byName.set(normName(c.name),c)});
  const invByUrl=new Map(),invByName=new Map();LI.invites.forEach(i=>{if(i.url)invByUrl.set(normUrl(i.url),i);invByName.set(normName(i.name),i)});
  let connected=0,pending=0,closed=0;
  CONTACTS.forEach(ct=>{
    const k=normUrl(ct.url),n=normName(ct.name);
    const con=(k&&byUrl.get(k))||byName.get(n);
    const inv=(k&&invByUrl.get(k))||invByName.get(n);
    if(con){if(ct.req!=="connected")connected++;ct.req="connected";ct.follow=true;if(!ct.url&&con.url)ct.url=con.url;if(!ct.title&&con.position)ct.title=con.position}
    else if(inv){if(ct.req!=="pending")pending++;ct.req="pending";ct.reqDate=inv.date||ct.reqDate||today();ct.follow=true;if(!ct.url&&inv.url)ct.url=inv.url}
    else if(ct.req==="pending"){ct.req="withdrawn";ct.wdDate=today();closed++}
  });
  saveContacts();return {connected,pending,closed};
}
function liTodos(){
  const out=[];
  if(!LI)out.push([{name:"LinkedIn",url:"https://www.linkedin.com/mypreferences/d/download-my-data",co:""},{k:"connect",t:"Import your LinkedIn data",s:"So the app knows who you're connected with and which requests are waiting. Steps are in the LinkedIn sync box."}]);
  else{
    if(daysSince(LI.importedAt)>=LI_REFRESH_DAYS)out.push([{name:"LinkedIn",url:"https://www.linkedin.com/mypreferences/d/download-my-data",co:""},{k:"retry",t:"Refresh your LinkedIn import",s:`Last imported ${daysSince(LI.importedAt)} days ago. Download a new copy and import it.`}]);
    const tracked=new Set(CONTACTS.map(c=>normName(c.name)));
    LI.invites.filter(i=>i.date&&daysSince(i.date)>=WITHDRAW_DAYS&&!tracked.has(normName(i.name))).slice(0,15)
      .forEach(i=>out.push([{name:i.name,url:i.url,co:""},{k:"withdraw",t:`Withdraw your request to ${i.name}`,s:`Pending for ${daysSince(i.date)} days. Withdraw it on LinkedIn (My Network → Manage → Sent).`}]));
  }
  return out;
}
function targetMatch(company){const c=(company||"").toLowerCase();if(!c)return null;
  const emps=[...new Set(JOBS.map(j=>j.co))].concat(COMPANIES.map(x=>x.k));
  for(const k of emps){const nm=coLabel(k).toLowerCase().replace(/\(.*?\)/g,"").replace(/\b(australia|group|pty|ltd|limited|energy|engineering)\b/g,"").trim();const w=nm.split(/\s+/)[0];if(w&&w.length>=3&&(c.includes(nm)||c.split(/[^a-z0-9&]+/).includes(w)))return k}
  return null}
function knownAtTargets(){if(!LI)return [];const have=new Set(CONTACTS.map(c=>normName(c.name)));
  return LI.connections.map(c=>({...c,k:targetMatch(c.company)})).filter(c=>c.k&&!have.has(normName(c.name)))
    .sort((a,b)=>{const ba=bestJob(a.k),bb=bestJob(b.k);return (ba?matchOf(ba).tier:9)-(bb?matchOf(bb).tier:9)})}
function liPanel(){
  const st=LI?`Last import ${new Date(LI.importedAt+"T00:00:00").toLocaleDateString("en-AU",{day:"numeric",month:"short"})}: ${LI.connections.length} connections, ${LI.invites.length} pending requests.`:"Not imported yet.";
  return `<section class="lisync"><div class="lisync-h"><h2>LinkedIn sync</h2><span class="muted">${esc(st)}</span></div>
   <ol><li>On LinkedIn: <b>Me → Settings &amp; Privacy → Data privacy → Get a copy of your data</b>.</li><li>Choose <b>Want something in particular?</b> and tick <b>Connections</b> and <b>Invitations</b>, then <b>Request archive</b>.</li><li>Open LinkedIn's email, download the file, then tap <b>Import from LinkedIn</b> below and pick it (the .zip, or the two .csv files).</li></ol>
   <div class="acts"><label class="btn primary filebtn">Import from LinkedIn<input id="lifile" type="file" accept=".zip,.csv,application/zip,text/csv" multiple></label><a class="btn" href="https://www.linkedin.com/mypreferences/d/download-my-data" target="_blank" rel="noopener">Open LinkedIn data download</a></div>
   <p class="muted" id="liresult" style="margin:0">${esc(window._liMsg||"")}</p></section>`;
}
function knownPanel(){const k=knownAtTargets();if(!k.length)return "";
  return `<h2 class="section-title" style="margin-top:0">People you already know <small class="muted">${k.length}</small></h2><p class="muted" style="margin:0 0 10px">Your LinkedIn connections at employers with open roles. Save them to track and message.</p>
   <div class="emps" style="margin-bottom:22px">${k.slice(0,25).map((c,i)=>`<div class="emp"><div class="emp-h"><span class="avatar sm person" style="--c:${coColor(c.k)}">${initials(c.name)}${miniLogo(c.k)}</span><div style="min-width:0"><b>${esc(c.name)}</b><span class="muted">${esc(c.position||"")}${c.position?", ":""}${esc(c.company)}</span></div></div><div class="links">${c.url?`<a href="${c.url}" target="_blank" rel="noopener">Profile</a>`:""}<button class="linkbtn" data-savekn="${i}">Save as contact</button></div></div>`).join("")}</div>`}
$("#v-contacts").addEventListener("change",async e=>{
  if(e.target.id!=="lifile"||!e.target.files.length)return;
  window._liMsg="Reading your LinkedIn file…";const r=$("#liresult");if(r)r.textContent=window._liMsg;
  try{
    const {conns,invs}=await readExport([...e.target.files]);
    if(!conns&&!invs){window._liMsg="That file doesn't contain Connections.csv or Invitations.csv. Pick the file LinkedIn emailed you.";renderContacts();return}
    const prev=LI||{connections:[],invites:[]};
    LI={importedAt:today(),
      connections:conns?conns.map(c=>({name:`${c["first name"]||""} ${c["last name"]||""}`.trim(),url:c.url||"",company:c.company||"",position:c.position||"",date:liDate(c["connected on"])})).filter(c=>c.name):prev.connections,
      invites:invs?invs.filter(i=>/out/i.test(i.direction||"OUTGOING")).map(i=>({name:i.to||"",url:i.inviteeprofileurl||"",date:liDate(i["sent at"])})).filter(i=>i.name):prev.invites};
    saveLI();const s=applyLI();
    window._liMsg=`Imported ${LI.connections.length} connections and ${LI.invites.length} pending requests. Updated: ${s.connected} newly connected, ${s.pending} pending, ${s.closed} requests no longer pending.`;
  }catch(err){window._liMsg="Couldn't read that file. Try the two .csv files from inside the download instead."}
  renderContacts();updateBadge();
});
$("#v-contacts").addEventListener("click",e=>{const b=e.target.closest("[data-savekn]");if(!b)return;const c=knownAtTargets()[+b.dataset.savekn];if(!c)return;
  CONTACTS.unshift({id:"c"+Date.now(),name:c.name,title:c.position,co:c.k,url:c.url,follow:true,req:"connected",reqDate:"",wdDate:"",note:"Already a LinkedIn connection"});saveContacts();renderContacts();updateBadge()});
