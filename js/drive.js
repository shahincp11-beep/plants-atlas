/* ---------- Google Drive sync: an encrypted copy of your own data in your Google Drive ---------- */
/* Uses Google sign-in with the narrow drive.file permission: the app can only see files it created itself.
   Files are sealed with your vault key, so only your PIN can open them. Nothing is sent anywhere else. */
const DRV_KEY="pa_drive_v1";
let DRV=(()=>{try{return JSON.parse(localStorage.getItem(DRV_KEY)||"{}")||{}}catch(e){return {}}})();DRV.mt=DRV.mt||{};delete DRV.auto;
const saveDrv=()=>{try{const{auto,...o}=DRV;localStorage.setItem(DRV_KEY,JSON.stringify(o))}catch(e){}};
const ALERTS_KEY="pa_alerts_v1";
let ALERTS=(()=>{try{return JSON.parse(localStorage.getItem(ALERTS_KEY)||"{}")||{}}catch(e){return {}}})();
const saveAlerts=quiet=>{try{localStorage.setItem(ALERTS_KEY,JSON.stringify(ALERTS))}catch(e){}if(!quiet)driveDirty("alerts")};
document.addEventListener("change",e=>{const a=e.target.closest("[data-alert]");if(!a)return;if(a.checked)ALERTS[a.dataset.alert]=new Date().toISOString().slice(0,10);else delete ALERTS[a.dataset.alert];saveAlerts();renderCompanies();if(current==="detail")renderDetail(curHash())});
let DTOK=null,DTOK_EXP=0,DTIMER=null,DBUSY=false;
function driveDirty(sec){DRV.mt[sec]=Date.now();saveDrv();if(DRV.on&&DTOK&&Date.now()<DTOK_EXP-6e4){clearTimeout(DTIMER);DTIMER=setTimeout(()=>driveSync(false),4000)}}
function loadGis(){return new Promise((res,rej)=>{if(window.google&&google.accounts&&google.accounts.oauth2)return res();const x=document.createElement("script");x.src="https://accounts.google.com/gsi/client";x.onload=()=>res();x.onerror=()=>rej(new Error("Couldn't load Google sign-in. Check your connection."));document.head.appendChild(x)})}
async function driveToken(interactive){if(DTOK&&Date.now()<DTOK_EXP-6e4)return DTOK;if(!DRV.cid)throw new Error("Add your Google client ID first.");await loadGis();
  return new Promise((res,rej)=>{const c=google.accounts.oauth2.initTokenClient({client_id:DRV.cid,scope:"https://www.googleapis.com/auth/drive.file",prompt:interactive&&!DRV.ok?"consent":"",
    callback:r=>{if(r.error)return rej(new Error(r.error_description||r.error));DTOK=r.access_token;DTOK_EXP=Date.now()+(+r.expires_in||3600)*1e3;DRV.ok=1;res(DTOK)},
    error_callback:e=>rej(new Error(e&&e.type==="popup_failed_to_open"?"Tap Sync now to sign in to Google.":e&&e.type==="popup_closed"?"Google sign-in was closed.":"Google sign-in didn't finish."))});c.requestAccessToken()})}
async function gd(path,opt={}){const t=await driveToken(false);const r=await fetch((path.startsWith("http")?"":"https://www.googleapis.com/drive/v3/")+path,{...opt,headers:{Authorization:"Bearer "+t,...(opt.headers||{})}});
  if(r.status===401){DTOK=null;throw new Error("Google sign-in expired. Tap Sync now.")}if(!r.ok)throw new Error("Google Drive error "+r.status);return r.status===204?null:r.json()}
async function gdFind(name,parent){const q=enc(`name='${name}' and trashed=false`+(parent?` and '${parent}' in parents`:""));const r=await gd(`files?q=${q}&fields=files(id,name,version)&spaces=drive`);return (r.files||[])[0]||null}
async function gdCreate(name,body,parent){const meta={name,mimeType:"application/json",...(parent?{parents:[parent]}:{})};const fd=new FormData();
  fd.append("metadata",new Blob([JSON.stringify(meta)],{type:"application/json"}));fd.append("file",new Blob([body],{type:"application/json"}));
  return gd("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,version",{method:"POST",body:fd})}
async function gdFolder(){if(DRV.folder){const f=await gd(`files/${DRV.folder}?fields=id,trashed`).catch(()=>null);if(f&&!f.trashed)return DRV.folder}
  let f=await gdFind("Plants Atlas (private)");if(!f)f=await gd("files?fields=id",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:"Plants Atlas (private)",mimeType:"application/vnd.google-apps.folder"})});
  DRV.folder=f.id;return f.id}
const b64e=u=>{let x="";u.forEach(c=>x+=String.fromCharCode(c));return btoa(x)};
async function sealRec(obj){const pub=await crypto.subtle.importKey("raw",b64d(LIVE.vault.pub),{name:"ECDH",namedCurve:"P-256"},false,[]);
  const eph=await crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"},true,["deriveBits"]);
  const bits=await crypto.subtle.deriveBits({name:"ECDH",public:pub},eph.privateKey,256);const hk=await crypto.subtle.importKey("raw",bits,"HKDF",false,["deriveKey"]);
  const k=await crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:new Uint8Array(32),info:VINFO},hk,{name:"AES-GCM",length:256},false,["encrypt"]);
  const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},k,new TextEncoder().encode(JSON.stringify(obj)));
  return {e:b64e(new Uint8Array(await crypto.subtle.exportKey("raw",eph.publicKey))),iv:b64e(iv),ct:b64e(new Uint8Array(ct))}}
function drivePayload(){return {v:1,at:Date.now(),mt:DRV.mt,track:TRACK,skills:LOCAL_SKILLS,road:ROAD,mode:CMODE,alerts:ALERTS,contacts:CONTACTS,cvproj:CVPROJ}}
function driveMerge(r){if(!r||r.v!==1)return false;const mt=r.mt||{};let ch=false;
  let tc=false;for(const[k,x] of Object.entries(r.track||{})){const l=TRACK[k];if(!l||(x.at||"")>(l.at||"")||((x.at||"")===(l.at||"")&&JSON.stringify(x)!==JSON.stringify(l)&&(mt.track||0)>(DRV.mt.track||0))){TRACK[k]=x;tc=true}}
  if(tc){saveTrk(true);ch=true}DRV.mt.track=Math.max(DRV.mt.track||0,mt.track||0);
  const take=x=>(mt[x]||0)>(DRV.mt[x]||0);
  if(take("skills")&&Array.isArray(r.skills)){LOCAL_SKILLS=r.skills;saveSkills(true);ch=true}
  if(take("road")&&r.road){ROAD={done:r.road.done||{},custom:Array.isArray(r.road.custom)?r.road.custom:[]};saveRoad(true);ch=true}
  if(take("mode")&&r.mode){CMODE=r.mode;try{localStorage.setItem(MODEKEY,CMODE)}catch(e){}ch=true}
  if(take("alerts")&&r.alerts){ALERTS=r.alerts;saveAlerts(true);ch=true}
  if(take("contacts")&&Array.isArray(r.contacts)){CONTACTS=r.contacts;saveContacts(true);ch=true}
  ["skills","road","mode","alerts","contacts"].forEach(x=>{if(take(x))DRV.mt[x]=mt[x]});
  if(r.cvproj&&!CVPROJ){CVPROJ=r.cvproj;try{localStorage.setItem(CVPKEY,CVPROJ)}catch(e){}}
  if(ch)JOBS.forEach(j=>{delete j._m;delete j._g});return ch}
function paintDrive(){if(!$("#menu").hidden)renderMenu()}
async function driveSync(interactive){if(DBUSY||!DRV.on)return;if(!VAULT_KEY||!LIVE||!LIVE.vault){DRV.err="Unlock with your PIN, then sync.";paintDrive();return}
  DBUSY=true;DRV.err="";paintDrive();
  try{await driveToken(interactive);const folder=await gdFolder();
    let f=DRV.fid?await gd(`files/${DRV.fid}?fields=id,version,trashed`).catch(()=>null):null;if(f&&f.trashed)f=null;
    if(!f){f=await gdFind("pa-sync.json",folder);if(f)DRV.fid=f.id}
    if(f&&String(f.version)!==String(DRV.ver)){const rec=await gd(`files/${f.id}?alt=media`);let r=null;try{r=await openRec(VAULT_KEY,rec)}catch(e){}if(r&&driveMerge(r)){renderCompanies();renderContacts();rerenderTrk()}}
    const body=JSON.stringify(await sealRec(drivePayload()));
    if(f){const u=await gd(`https://www.googleapis.com/upload/drive/v3/files/${f.id}?uploadType=media&fields=id,version`,{method:"PATCH",headers:{"Content-Type":"application/json"},body});DRV.ver=u.version}
    else{const c=await gdCreate("pa-sync.json",body,folder);DRV.fid=c.id;DRV.ver=c.version}
    const today=ymd(new Date());
    if(DRV.bk!==today){await gdCreate(`pa-backup-${today}.json`,JSON.stringify({v:1,date:today,device:await sealRec(drivePayload()),vault:LIVE.vault}),folder);DRV.bk=today;
      const old=await gd(`files?q=${enc(`'${folder}' in parents and name contains 'pa-backup-' and trashed=false`)}&orderBy=name desc&fields=files(id,name)&pageSize=100`);
      (old.files||[]).slice(14).forEach(x=>gd(`files/${x.id}`,{method:"DELETE"}).catch(()=>{}))}
    DRV.last=Date.now()}
  catch(e){DRV.err=e.message||String(e)}finally{DBUSY=false;saveDrv();paintDrive()}}
function driveMenu(){const st=DBUSY?"Syncing…":DRV.err?DRV.err:DRV.last?"Last synced "+fmtT(new Date(DRV.last)):"Connected. Tap Sync now.";
  return `<section><h3>Google Drive sync</h3><p class="mnote" style="margin:0 0 8px">Keeps an encrypted copy of your statuses, notes, skills, milestones, alerts and contacts in your own Google Drive, syncs them between your devices, and saves a daily encrypted backup (14 days kept). Only your PIN opens them. Leave it off on a shared or work PC.</p>
   ${!DRV.cid?`<p class="mnote" style="margin:0 0 6px">One-time setup on a PC: create a free Google client ID (Claude gives you the steps), then paste it here.</p><div class="cvrow"><input id="dcid" placeholder="…apps.googleusercontent.com" autocomplete="off"><button class="btn" id="dcidsave" type="button">Save</button></div>${DRV.err?`<p class="mnote" style="color:#b45309">${esc(DRV.err)}</p>`:""}`
   :DRV.on?`<p class="mnote" style="margin:0;${DRV.err?"color:#b45309":""}"><b>${esc(st)}</b></p><div class="mrow"><button class="btn primary" id="dsync" type="button"${DBUSY?" disabled":""}>Sync now</button><button class="btn" id="doff" type="button">Turn off on this device</button></div>`
   :`<div class="mrow" style="margin-top:0"><button class="btn primary" id="don" type="button">Connect Google Drive</button><button class="btn" id="dcidclr" type="button">Change client ID</button></div>${DRV.err?`<p class="mnote" style="color:#b45309">${esc(DRV.err)}</p>`:""}`}</section>`}
