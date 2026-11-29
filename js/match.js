/* ---------- jobs ---------- */
/* ---------- CV matching (Shahin C P) ---------- */
const PROFILE={name:"Shahin",summary:"Mechanical engineer, 10+ years in industrial process plants: edible oil refining, solvent extraction, oilseed processing, biodiesel, renewable fuels, ethanol and oleochemicals. Leading mechanical project engineering on a 180 TPD bleaching and deodorising refinery expansion at CMP Oilseeds, and built the site's MaintainX CMMS from scratch. Owner's engineer on a 2,300 to 5,000 TPD solvent extraction expansion and a 3,000 TPD greenfield plant (Saudi Arabia); EPCM project engineer from FEED to execution (India). AS 4041 / ASME B31.3, HAZOP, MOC. Engineers Australia Professional Engineer (Mechanical) assessment; Australian PR; open to relocate."};
const TITLE_FIT=[
 [/mechanical project engineer|project mechanical engineer|senior mechanical project/i,34,"Mechanical project role"],
 [/(senior|lead).*(mechanical|project) engineer|project engineers?\b.*(lead|senior)/i,32,"Senior project / mechanical role"],
 [/maintenance plann|planning lead|shutdown plann|turnaround|cmms|asset (engineer|management)|maintenance systems/i,31,"Maintenance planning, CMMS and shutdowns"],
 [/piping/i,31,"Piping, ASME B31.3 / AS4041"],
 [/project engineer|capital project/i,30,"Project engineering role"],
 [/commissioning/i,30,"Commissioning role"],
 [/installation|construction engineer|brownfield|site engineer/i,30,"Installation and brownfield work"],
 [/mechanical engineer/i,28,"Mechanical engineering role"],
 [/maintenance engineer|plant engineer/i,27,"Plant maintenance engineering"],
 [/reliability/i,30,"Reliability role"],
 [/integrity engineer|rotating equipment|static equipment|equipment engineer|mechanical lead/i,28,"Equipment and integrity engineering"],
 [/package engineer|interface engineer/i,28,"Package and interface engineering"],
 [/utilit(y|ies) engineer|improvement engineer|process plant engineer/i,24,"Plant utilities and improvement"],
 [/maintenance coordinator|engineering coordinator|maintenance (team )?lead|maintenance superintendent/i,22,"Maintenance coordination"],
 [/planning engineer|project control|project planner|senior planner|scheduler|wbs/i,26,"Project planning and scheduling"],
 [/planner/i,22,"Planning role"],
 [/engineering coordinator|document control|design review|drawing/i,20,"Drawing and document review"],
 [/process engineer/i,18,"Process engineering role"],
 [/maintenance (supervisor)|plant maintenance|mechanical supervisor|inspection|condition monitoring/i,18,"Plant maintenance leadership"],
 [/design engineer/i,20,"Mechanical design and drawings"],
 [/supervisor|superintendent/i,12,"Site supervision"],
 [/manager/i,12,"Management role"],
 [/e&i|electrical|instrument/i,4,"Electrical / instrumentation"],
 [/civil|scheduling engineer|software|devsecops|developer|hvac/i,2,"Outside your discipline"]
];
const SECTOR_FIT={graincorp:[25,"Oilseeds, your core sector"],cargill:[25,"Oilseeds, your core sector"],manildra:[24,"Ethanol and oilseeds"],wilmar:[20,"Sugar and ethanol"],aoh:[25,"Oilseeds, your core sector"],
 ampol:[22,"Refinery and renewable fuels"],viva:[22,"Refinery and renewable fuels"],jetzero:[24,"SAF and ethanol"],licella:[20,"Renewable fuels"],wildfire:[20,"Renewable fuels"],hamr:[20,"Renewable fuels"],bp:[20,"Renewable fuels"],
 worley:[20,"EPCM like your De Smet role"],lycopodium:[20,"EPCM process plants"],monadelphous:[17,"SMP construction and shutdowns"],clough:[17,"Process plant EPC"],wood:[17,"Refinery maintenance and EPCM"],
 orica:[17,"Chemical process plant"],nufarm:[18,"Chemical process plant"],ixom:[17,"Chemical process plant"],coogee:[17,"Chemical process plant"],perdaman:[19,"New process plant start-up"],dyno:[14,"Chemical process plant"],csbp:[17,"Chemical process plant"],
 santos:[12,"Oil and gas"],woodside:[12,"Oil and gas"],chevron:[12,"Oil and gas"],inpex:[12,"Oil and gas"],cleanaway:[14,"Waste and resource recovery"],southernoil:[22,"Oil re-refining"],bhp:[8,"Mining"],justbio:[25,"Biodiesel, your sector"],furmanite:[19,"Valves and pressure equipment"],ppg:[18,"Chemical manufacturing plant"],asahi:[17,"Beverage processing plant"],gfg:[15,"Steel manufacturing"],ansto:[14,"Nuclear science facility"],downer:[14,"Power station maintenance"],tdw:[15,"Pipeline and pressure equipment"],kcb:[12,"Mining engineering consultancy"],
 bega:[19,"Food processing plant"],idt:[14,"Pharma manufacturing"],psc:[13,"Pharma and biotech projects"],app:[18,"Pumps and fluid systems"],visy:[15,"Manufacturing plant"],hdr:[10,"Building services"],jci:[13,"Industrial refrigeration"],sulzer:[20,"Pumps, valves and fluid systems"],cpb:[6,"Infrastructure"]};
const TIERS=[
 {k:1,l:"Sydney, Wollongong, Nowra & Newcastle",d:"Your first choice"},
 {k:2,l:"Melbourne & Geelong",d:"Your second choice"},
 {k:3,l:"Brisbane & South East Queensland",d:"Your third choice"},
 {k:4,l:"Perth (secondary)",d:"Secondary option"},
 {k:5,l:"Regional, remote or FIFO",d:"Outside your preferred areas"}
];
const NSW_METRO=/nowra|bomaderry|shoalhaven|central coast|gosford|wyong|tomago|cardiff|kurri|cessnock|singleton|muswellbrook|thornton|goulburn|bowral|moss vale|mittagong|lithgow|katoomba|campbelltown|liverpool|smithfield|yennora|ingleburn|moorebank|seven hills|silverwater|ermington|banksmeadow|port botany|hoxton park|villawood|bondi|kiama|shellharbour|unanderra|sydney|kemps creek|rooty hill|matraville|botany|richmond nsw|wetherill|kurnell|parramatta|newcastle|wollongong|port kembla|maitland|rutherford|hunter|kooragang|mayfield|carrington|cecil park|riverstone|alexandria|granville|greystanes|penrith|blacktown|illawarra|mascot|norwest|chipping norton|rydalmere|lucas heights|lake macquarie|eraring|north ryde|macquarie park/i;
const BNE=/brisbane|lutwyche|lytton|narangba|wynnum|pinkenba|ipswich|logan|redcliffe|eagle farm|wacol|rocklea|springfield|northgate|milton|ipswich/i;
const PER=/perth|kwinana|welshpool|rockingham|fremantle|malaga|kewdale|henderson|bibra lake|bayswater|osborne park|canning vale/i;
const hav=(a,b)=>{const r=x=>x*Math.PI/180,dl=r(b[0]-a[0]),dn=r(b[1]-a[1]);const h=Math.sin(dl/2)**2+Math.cos(r(a[0]))*Math.cos(r(b[0]))*Math.sin(dn/2)**2;return 12742*Math.asin(Math.sqrt(h))};
/* Location priority: 1 Sydney, Wollongong, Nowra and Newcastle (within 200 km of Sydney); 2 Melbourne and Geelong; 3 Brisbane and SEQ; 4 Perth (secondary); 5 regional, remote or FIFO */
const HUBS=[[1,[-33.87,151.21],200],[2,[-37.814,144.963],80],[2,[-38.15,144.36],35],[3,[-27.47,153.025],120],[4,[-31.95,115.86],60]];
const _tierC={};
function tierOf(loc){const l=loc||"";if(l in _tierC)return _tierC[l];let t=5;
  if(/fifo|dido/i.test(l))t=5;else{const g=typeof jobGeo==="function"?jobGeo({loc:l}):null;
    if(g){const h=HUBS.find(([,c,km])=>hav(g,c)<=km);t=h?h[0]:5}
    else if(NSW_METRO.test(l))t=1;else if(/melbourne|geelong/i.test(l))t=2;else if(BNE.test(l))t=3;else if(PER.test(l))t=4}
  return _tierC[l]=t}
/* CV match = role fit (title) + core-skill fit (title, summary and ad text) + sector fit + seniority + priority employer.
   Core skills from Shahin: piping, equipment installation, contractor supervision, project & reliability engineering,
   maintenance planning & CMMS, refinery / plant operations, fluid mechanics (pumps, valves, heat exchangers). */
const CORE_SKILLS=[
 ["Piping",/\bpiping|pipework|pipe ?line|b31\.3|as ?4041|pressure piping/i,6],
 ["Equipment installation",/install|mechanical completion|erection|equipment setting/i,5],
 ["Contractor supervision",/contractor|supervis|site management|construction management|subcontract/i,4],
 ["Project engineering",/capex|capital (project|works)|project engineer|brownfield|greenfield|scope of works?|feed\b|epcm?\b/i,5],
 ["Reliability",/reliabilit|root cause|\brca\b|fmea|condition monitoring|defect elimination|bad actor/i,5],
 ["Maintenance planning",/maintenance plan|shutdown|turnaround|outage|work orders?|backlog|preventive|preventative|scheduling/i,5],
 ["CMMS / asset systems",/cmms|sap ?pm|maximo|\bmex\b|pronto|asset register|equipment hierarch|asset management/i,5],
 ["Refinery & plant operations",/refiner|refining|process plant|petrochem|chemical plant|oilseed|crush|ethanol|biodiesel|renewable diesel|\bsaf\b|plant operations/i,5],
 ["Fluid mechanics",/pump|valve|fluid|hydraulic|heat exchanger|pressure vessel|compressor|vacuum|rotating equipment|static equipment/i,5]
];
const PRIORITY_COS=new Set(["manildra","graincorp","cargill","wilmar","aoh","riverina","peerless","justbio","southernoil","viva","ampol","bp","jetzero","hamr","licella","wildfire","hazer","perdaman","nufarm","ixom","orica","coogee","csbp","cleanaway","worley","lycopodium","monadelphous","clough","wood","ugl","civmec","ldc"]);
/* Skills from the Master CV and Master Experience Document (Nov 2026). Shown in Jobs and used in the match score. */
const CV_SKILLS=[
 ["Brownfield & greenfield capital projects",/brownfield|greenfield|capital project|capex|plant expansion/i],
 ["FEED & detailed engineering",/\bfeed\b|detailed (design|engineering)/i],
 ["PFD & P&ID review",/p&ids?|\bpfds?\b|process flow diagram/i],
 ["Navisworks 3D & constructability reviews",/navisworks|3d model|constructability/i],
 ["Equipment & piping specifications",/specification|datasheet/i],
 ["Procurement & technical bid evaluation",/bid evaluation|tender|procurement|vendor/i],
 ["BOQs & MTOs",/\bboqs?\b|\bmtos?\b|material take|bill of quantit/i],
 ["Pre-commissioning, commissioning & handover",/commission|handover|start-?up/i],
 ["Pressure, vacuum & leak testing",/hydro|pressure test|leak test|flushing/i],
 ["Shutdown & turnaround planning",/shutdown|turnaround|outage/i],
 ["WBS & scheduling (P6, MS Project)",/\bwbs\b|primavera|\bp6\b|ms project|schedul/i],
 ["CMMS (MaintainX, SAP)",/cmms|maintainx|\bsap\b|maximo|\bmex\b/i],
 ["Preventive & condition-based maintenance",/preventi?v|predictive|condition[- ](based|monitoring)|vibration|thermograph|oil analysis/i],
 ["Root cause analysis",/root cause|\brca\b/i],
 ["Critical spares & stock control",/spares|spare parts|inventory|stores/i],
 ["Rotating equipment",/pumps?\b|gearbox|compressor|\bfans?\b|conveyor|rotating/i],
 ["Heat exchangers, vacuum & distillation",/heat exchanger|vacuum|distillation|evaporat/i],
 ["Utilities: steam, compressed air, water",/steam|boiler|compressed air|utilit|tank farm/i],
 ["Solvent extraction & edible oil refining",/solvent|extraction|bleach|deodori|degum|neutrali|edible oil|oilseed|crush/i],
 ["HAZOP, MOC & Safety in Design",/hazop|\bmoc\b|management of change|safety in design|risk assess/i],
 ["Hazardous areas & Ex equipment",/hazardous area|\bex equipment|iecex|atex/i],
 ["AS 4041 / ASME B31.3 piping",/as ?4041|b31\.3|pressure piping/i],
 ["HACCP, ISO 9001 & food GMP",/haccp|iso ?9001|\bgmp\b|food safety/i],
 ["Contractor & OEM supervision",/contractor|\boem\b|supervis/i],
 ["AutoCAD, SolidWorks, Navisworks",/autocad|solidworks|cadworx/i]
];
/* Career profile: what the app and "update now" aim for. data.json "profile" overrides it, so priorities can change as your career moves on. */
let CAREER={stage:"Finding my next role in Australia",goal:"Mid-level mechanical, project, reliability or maintenance engineering role in a process plant",
 titles:["Mechanical Engineer","Mechanical Project Engineer","Project Engineer","Plant Engineer","Reliability Engineer","Maintenance Engineer","Maintenance / Shutdown Planner","Commissioning Engineer","Capital Projects Engineer","Process Engineer (lower)"],
 regions:["1. Sydney, Wollongong, Nowra/Bomaderry and Newcastle (within 200 km of Sydney)","2. Melbourne and Geelong","3. Brisbane and South East Queensland","4. Perth (secondary)","No remote-regional or FIFO roles"],regionMode:"east",
 salary:"$140k target (roles from $120k still considered)",salaryMin:140000,
 industries:["Oilseeds, grain and edible oil","Renewable fuels and bioenergy","Chemicals and fertilisers","Refining, fuel terminals, oil and gas","Pharma, water treatment, oleochemicals, food ingredients","EPC, EPCM and process consultancies"],
 exclude:["Graduate or entry level","FIFO or DIDO","Fitter, technician or trade","Sales or service engineer","Building services, electrical, civil, structural or software only","Director, GM or large-team manager","Meat, poultry or ice-cream production"],
 next:"After landing the next role, tell Claude your new priorities and this profile, the job search and the ranking will change with them."};
const inTarget=j=>{const t=tierOf(j.loc);return CAREER.regionMode==="east"?t<=3:CAREER.regionMode==="vicnsw"?t<=2:CAREER.regionMode==="vic"?t===1:CAREER.regionMode==="nsw"?t===2:t<5};
const SKILLKEY="pa_skills_v1";
let LOCAL_SKILLS=(()=>{try{const a=JSON.parse(localStorage.getItem(SKILLKEY)||"[]");return Array.isArray(a)?a:[]}catch(e){return []}})();
let DATA_SKILLS=[];
const userSkills=()=>[...new Set([...DATA_SKILLS,...LOCAL_SKILLS].map(x=>String(x).trim()).filter(Boolean))];
const _skRe={};
function skillRe(x){return _skRe[x]||(_skRe[x]=new RegExp("(^|[^a-z0-9])"+x.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"($|[^a-z0-9])","i"))}
function saveSkills(quiet){try{localStorage.setItem(SKILLKEY,JSON.stringify(LOCAL_SKILLS))}catch(e){}if(!quiet&&typeof driveDirty==="function")driveDirty("skills");JOBS.forEach(j=>{delete j._m;delete j._g})}
/* Industry and role categories */
const INDUSTRIES=[
 ["rec","Recruiter ads (employer not named)",/recruit|client undisclosed|talent|jobscout|personnel|staffing/i],
 ["oil","Oilseeds, grain & edible oil",/oilseed|edible|canola|crush|grain|flour|milling|graincorp|cargill|wilmar|manildra|bunge|viterra|\bmsm\b|peerless|daabon|riverina|\bldc\b|louis dreyfus|starch|almond|select harvests/i],
 ["fuel","Renewable fuels & bioenergy",/renewable|biodiesel|ethanol|\bsaf\b|bio-?refin|biofuel|bioenergy|waste-to|jet ?zero|hamr|licella|wildfire|southern ?oil|re-?refin/i],
 ["chem","Chemicals & fertiliser",/chemical|fertili|nufarm|ixom|orica|incitec|dulux|\bppg\b|coogee|csbp|solenis|\bsnf\b|polymer|paint|coating|explosive|herbicide|whiteley|\bdow\b|urea|perdaman|industrial gases|air liquide/i],
 ["ref","Refining, oil & gas, fuel terminals",/refiner|refining|oil (&|and) gas|\bgas\b|\blng\b|terminal|pipeline|\bfuels?\b|viva|ampol|mobil|exxon|esso|woodside|santos|jadestone|quantem|\bbp\b/i],
 ["pharma","Pharma & biotech",/pharma|biotech|vaccine|\bcsl\b|pfizer|moderna|aspen|probiotec|\bidt\b|cyclotek|baxter|ensign|ansto|radiopharm|medical|nuclear|steril|eye-care|alcon/i],
 ["food","Food & beverage",/food|beverage|dairy|cheese|brew|bottl|bega|nestl|\blion\b|mccain|simplot|kraft|arnott|meat|beef|poultry|ice cream|botanical|ingredient|microbiom/i],
 ["power","Power, water, waste & utilities",/power|energy|water|wastewater|utilit|hydro|recycl|resource recovery|waste|cleanaway|\bagl\b|alinta|engie|veolia|loy yang|yallourn/i],
 ["mine","Mining & minerals",/mining|\bmines?\b|mineral|gold|iron|lithium|nickel|alumina|evolution|northern star|\bbhp\b|\brio\b|steel/i],
 ["epc","EPC, EPCM & contractors",/epcm?|contract|consult|worley|\bwood\b|monadelphous|lycopodium|clough|\bugl\b|cimic|sedgman|downer|\bkbr\b|hatch|aurecon|\bgpa\b|acciona|jacobs|engineering services|maintenance services|services|fabrication|\bsmp\b|construct|project delivery|plant engineering|piping design|commissioning|inspection|engineering firm|builder|civmec|furmanite|\bcpb\b|\bghd\b|sulzer|fenner|projects?\b/i],
 ["mfg","Other manufacturing & industry",/./]];
function catOf(j){if(j._c)return j._c;if(j.cat&&INDUSTRIES.some(x=>x[0]===j.cat))return j._c=j.cat;const sf=SECTOR_FIT[j.co];const t=[j.cn||"",j.co,j.sw||"",sf?sf[1]:"",typeof coName==="function"?coName(j.co):""].join(" ");return j._c=INDUSTRIES.find(([,,re])=>re.test(t))[0]}
const ROLES=[
 ["plan","Planning, shutdowns & CMMS",/plann|schedul|shutdown|turnaround|cmms/i],
 ["proj","Project & capital projects",/project|capital|capex|brownfield|package|construction/i],
 ["comm","Commissioning",/commission/i],
 ["rel","Reliability & maintenance",/reliab|maintenance|plant engineer|asset|condition/i],
 ["proc","Process, production & CI",/process|continuous improvement|production|manufacturing|operations/i],
 ["mech","Mechanical & piping",/mechanical|piping|engineer/i],
 ["oth","Other roles",/./]];
const roleOf=j=>ROLES.find(([,,re])=>re.test(j.t))[0];
/* Poor fits from your search brief: graduate, FIFO/DIDO, trades and technicians, sales or service, building services,
   senior management, and ordinary meat, poultry or ice-cream production. */
const POOR=[[/\b(graduate|grad\b|cadet|intern|internship|trainee|apprentice)/i,"graduate or entry level"],[/\b(fifo|dido|fly[- ]in)/i,"FIFO or DIDO"],[/\b(fitter|technician|tradesperson|electrician|mechanic)\b/i,"trade or technician role"],[/\b(sales|service engineer|customer support|business development|account manager)\b/i,"sales or service role"],[/\b(building services|hvac)\b/i,"building services"],[/\b(director|general manager|head of|engineering manager)\b/i,"senior management"]];
function poorWhy(j){const s=j.sum||{};const t=[j.t,j.loc,s.note||"",s.type||""].join(" ");const p=POOR.find(([re])=>re.test(t));if(p)return p[1];if(/meat|beef|poultry|chicken|ice ?cream/i.test((j.cn||"")+" "+(j.sw||""))&&!/process engineer/i.test(j.t))return "meat, poultry or ice-cream production";return ""}
const isPoor=j=>!!poorWhy(j);
/* Application tracker: saved on this device; Claude can also save statuses into data.json (track) so they show on every device. */
const TRK_KEY="pa_track_v1";
const STATUSES=[["saved","Saved"],["toapply","To apply"],["applied","Applied"],["interview","Interview"],["chance","Good chance"],["rejected","Rejected"],["no","Not interested"]];
const stLabel=x=>(STATUSES.find(y=>y[0]===x)||[0,""])[1];
let TRACK=(()=>{try{const o=JSON.parse(localStorage.getItem(TRK_KEY)||"{}");return o&&typeof o==="object"?o:{}}catch(e){return {}}})();
let TRACK_REMOTE={};
function trk(j){const k=jid(j);if(TRACK[k])return TRACK[k].s?TRACK[k]:null;if(TRACK_REMOTE[k]&&TRACK_REMOTE[k].s)return TRACK_REMOTE[k];if(j.sum&&/you applied/i.test(j.sum.note||""))return {s:"applied",auto:1};return null}
function snap(j){return j?{t:j.t,co:jobCo(j),loc:j.loc,u:j.u,d:j.d}:{}}
function saveTrk(quiet){try{localStorage.setItem(TRK_KEY,JSON.stringify(TRACK))}catch(e){}if(!quiet&&typeof driveDirty==="function")driveDirty("track")}
function setTrk(k,v){const j=JOBS.find(x=>jid(x)===k);const old={...(TRACK_REMOTE[k]||{}),...(TRACK[k]||{})};TRACK[k]={...old,...snap(j),s:v,at:new Date().toISOString().slice(0,10)};saveTrk()}
function setNote(k,n){const j=JOBS.find(x=>jid(x)===k);const cur=j?trk(j):TRACK[k]||TRACK_REMOTE[k];const old={...(TRACK_REMOTE[k]||{}),...(TRACK[k]||{})};TRACK[k]={...old,...snap(j),s:(cur&&cur.s)||"",n};saveTrk()}
function trackedAll(){const m={...TRACK_REMOTE,...TRACK};JOBS.forEach(j=>{const k=jid(j);if(!m[k]){const t=trk(j);if(t)m[k]={...t,...snap(j)}}});return Object.entries(m).filter(([,e])=>e&&e.s)}
function stSelK(k,cur){return `<label class="stsel st-${cur||"none"}"><select data-trk="${k}" aria-label="Application status"><option value="">${cur?"Clear status":"Set status"}</option>${STATUSES.map(([v,l])=>`<option value="${v}"${cur===v?" selected":""}>${l}</option>`).join("")}</select></label>`}
function jobText(j){const s=j.sum||{};return [j.t,s.about,(s.req||[]).join(" "),(s.duties||[]).join(" "),(s.kw||[]).join(" "),j.jd||""].join(" ")}
const BANDS=[["strong","Strong",80],["good","Good",65],["maybe","Maybe",45],["weak","Weak",0]];
const bandOf=x=>BANDS.find(b=>x>=b[2]);
function lifeOf(j){const now=Date.now(),ds=x=>x?(now-new Date(x+"T00:00:00"))/864e5:1e9;
  if(j.x)return ["exp","Expired"];if(ds(j.fs||j.d)<=3)return ["new","New"];if(j.ch&&ds(j.ch)<=3)return ["upd","Updated"];return ["act","Active"]}
const lifeChip=j=>{const[k,l]=lifeOf(j);return k==="act"?"":`<span class="life l-${k}">${l}</span>`};
const bandChip=m=>`<span class="band b-${m.band}">${m.bandL}</span>`;
const MODEKEY="pa_mode_v1";
let CMODE=(()=>{try{return localStorage.getItem(MODEKEY)||"active"}catch(e){return "active"}})();
function matchOf(j){
  if(j._m)return j._m;
  let t=[0,"Role not matched"];for(const [re,s,why] of TITLE_FIT){if(re.test(j.t)){t=[s,why];break}}
  const txt=jobText(j);const hits=CORE_SKILLS.filter(([,re])=>re.test(txt));
  const cvh=CV_SKILLS.filter(([,re])=>re.test(txt)).map(h=>h[0]);const uh=userSkills().filter(x=>skillRe(x).test(txt));
  const sk=Math.min(25,hits.reduce((n,[,,w])=>n+w,0)+(j.jd||j.sum?0:Math.min(6,hits.length*2))+Math.min(6,cvh.length)+uh.length*3);
  const s=SECTOR_FIT[j.co]||(j.sf?[j.sf,j.sw||"Process industry"]:[8,"Process industry"]);
  const lv=lvlClass(j.lvl||"");const lvPts=CMODE==="passive"?(lv==="senior"?10:lv==="manager"?8:lv==="mid"?4:0):(lv==="senior"||lv==="mid"?10:lv==="manager"?6:2);
  const pr=PRIORITY_COS.has(j.co)?5:0;
  const bad=/\b(e&i|electrical|instrument|civil|structural|software|hvac|building services)\b/i.test(j.t)?-20:0;
  const tier=tierOf(j.loc);const reg=inTarget(j)?3:tier===4?0:tier>=5?-3:-1;const sal=salaryOf(j);const salPts=sal>=(CAREER.salaryMin||140000)?4:sal>=120000?2:0;const pw=poorWhy(j);const poor=pw?-25:0;
  const score=Math.max(5,Math.min(99,Math.round((t[0]+sk+s[0]+lvPts+pr+bad+reg+salPts+poor)/99*100)));
  const why=[t[1]];if(uh.length)why.push("Your skills: "+uh.slice(0,3).join(", "));if(hits.length)why.push("Skills: "+hits.slice(0,3).map(h=>h[0].toLowerCase()).join(", "));why.push(s[1]);if(pr)why.push("Priority employer");if(salPts)why.push("Salary meets your target");if(tier<5)why.push(TIERS[tier-1].l);if(pw)why.unshift("Poor fit: "+pw);
  const skl=[...new Set([...hits.map(h=>h[0]),...cvh,...uh])];
  const parts=[["Role fit",t[0],34,t[1]],["Skills in the ad",sk,25,skl.length?skl.slice(0,4).join(", "):(j.jd||j.sum?"None of your CV skills found in the ad":"Ad text not stored yet; title only")],["Sector",s[0],25,s[1]],["Level",lvPts,10,(j.lvl||"Not stated")+(CMODE==="passive"?" (growth mode)":"")],["Priority employer",pr,5,pr?"On your priority list":"Not on your priority list"],["Location",reg,3,tier<5?TIERS[tier-1].l:"Outside your regions"],["Salary",salPts,4,sal?"About $"+Math.round(sal/1000)+"k":"Not stated"]];
  if(bad+poor)parts.push(["Penalty",bad+poor,0,pw||"Discipline you excluded"]);
  const bd=bandOf(score);
  return j._m={score,tier,why,skills:skl,parts,band:bd[0],bandL:bd[1]};
}
const GAP_TERMS=[["SAP PM","\\bsap\\b",1],["IBM Maximo","maximo",0],["Ellipse / Pronto / MEX","\\bellipse\\b|pronto|\\bmex\\b",1],["MaintainX or other CMMS","cmms|maintainx",1],["Primavera P6","primavera|\\bp6\\b",1],["MS Project","ms project|microsoft project",1],["AutoCAD","autocad",1],["SolidWorks","solidworks",1],["Inventor / Creo","\\binventor\\b|\\bcreo\\b",0],["Navisworks / 3D model review","navisworks|3d model",1],["CAESAR II pipe stress","caesar|pipe stress|stress analysis",1],["Plant 3D / CADWorx","plant ?3d|cadworx|\\bpdms\\b|\\be3d\\b|smartplant",1],["Power BI / data analysis","power ?bi|data analy",0],["Reliability-centred maintenance (RCM)","\\brcm\\b|reliability[- ]cent(er|re)d",0],["FMEA / FMECA","fmeca?|failure mode",0],["Root cause analysis","root cause|\\brca\\b",1],["Weibull / reliability modelling","weibull|reliability model|\\bmtbf\\b|\\bmttr\\b",1],["Vibration analysis","vibration",1],["Oil analysis / tribology","oil analysis|tribolog|lubrication",1],["Thermography","thermograph|infrared",1],["NDT / inspection","\\bndt\\b|non-destructive|ultrason",0],["Risk-based inspection","risk[- ]based inspection|\\brbi\\b",0],["Lean / Six Sigma","\\blean\\b|six sigma|green belt|black belt",0],["TPM / OEE","\\btpm\\b|\\boee\\b|total productive",0],["Continuous improvement","continuous improvement|kaizen",0],["AS 4041 / ASME B31.3","as ?4041|b31\\.3",1],["AS 1210 / ASME VIII pressure vessels","as ?1210|asme (sec(tion)? )?viii|pressure vessel",1],["AS 3788 in-service inspection","as ?3788",0],["API 510 / 570 / 653","api ?(510|570|653)",0],["API 610 pumps","api ?610",0],["AS 4024 machine safety","as ?4024|machine guard|machine safety",0],["HAZOP / risk assessment","hazop|risk assess",1],["SIL / functional safety","\\bsil\\b|functional safety|iec ?6151",0],["Hazardous areas","hazardous area|iecex|atex",1],["Confined space / working at heights","confined space|working at height",0],["Permit to work","permit to work|\\bptw\\b",0],["ISO 55000 asset management","iso ?5500|asset management",1],["ISO 45001 / 14001","iso ?(45001|14001)",0],["ISO 9001","iso ?9001",1],["HACCP / food safety","haccp|food safety",1],["GMP / TGA","\\bgmp\\b|\\btga\\b|pic/?s",1],["Validation (IQ/OQ/PQ)","\\biq\\b|\\boq\\b|\\bpq\\b|validation",1],["CIP / hygienic design","\\bcip\\b|clean[- ]in[- ]place|hygienic",1],["Budget & cost control","budget|cost control|cost management",1],["Contract management","contract management|contract admin",0],["Stakeholder management","stakeholder",1],["PMP / PRINCE2","\\bpmp\\b|prince ?2",0],["Team leadership","lead(ing)? (a )?team|team lead|people leader|mentor",0],["Business cases & capex approval","business case|capex (approval|justification)|cost[- ]benefit",0],["CPEng / NER (chartered)","cpeng|\\bner\\b|chartered",1],["RPEQ","rpeq",0],["Driver's licence","driver'?s? licen|driving licen",1],["White Card","white card|construction induction",0],["Rotating equipment","rotating|pumps?\\b|compressor|gearbox",1],["Static equipment / tanks","static equipment|tanks?\\b|vessels?\\b",1],["Boilers & steam","boiler|steam",1],["Compressed air & utilities","compressed air|utilit",1],["Conveyors & bulk handling","conveyor|bulk material",1],["Hydraulics & pneumatics","hydraulic|pneumatic",1],["Welding & fabrication","welding|fabricat",1],["Cranes & lifting","crane|lifting",1],["Packaging lines","packaging|filling line|bottling",1],["Process safety management","process safety|\\bpsm\\b",0]].map(([l,p,c])=>[l,new RegExp(p,"i"),c]);
function gapOf(j){if(j._g)return j._g;const txt=jobText(j);const us=userSkills().map(x=>x.toLowerCase());const have=[],gap=[];
  GAP_TERMS.forEach(([l,re,c])=>{if(!re.test(txt))return;const mine=c||us.some(u=>u===l.toLowerCase()||re.test(u));(mine?have:gap).push(l)});
  return j._g={have,gap,txt:!!(j.jd||j.sum)}}
function matchSec(j,m){return `<section class="dsec"><h2>How it matches your CV ${bandChip(m)} <span class="muted" style="font:500 14px var(--body)">${m.score}%</span></h2><div class="mparts">${m.parts.map(([l,p,mx,w])=>{const neg=p<0;const pc=mx?Math.max(0,Math.min(100,Math.round(p/mx*100))):0;return `<div class="mp${neg?" neg":""}"><span class="ml">${esc(l)}</span><span class="mbar"><i style="width:${neg?100:pc}%"></i></span><span class="mv">${neg?p:p+"/"+mx}</span><span class="mw">${esc(w)}</span></div>`}).join("")}</div><p class="muted" style="font-size:12.5px;margin:8px 0 0">Bands: Strong 80%+, Good 65%+, Maybe 45%+, Weak below.</p></section>`}
function gapSec(j){const g=gapOf(j);const H=`<section class="dsec"><h2>CV gap check</h2>`;
  if(!g.txt)return H+`<p class="muted" style="font-size:14.5px">The full ad isn't stored yet, so the gap check can't run. It appears once an update adds the ad text.</p></section>`;
  if(!g.have.length&&!g.gap.length)return H+`<p class="muted" style="font-size:14.5px">This ad doesn't name specific tools, standards or tickets.</p></section>`;
  return H+`<p class="muted" style="font-size:14px;margin:0 0 10px">Tools, standards, methods and tickets this ad asks for, compared with your Master CV.</p>${g.gap.length?`<h3 class="gh">Not in your CV <span class="n">${g.gap.length}</span></h3><div class="kws gap">${g.gap.map(x=>`<span>${esc(x)}<button data-skadd="${esc(x)}" title="Add to my skills">I have this</button></span>`).join("")}</div><p class="muted" style="font-size:13px;margin:6px 0 0">If you have any of these, mention them in your CV for this job. Tap "I have this" so future matches count it.</p>`:`<p class="dnote">Your CV covers everything specific this ad asks for.</p>`}${g.have.length?`<h3 class="gh">Already in your CV <span class="n">${g.have.length}</span></h3><div class="kws">${g.have.map(x=>`<span>${esc(x)}</span>`).join("")}</div>`:""}</section>`}
function coFitSec(k,nm,js){const ms=js.map(matchOf);const best=ms.length?Math.max(...ms.map(m=>m.score)):0;const avg=ms.length?Math.round(ms.reduce((a,m)=>a+m.score,0)/ms.length):0;
  const n=nm.toLowerCase();const hist=trackedAll().filter(([key,e])=>{const jj=JOBS.find(x=>jid(x)===key);return jj?jj.co===k:(e.co||"").toLowerCase()===n}).sort((a,b)=>(b[1].at||"").localeCompare(a[1].at||""));
  const sf=SECTOR_FIT[k]||(js[0]&&js[0].sf?[js[0].sf,js[0].sw||""]:null);const c=COMPANIES.find(x=>x.k===k);
  const gaps={};js.forEach(j=>gapOf(j).gap.forEach(x=>gaps[x]=(gaps[x]||0)+1));const gl=Object.entries(gaps).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const tags=[PRIORITY_COS.has(k)?"Priority employer":"",c&&c.watch?"On your watchlist":"",js[0]?(INDUSTRIES.find(x=>x[0]===catOf(js[0]))||[0,""])[1]:""].filter(Boolean);
  const bb=bandOf(best);
  return `<section class="dsec cofit"><h2>Fit for you</h2>${tags.length?`<div class="kws">${tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div>`:""}<div class="dfacts" style="margin-top:10px">${js.length?`<span>Best match <b>${best}%</b> (${bb[1]})</span><span>Average <b>${avg}%</b></span>`:`<span>No open jobs to score</span>`}${sf?`<span>Sector fit <b>${sf[0]}/25</b> ${esc(sf[1]||"")}</span>`:""}</div>
   <h3 class="gh">Your history here</h3>${hist.length?`<div class="drows">${hist.map(([key,e])=>`<div class="drow"><span style="min-width:0"><b>${esc(e.t||"Job")}</b><span>${esc(e.loc||"")}</span></span><span class="r"><span class="stp st-${e.s}">${stLabel(e.s)}</span>${e.at?" "+fmtD(e.at):""}</span></div>`).join("")}</div>`:`<p class="muted" style="font-size:14px">No tracked applications at ${esc(nm)} yet.${VAULT_OK?"":" Unlock with your PIN to include Gmail-tracked ones."}</p>`}
   ${gl.length?`<h3 class="gh">Skills their ads ask for that aren't in your CV</h3><div class="kws gap">${gl.map(([x,c])=>`<span>${esc(x)} <small>×${c}</small></span>`).join("")}</div>`:""}</section>`}
function salaryOf(j){const s=((j.sum&&j.sum.sal)||"").toLowerCase();if(!s)return 0;
  const nums=[...s.matchAll(/\$?\s*(\d[\d,]*(?:\.\d+)?)\s*(k\b)?/g)].map(m=>parseFloat(m[1].replace(/,/g,""))*(m[2]?1000:1)).filter(n=>n>=20);
  if(!nums.length)return 0;let v=Math.max(...nums);if(/hour|hr\b|ph\b/.test(s)&&v<500)v*=1976;else if(/day/.test(s)&&v<3000)v*=230;return v<20000?0:v}
function stateOf(loc){const l=loc||"";if(/\bVIC\b|victoria/i.test(l))return "vic";if(/\bNSW\b/i.test(l)||NSW_METRO.test(l))return "nsw";if(/\bQLD\b/i.test(l)||BNE.test(l))return "qld";if(/\bWA\b/i.test(l)||PER.test(l))return "wa";return "other"}
function ring(score){const c=score>=80?"var(--ok)":score>=65?"var(--ink)":score>=45?"var(--amber)":"#b4bab6";
  return `<span class="ring" style="--p:${score};--rc:${c}" title="${score}% match to your CV"><b>${score}</b></span>`}

/* ---------- jobs ---------- */
const SEEK_SEARCHES=[["Melbourne","https://www.seek.com.au/mechanical-project-engineer-jobs/in-All-Melbourne-VIC?daterange=14"],["Geelong","https://www.seek.com.au/project-engineer-jobs/in-Geelong-VIC?daterange=14"],["Sydney","https://www.seek.com.au/mechanical-project-engineer-jobs/in-All-Sydney-NSW?daterange=14"],["Newcastle & Hunter","https://www.seek.com.au/mechanical-engineer-jobs/in-Newcastle,-Maitland-&-Hunter-NSW?daterange=14"],["Wollongong","https://www.seek.com.au/mechanical-engineer-jobs/in-Wollongong,-Illawarra-&-South-Coast-NSW?daterange=14"],["Brisbane","https://www.seek.com.au/mechanical-project-engineer-jobs/in-All-Brisbane-QLD?daterange=14"],["Perth","https://www.seek.com.au/mechanical-project-engineer-jobs/in-All-Perth-WA?daterange=14"],["Maintenance planner, VIC","https://www.seek.com.au/maintenance-planner-jobs/in-Victoria-VIC?daterange=14"],["Shutdown planner, all AU","https://www.seek.com.au/shutdown-planner-jobs?daterange=14"]];
let jobF={type:"all",lvl:"all",src:"all",q:"",sort:"match",age:"all",st:"all",min:"0",sum:"all",trk:"active",cat:"all",role:"all",sal:"all",fit:"good",band:"all",life:"all"};
const jobCo=j=>j.cn||coName(j.co);
const CVPKEY="pa_cvproj_v1";
let CVPROJ=(()=>{try{return localStorage.getItem(CVPKEY)||""}catch(e){return ""}})();
function cvPrompt(kind,j){const nm=jobCo(j);
  const head=`Job: ${j.t}\nEmployer: ${nm}\nLocation: ${j.loc}\nPosted: ${j.d} (${j.src||"web"})\nJob ad link: ${j.u}`;
  const jd=j.jd?`\n\nJob description:\n${j.jd}`:`\n\n(The full job description isn't stored yet. Open the job ad link to read it; if it won't open, ask me to paste it.)`;
  const intro=CVPROJ?"Follow this project's instructions and use my files in this project.":"Use my cv-builder skill.";
  if(kind==="cv")return `${intro} Create a tailored, ATS-friendly CV for this job and give me it as both a Word (.docx) and a PDF file.\n\n${head}${jd}`;
  if(kind==="cl")return `${intro} Write a one-page cover letter for this job and give me it as both a Word (.docx) and a PDF file.\n\n${head}${jd}`;
  return `${intro} Compare my CV with this job description. I'll attach the CV I want checked. Give me the match score, strengths, weak points, missing ATS keywords and the questions I should answer; after I answer, revise the CV and give me .docx and .pdf.\n\n${head}${jd}`}
function cvLink(kind,j){const base=CVPROJ||"https://claude.ai/new";return base+(base.includes("?")?"&":"?")+"q="+enc(cvPrompt(kind,j))}
function jobRow(j){const nm=jobCo(j);const m=matchOf(j);const id=JOBS.indexOf(j);
  return `<div class="jobwrap"><a class="job" href="${jobHref(j)}">${ring(m.score)}<span><b>${esc(j.t)}</b>${bandChip(m)}${lifeChip(j)}${(()=>{const t=trk(j);return t?`<span class="stp st-${t.s}">${stLabel(t.s)}</span>`:""})()}<span class="sub">${miniLogo(j.co)}${esc(nm)}, ${esc(j.loc)}${j.sum?'<span class="sumtag">Summary ready</span>':""}</span><span class="why">${m.why.slice(0,3).map(w=>`<i>${esc(w)}</i>`).join("")}</span>${salaryOf(j)?`<span class="salx">${esc(j.sum.sal)}</span>`:""}</span><span class="right"><span class="lvl ${lvlClass(j.lvl||"")}">${esc(j.lvl||"Level not stated")}</span><span>${fmtD(j.d)} on <span class="srcb${j.src==="Seek"?" seek":""}">${esc(j.src||"web")}</span></span></span></a>
   <div class="cvbar">${stSelK(jid(j),(trk(j)||{}).s||"")}<a class="cvb" data-cv="cv" data-j="${id}" href="${cvLink("cv",j)}" target="_blank" rel="noopener">Create CV</a><a class="cvb" data-cv="cl" data-j="${id}" href="${cvLink("cl",j)}" target="_blank" rel="noopener">Cover letter</a><a class="cvb" data-cv="cmp" data-j="${id}" href="${cvLink("cmp",j)}" target="_blank" rel="noopener">Compare with JD</a></div></div>`}
document.addEventListener("click",e=>{const b=e.target.closest("[data-cv]");if(!b)return;const j=JOBS[+b.dataset.j];if(!j)return;const t=cvPrompt(b.dataset.cv,j);
  try{navigator.clipboard&&navigator.clipboard.writeText(t).catch(()=>{})}catch(_){}
  const o=b.textContent;b.textContent="Opening Claude…";setTimeout(()=>b.textContent=o,2500)});
