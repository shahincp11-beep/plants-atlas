/* ---------- map ---------- */
let map=null, mapFilter={kind:"all",cat:null,hire:false,q:""};
const AUS=[[142.5,-10.7],[143.5,-12.5],[143.8,-14],[145.3,-14.9],[145.4,-16.4],[146.1,-17.8],[146.3,-19],[147.4,-19.4],[148.7,-20.3],[149.5,-21.5],[150.8,-22.5],[151.2,-23.8],[152.9,-25.3],[153.1,-26.5],[153.6,-28.2],[153.4,-29.5],[153,-31],[152.5,-32.4],[151.3,-33.6],[151,-34.4],[150.6,-35.5],[150,-36.6],[149.9,-37.5],[148.2,-37.8],[146.4,-39.1],[145,-38.5],[144.5,-38.2],[143.5,-38.8],[141.5,-38.4],[140,-37.5],[139.6,-36.5],[138.9,-35.6],[138.5,-35],[138.1,-34.2],[137.6,-35],[137,-35.2],[137.5,-34],[137.8,-32.5],[137,-33.6],[136,-34.6],[135.8,-34.8],[135.2,-33.6],[134.2,-32.7],[132.5,-31.9],[131,-31.5],[129,-31.7],[127,-32.3],[125,-32.8],[123.6,-33.9],[121.9,-33.9],[120,-33.9],[118.5,-34.6],[117.5,-35.1],[116,-34.9],[115,-34.4],[115.6,-33.4],[115.7,-32],[115,-30],[114.9,-29],[114.2,-27.8],[113.4,-26],[113.7,-24.5],[113.5,-23],[114.1,-21.8],[116,-20.8],[117,-20.6],[118.8,-20.3],[121,-19.5],[122.2,-18],[123,-16.4],[124.5,-15.5],[125.5,-14.5],[126.9,-13.8],[128.2,-15],[129.5,-14.9],[130,-13.5],[130.8,-12.4],[132,-11.4],[133,-11.8],[135,-12.2],[136.7,-12.1],[136,-13.5],[135.5,-15],[137,-16],[138.5,-16.8],[140.8,-17.4],[141.5,-15],[141.6,-13],[142,-11.5]];
const TAS=[[144.6,-40.7],[146,-41.1],[148.3,-40.9],[148.3,-42.2],[147.8,-43.2],[146.9,-43.6],[146,-43.5],[145.2,-42.2],[144.7,-41.2]];
const ESRI="https://server.arcgisonline.com/ArcGIS/rest/services/";
const BASES={
 Satellite:()=>L.layerGroup([L.tileLayer(ESRI+"World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:"Imagery © Esri, Maxar, Earthstar Geographics"}),L.tileLayer(ESRI+"Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",{maxZoom:19})]),
 Light:()=>L.layerGroup([L.tileLayer(ESRI+"Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",{maxZoom:16,attribution:"© Esri and data partners"}),L.tileLayer(ESRI+"Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}",{maxZoom:16})]),
 Street:()=>L.tileLayer(ESRI+"World_Street_Map/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:"© Esri and data partners"})
};
let base=null,tileOk=false,tileErr=0,outline=null;
function setBase(name){
  if(!map)return;if(base)map.removeLayer(base);base=BASES[name]().addTo(map);
  const watch=l=>{l.on("tileload",()=>{tileOk=true;$("#mapnote").hidden=true});l.on("tileerror",()=>{tileErr++;if(!tileOk&&tileErr>3)useOutline()})};
  base.eachLayer?base.eachLayer(watch):watch(base);
  document.querySelectorAll("#basemaps button").forEach(b=>b.setAttribute("aria-pressed",b.textContent===name));
}
function useOutline(){if(outline)return;outline=L.layerGroup([AUS,TAS].map(r=>L.polygon(r.map(([lo,la])=>[la,lo]),{className:"outline",color:"#d6cfbd",weight:1.2,fillOpacity:1,interactive:false}))).addTo(map);
  const n=$("#mapnote");n.textContent="Map imagery is blocked in this preview. Satellite, light and street views load on your published website.";n.hidden=false}
function pinIcon(it){const cls=["pin",it.kind==="project"?"proj":"",it.office?"office":"",it.kind==="plant"&&it.st!=="op"?it.st:"",it.jobs.length?"hire":""].join(" ");
  return L.divIcon({className:"",html:`<span class="${cls}" style="--c:${col(it.cats[0])}"></span>`,iconSize:[16,16],iconAnchor:[8,8],popupAnchor:[0,-8]})}
function mapVisible(it){const f=mapFilter;
  if(f.kind==="plant"&&(it.kind!=="plant"||it.office))return false;if(f.kind==="office"&&!it.office)return false;if(f.kind==="mine")return false;if(f.kind==="project"&&it.kind!=="project")return false;
  if(f.hire&&!it.jobs.length)return false;if(f.cat&&!it.cats.includes(f.cat))return false;
  if(f.q){const hay=(it.n+" "+cos(it).map(coName).join(" ")+" "+it.loc+" "+it.cats.map(c=>CATS[c].l).join(" ")).toLowerCase();if(!hay.includes(f.q))return false}
  return true}
const GEO={"melbourne":[-37.814,144.963],"laverton north":[-37.835,144.79],"laverton":[-37.86,144.77],"tullamarine":[-37.7,144.88],"broadmeadows":[-37.68,144.92],"hallam":[-38.0,145.27],"clayton":[-37.925,145.12],"newcastle":[-32.927,151.776],"corio":[-38.07,144.36],"geelong":[-38.15,144.36],"south geelong":[-38.165,144.36],"mayfield":[-32.9,151.73],"footscray":[-37.8,144.9],"west footscray":[-37.8,144.875],"boronia":[-37.86,145.285],"silverwater":[-33.835,151.045],"bomaderry":[-34.85,150.61],"nowra":[-34.88,150.6],"rooty hill":[-33.77,150.84],"kemps creek":[-33.88,150.79],"docklands":[-37.815,144.945],"moree":[-29.46,149.84],"perth":[-31.95,115.86],"brisbane":[-27.47,153.025],"south brisbane":[-27.48,153.02],"spring hill":[-27.46,153.025],"camberwell":[-37.84,145.07],"gladstone":[-23.84,151.26],"curtis island":[-23.75,151.2],"epping":[-37.65,145.03],"dandenong south":[-38.02,145.21],"dandenong":[-37.99,145.21],"wetherill park":[-33.85,150.9],"sydney":[-33.87,151.21],"mulgrave":[-37.93,145.18],"ravenhall":[-37.77,144.75],"northgate":[-27.39,153.07],"berkeley vale":[-33.34,151.43],"matraville":[-33.96,151.23],"bondi junction":[-33.89,151.25],"grantham":[-27.58,152.2],"horsley park":[-33.84,150.85],"port melbourne":[-37.84,144.93],"chelsea heights":[-38.04,145.13],"rocklea":[-27.54,153.0],"henderson":[-32.16,115.77],"ringwood":[-37.815,145.23],"kurnell":[-34.01,151.2],"huntingwood":[-33.8,150.88],"west perth":[-31.95,115.84],"port kembla":[-34.47,150.89],"wollongong":[-34.42,150.89],"unanderra":[-34.45,150.85],"adelaide":[-34.93,138.6],"lucas heights":[-34.05,150.98],"cardiff":[-32.94,151.66],"port hedland":[-20.31,118.6],"pakenham":[-38.07,145.48],"koroit":[-38.29,142.37],"truganina":[-37.82,144.73],"bennetts green":[-32.995,151.69],"lytton":[-27.42,153.15],"karratha":[-20.74,116.85],"kurri kurri":[-32.82,151.48],"eraring":[-33.06,151.52],"lake macquarie":[-33.0,151.6],"carole park":[-27.62,152.93],"lake cowal":[-33.65,147.4],"mickleham":[-37.55,144.91],"auburn":[-33.85,151.03],"onslow":[-21.64,115.11],"orange":[-33.28,149.1],"moorabbin":[-37.94,145.06],"cooma":[-36.24,149.12],"yatala":[-27.75,153.22],"balcatta":[-31.87,115.82],"jundee":[-26.36,120.62],"rydalmere":[-33.81,151.03],"southbank":[-37.825,144.96],"osborne park":[-31.9,115.81],"brooklyn":[-37.82,144.85],"kewdale":[-31.98,115.95],"tighes hill":[-32.91,151.75],"rutherford":[-32.72,151.53],"williamstown":[-37.86,144.9],"south west wa":[-33.33,115.64],"murrin murrin":[-28.77,121.89],"goldfields":[-30.75,121.47],"maitland":[-32.73,151.55],"kwinana":[-32.24,115.77],"altona":[-37.87,144.83],"somerton":[-37.64,144.95],"campbellfield":[-37.66,144.96],"thomastown":[-37.68,145.01],"derrimut":[-37.8,144.77],"keilor park":[-37.72,144.85],"botany":[-33.95,151.2],"smithfield":[-33.85,150.94],"ingleburn":[-34.0,150.87],"kooragang":[-32.87,151.75],"tomago":[-32.82,151.72],"pinkenba":[-27.43,153.12],"narangba":[-27.2,152.96],"numurkah":[-36.09,145.44],"hastings":[-38.3,145.19],"bayswater":[-37.84,145.27],"scoresby":[-37.9,145.23],"braeside":[-38.0,145.12],"seven hills":[-33.77,150.94],"penrith":[-33.75,150.69],"blacktown":[-33.77,150.91],"parramatta":[-33.815,151.0],"liverpool":[-33.92,150.92],"campbelltown":[-34.07,150.82],"gosford":[-33.43,151.34],"hunter":[-32.75,151.4],"illawarra":[-34.5,150.85],"shoalhaven":[-34.87,150.6],"ipswich":[-27.61,152.76],"townsville":[-19.26,146.82],"darwin":[-12.46,130.84],"hobart":[-42.88,147.33],"canberra":[-35.28,149.13],"bunbury":[-33.33,115.64],"kalgoorlie":[-30.75,121.47],"albury":[-36.08,146.92],"wodonga":[-36.12,146.89],"bendigo":[-36.76,144.28],"ballarat":[-37.56,143.85],"morwell":[-38.24,146.4],"latrobe valley":[-38.2,146.4],"griffith":[-34.29,146.05],"wagga wagga":[-35.12,147.37],"narrabri":[-30.33,149.78],"tottenham":[-37.8,144.86]};
const GEO_KEYS=Object.keys(GEO).sort((a,b)=>b.length-a.length);
function jobGeo(j){const l=(j.loc||"").toLowerCase();for(const k of GEO_KEYS){if(new RegExp("(^|[^a-z])"+k+"($|[^a-z])").test(l))return GEO[k]}return null}
let JOBMK=null;
function buildJobMarkers(){JOBMK=[];const seen={};JOBS.forEach(j=>{if(isPoor(j))return;const g=jobGeo(j);if(!g)return;const key=g.join();const n=seen[key]=(seen[key]||0)+1;const ang=n*2.4,r=n>1?0.007*Math.sqrt(n):0;const m=matchOf(j);
  const mk=L.marker([g[0]+r*Math.sin(ang),g[1]+r*Math.cos(ang)],{icon:L.divIcon({className:"",html:`<span class="jpin b-${m.band}">${m.score}</span>`,iconSize:[28,20],iconAnchor:[14,10],popupAnchor:[0,-10]}),title:j.t,zIndexOffset:600});
  mk.bindPopup(()=>`<div class="jpop">${bandChip(m)} <b>${m.score}% match</b><h4>${esc(j.t)}</h4><p>${esc(jobCo(j))}<br>${esc(j.loc)}</p><a class="btn primary" href="${jobHref(j)}">Open job</a><p class="muted">Pinned to the suburb, not the exact site.</p></div>`,{maxWidth:280,minWidth:220});
  JOBMK.push({j,mk})})}
function resetJobMk(){if(JOBMK&&map)JOBMK.forEach(x=>map.removeLayer(x.mk));JOBMK=null;if(map&&mapFilter.jobs)drawMarkers()}
function drawMarkers(){if(!map)return;
  if(mapFilter.jobs){if(!JOBMK)buildJobMarkers();JOBMK.forEach(({j,mk})=>{const v=!mapFilter.q||(j.t+" "+jobCo(j)+" "+j.loc).toLowerCase().includes(mapFilter.q);if(v&&!map.hasLayer(mk))mk.addTo(map);if(!v&&map.hasLayer(mk))map.removeLayer(mk)})}else if(JOBMK)JOBMK.forEach(({mk})=>{if(map.hasLayer(mk))map.removeLayer(mk)});ITEMS.forEach(it=>{const v=mapVisible(it);if(v&&!map.hasLayer(it.m))it.m.addTo(map);if(!v&&map.hasLayer(it.m))map.removeLayer(it.m)});if(typeof drawMySites==="function"&&typeof MYSITES!=="undefined")drawMySites()}
function mapChips(){
  const f=mapFilter;const c=(label,pressed,act,dot)=>`<button class="chip" aria-pressed="${pressed}" data-act="${act}">${dot?`<i class="d" style="--c:${dot}"></i>`:""}${label}</button>`;
  $("#mapchips").innerHTML=c("Everything",f.kind==="all"&&!f.hire&&!f.cat,"all")+c("Plants",f.kind==="plant","kind:plant")+c("Projects",f.kind==="project","kind:project")+c("Offices",f.kind==="office","kind:office")+c("My sites",f.kind==="mine","kind:mine","#2a5bd7")+c("Hiring now",f.hire,"hire","#22c55e")+c("Jobs by match",!!f.jobs,"jobs","#7c3aed")+
   (f.cat?c(CATS[f.cat].l+" ✕",true,"cat:",col(f.cat)):"")+
   Object.keys(CATS).filter(k=>k!==f.cat).map(k=>c(CATS[k].l,false,"cat:"+k,col(k))).join("");
}
$("#mapchips").addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="all")mapFilter={kind:"all",cat:null,hire:false,q:mapFilter.q};
  else if(a.startsWith("kind:")){const k=a.slice(5);mapFilter.kind=mapFilter.kind===k?"all":k}
  else if(a==="hire")mapFilter.hire=!mapFilter.hire;
  else if(a==="jobs")mapFilter.jobs=!mapFilter.jobs;
  else if(a.startsWith("cat:"))mapFilter.cat=a.slice(4)||null;
  mapChips();drawMarkers()});
$("#mq").addEventListener("input",e=>{mapFilter.q=e.target.value.trim().toLowerCase();drawMarkers()});
function addMarker(it){const small=window.innerWidth<600;it.m=L.marker([it.lat,it.lon],{icon:pinIcon(it),title:it.n,riseOnHover:true,zIndexOffset:it.kind==="project"?400:0});
  it.m.bindPopup(()=>popupHTML(it),{maxWidth:small?290:350,minWidth:small?250:300,maxHeight:small?Math.round(window.innerHeight*.55):460,autoPanPaddingTopLeft:[20,120],autoPanPaddingBottomRight:[20,40]})}
function initMap(){
  if(typeof L==="undefined"){$("#map").innerHTML='<p style="padding:90px 20px">The map could not load. Check your internet connection and reload the page.</p>';return}
  map=L.map("map",{zoomControl:false,minZoom:3,maxBounds:[[-52,92],[2,178]]}).setView([-27,134],4);
  L.control.zoom({position:"topright"}).addTo(map);map.attributionControl.setPrefix(false);
  $("#basemaps").innerHTML=Object.keys(BASES).map(n=>`<button aria-pressed="false">${n}</button>`).join("");
  $("#basemaps").onclick=e=>{const b=e.target.closest("button");if(b)setBase(b.textContent)};
  setBase("Satellite");
  const small=window.innerWidth<600;
  ITEMS.forEach(it=>{it.m=L.marker([it.lat,it.lon],{icon:pinIcon(it),title:it.n,riseOnHover:true,zIndexOffset:it.kind==="project"?400:0});
    it.m.bindPopup(()=>popupHTML(it),{maxWidth:small?290:350,minWidth:small?250:300,maxHeight:small?Math.round(window.innerHeight*.55):460,autoPanPaddingTopLeft:[20,120],autoPanPaddingBottomRight:[20,40]})});
  drawMarkers();
}
function goTo(i){const it=ITEMS[i];location.hash="#map";
  if(!mapVisible(it)){mapFilter={kind:"all",cat:null,hire:false,q:""};$("#mq").value="";mapChips();drawMarkers()}
  setTimeout(()=>{if(!map)return;map.invalidateSize();map.flyTo([it.lat,it.lon],Math.max(map.getZoom(),11),{duration:.9});setTimeout(()=>it.m.openPopup(),950)},80)}
document.addEventListener("click",e=>{const g=e.target.closest("[data-go]");if(g){e.preventDefault();goTo(+g.dataset.go)}});

/* ---------- industries ---------- */
let indOpen=null;
function renderIndustries(){
  const V=$("#v-industries");
  if(indOpen){const k=indOpen,sites=ITEMS.filter(i=>i.cats.includes(k));const owners=[...new Set(sites.flatMap(cos))];const js=jobsOf(owners);
    V.innerHTML=`<div class="ind-head" style="--c:${col(k)}"><button class="back" id="indback">All industries</button><h1>${CATS[k].l}</h1><p>${SECTOR_TEXT[k]}</p>
      <div class="chips"><span class="tag" style="--c:${col(k)}">${sites.filter(s=>s.kind==="plant").length} plants</span><span class="tag" style="--c:${col(k)}">${sites.filter(s=>s.kind==="project").length} projects</span><span class="tag" style="--c:#22c55e">${js.length} jobs at these employers</span>
      <button class="btn primary" id="indmap">Show on map</button></div></div>
      ${sites.some(s=>s.kind==="project")?`<h2 class="section-title">Upcoming projects</h2><div class="grid">${sites.filter(s=>s.kind==="project").map(siteCard).join("")}</div>`:""}
      ${sites.some(s=>s.kind==="plant")?`<h2 class="section-title">Operating plants</h2><div class="grid">${sites.filter(s=>s.kind==="plant").map(siteCard).join("")}</div>`:""}
      <h2 class="section-title">Jobs at these employers</h2>${js.length?`<div class="joblist2">${js.map(jobRow).join("")}</div>`:`<div class="empty">No engineering ads found at these employers this month. Try their careers pages from any site card.</div>`}`;
    $("#indback").onclick=()=>{indOpen=null;renderIndustries();window.scrollTo(0,0)};
    $("#indmap").onclick=()=>{mapFilter={kind:"all",cat:k,hire:false,q:""};$("#mq").value="";mapChips();drawMarkers();location.hash="#map";setTimeout(()=>{if(map){map.invalidateSize();const b=L.latLngBounds(sites.map(s=>[s.lat,s.lon]));map.fitBounds(b,{padding:[60,60],maxZoom:9})}},80)};
    return}
  const keys=Object.keys(CATS).sort((a,b)=>ITEMS.filter(i=>i.cats.includes(b)).length-ITEMS.filter(i=>i.cats.includes(a)).length);
  V.innerHTML=`<div class="vhead"><div class="grow"><h1>Industries</h1><p>${Object.keys(CATS).length} sectors, from refineries, chemicals and food plants to EPCM firms and contractors. Open one to see its plants, projects and the employers hiring in it.</p></div></div>
   <div class="ind-grid">${keys.map(k=>{const s=ITEMS.filter(i=>i.cats.includes(k));const owners=[...new Set(s.flatMap(cos))];return `<button class="ind" style="--c:${col(k)}" data-ind="${k}">
    <span class="orb">${CATS[k].l[0]}</span><h3>${CATS[k].l}</h3><p>${SECTOR_TEXT[k]}</p>
    <span class="counts"><span><b>${s.filter(x=>x.kind==="plant").length}</b>plants</span><span><b>${s.filter(x=>x.kind==="project").length}</b>projects</span><span><b>${jobsOf(owners).length}</b>jobs</span></span></button>`}).join("")}</div>`;
}
$("#v-industries").addEventListener("click",e=>{const b=e.target.closest("[data-ind]");if(b){indOpen=b.dataset.ind;renderIndustries();window.scrollTo(0,0)}});

/* ---------- projects ---------- */
let projStage=null;
function renderProjects(){
  const V=$("#v-projects");const P=ITEMS.filter(i=>i.kind==="project");
  const order=STAGE_ORDER;const counts=order.map(s=>[s,P.filter(p=>p.sg===s).length]).filter(c=>c[1]);
  V.innerHTML=`<div class="vhead"><div class="grow"><h1>Upcoming projects</h1><p>${P.length} projects in the pipeline, sorted from closest to construction to earliest idea. Projects nearer the top hire sooner.</p></div></div>
   <div class="pipeline" aria-hidden="true">${counts.map(([s,n])=>`<i style="--sc:var(--s-${s});flex:${n}"></i>`).join("")}</div>
   <div class="chips" style="margin-bottom:6px"><button class="chip" aria-pressed="${!projStage}" data-stage="">All stages</button>${counts.map(([s,n])=>`<button class="chip" aria-pressed="${projStage===s}" data-stage="${s}"><i class="d" style="--c:var(--s-${s})"></i>${STAGES[s]} <span class="n">${n}</span></button>`).join("")}</div>
   ${order.filter(s=>!projStage||projStage===s).map(s=>{const ps=P.filter(p=>p.sg===s);if(!ps.length)return"";return `<div class="stagegroup" style="--sc:var(--s-${s})"><h2><i></i>${STAGES[s]}<small>${ps.length}</small></h2><p>${STAGE_TEXT[s]}</p><div class="grid">${ps.map(siteCard).join("")}</div></div>`}).join("")}`;
}
$("#v-projects").addEventListener("click",e=>{const b=e.target.closest("[data-stage]");if(b){projStage=b.dataset.stage||null;renderProjects()}});
