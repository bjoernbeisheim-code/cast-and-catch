const DB_KEY="fishing-log-catches-v1";
let catches=[];
let gps=null;
let photoData=null;
const $=id=>document.getElementById(id);
const pages=["home","map","add","catches","stats","settings"];

function load(){try{catches=JSON.parse(localStorage.getItem(DB_KEY)||"[]")}catch{catches=[]}render()}
function save(){try{localStorage.setItem(DB_KEY,JSON.stringify(catches));return true}catch(e){toast("Speicher voll oder Foto zu groß. Bitte kleineres Bild verwenden.");return false}}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600)}
function go(page){pages.forEach(p=>$("page-"+p).classList.toggle("active",p===page));document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.tab===page));if(page==="map")renderMap();if(page==="stats")renderStats();if(page==="catches")renderList("all-catches",catches)}
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.tab)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
function localDateInput(d=new Date()){const off=d.getTimezoneOffset();return new Date(d.getTime()-off*60000).toISOString().slice(0,16)}
$("caught-at").value=localDateInput();
$("gps-button").addEventListener("click",getGPS);
function getGPS(){if(!navigator.geolocation){$("gps-status").textContent="GPS im Browser nicht verfügbar";return}
$("gps-status").textContent="Standort wird ermittelt …";
navigator.geolocation.getCurrentPosition(pos=>{gps={lat:pos.coords.latitude,lon:pos.coords.longitude,accuracy:pos.coords.accuracy};$("gps-status").textContent=`Position erfasst (±${Math.round(gps.accuracy)} m)`;toast("GPS-Position erfasst")},err=>{$("gps-status").textContent="Standort nicht verfügbar – Berechtigung prüfen";toast("GPS konnte nicht ermittelt werden")},{enableHighAccuracy:true,timeout:12000,maximumAge:60000})}
$("photo").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;if(file.size>8*1024*1024){toast("Bitte ein Foto unter 8 MB wählen.");e.target.value="";return}
photoData=await compressImage(file);$("photo-preview").src=photoData;$("photo-preview").classList.remove("hidden")});
function compressImage(file){return new Promise(resolve=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{const max=1500,scale=Math.min(1,max/Math.max(img.width,img.height)),canvas=document.createElement("canvas");canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);URL.revokeObjectURL(url);resolve(canvas.toDataURL("image/jpeg",.78))};img.src=url})}
$("catch-form").addEventListener("submit",e=>{e.preventDefault();const item={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),species:$("species").value,length:Number($("length").value),weight:$("weight").value?Number($("weight").value):null,lure:$("lure").value.trim(),date:new Date($("caught-at").value).toISOString(),lat:gps?.lat??null,lon:gps?.lon??null,notes:$("notes").value.trim(),photo:photoData};
catches.unshift(item);if(save()){e.target.reset();$("caught-at").value=localDateInput();$("photo-preview").classList.add("hidden");$("photo-preview").removeAttribute("src");photoData=null;gps=null;$("gps-status").textContent="Noch nicht erfasst · optional";render();go("home");toast("Fang lokal gespeichert ✓")}});
function render(){const species=new Set(catches.map(c=>c.species));$("total-count").textContent=catches.length;$("species-count").textContent=species.size;renderList("recent-catches",catches.slice(0,4));renderList("all-catches",catches)}
function renderList(id,list){const el=$(id);if(!list.length){el.className="catch-list empty";el.textContent="Noch keine Fänge gespeichert.";return}
el.className="catch-list";el.innerHTML=list.map(c=>`<article class="catch-card">${c.photo?`<img src="${c.photo}" alt="">`:`<div class="fish-placeholder">🐟</div>`}<div class="catch-main"><b>${esc(c.species)}</b><small>${fmtDate(c.date)} · ${esc(c.lure||"Köder nicht angegeben")}</small>${c.lat!==null?`<small>📍 ${c.lat.toFixed(4)}, ${c.lon.toFixed(4)}</small>`:""}</div><div class="catch-size">${Math.round(c.length)} cm</div></article>`).join("")}
function renderStats(){const species=groupCount(catches,"species"),lures=groupCount(catches.filter(c=>c.lure),"lure");$("stats-total").textContent=catches.length;$("stats-species").textContent=Object.keys(species).length;$("species-stats").innerHTML=statRows(species);let best={};catches.forEach(c=>{if(!best[c.species]||c.length>best[c.species].length)best[c.species]=c});$("records").innerHTML=Object.keys(best).length?Object.entries(best).sort((a,b)=>b[1].length-a[1].length).map(([k,v])=>`<div class="stat-line"><span>${esc(k)}</span><b>${Math.round(v.length)} cm</b></div>`).join(""):"Noch keine Daten.";$("lure-stats").innerHTML=statRows(lures)}
function groupCount(arr,key){return arr.reduce((o,c)=>(o[c[key]]=(o[c[key]]||0)+1,o),{})}
function statRows(obj){const entries=Object.entries(obj).sort((a,b)=>b[1]-a[1]);return entries.length?entries.map(([k,v])=>`<div class="stat-line"><span>${esc(k)}</span><b>${v}</b></div>`).join(""):"Noch keine Daten."}
function renderMap(){const points=catches.filter(c=>Number.isFinite(c.lat)&&Number.isFinite(c.lon));const panel=$("map-panel");if(!navigator.onLine){panel.innerHTML='<div class="map-placeholder"><span>📴</span><b>Offline-Kartenansicht</b><p>Fangdaten bleiben verfügbar. Die Kartenkacheln werden geladen, sobald du wieder online bist.</p></div>';renderList("map-catch-list",points);return}
if(!points.length){panel.innerHTML='<div class="map-placeholder"><span>🗺️</span><b>Noch keine Fangstellen</b><p>Erfasse einen Fang mit GPS-Position, dann erscheint er hier.</p></div>';renderList("map-catch-list",[]);return}
const center=points[0];const markers=points.map(c=>`<a href="https://www.openstreetmap.org/?mlat=${c.lat}&mlon=${c.lon}#map=15/${c.lat}/${c.lon}" target="_blank" rel="noopener">📍 ${esc(c.species)} · ${Math.round(c.length)} cm · ${fmtDate(c.date)}</a>`).join("");
panel.innerHTML=`<div class="map-placeholder"><span>🌍</span><b>${points.length} gespeicherte Fangstellen</b><p>Die interaktive Karte mit allen Pins öffnet OpenStreetMap in einem neuen Tab.</p><a class="secondary-btn" style="text-decoration:none" href="https://www.openstreetmap.org/?mlat=${center.lat}&mlon=${center.lon}#map=12/${center.lat}/${center.lon}" target="_blank" rel="noopener">Karte öffnen</a></div>`;
renderList("map-catch-list",points)}
function fmtDate(s){return new Date(s).toLocaleString("de-DE",{dateStyle:"medium",timeStyle:"short"})}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("export-button").addEventListener("click",()=>{const blob=new Blob([JSON.stringify({app:"CAST & CATCH",version:1,exportedAt:new Date().toISOString(),catches},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="cast-and-catch-sicherung.json";a.click();URL.revokeObjectURL(url);toast("Sicherung exportiert")});
$("import-file").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());const incoming=Array.isArray(data)?data:data.catches;if(!Array.isArray(incoming))throw Error();if(!confirm(`${incoming.length} Einträge importieren? Vorhandene Fänge bleiben erhalten.`))return;const ids=new Set(catches.map(c=>c.id));incoming.forEach(c=>{if(!ids.has(c.id))catches.push(c)});catches.sort((a,b)=>new Date(b.date)-new Date(a.date));if(save()){render();toast("Sicherung importiert")}}catch{toast("Datei konnte nicht gelesen werden.")}e.target.value=""});
$("delete-all").addEventListener("click",()=>{if(confirm("Wirklich alle lokal gespeicherten Fänge und Fotos löschen?")){catches=[];save();render();toast("Lokale Einträge gelöscht")}});
function onlineState(){ $("connection").textContent=navigator.onLine?"● Online":"● Offline bereit";$("connection").style.color=navigator.onLine?"#63784a":"#b18b45";if($("page-map").classList.contains("active"))renderMap()}
window.addEventListener("online",onlineState);window.addEventListener("offline",onlineState);
if("serviceWorker"in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
load();onlineState();