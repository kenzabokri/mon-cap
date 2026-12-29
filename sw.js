/* Le gardien : garde l'appli dans le téléphone et montre les rappels. */
importScripts("base.js?v=942ab065");
const V="mon-cap-942ab065",FICHIERS=["./","index.html","manifest.webmanifest","style.css","base.js","pont.js","mots.js","monde.js","coeur.js","app.js","polices/Figtree.woff2","polices/Bricolage.woff2","icones/carnet-192.png","icones/badge.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FICHIERS.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith("mon-cap-")&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.open(V).then(async c=>(e.request.mode==="navigate"?await c.match("index.html"):await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))});
self.addEventListener("message",e=>{if(e.data==="maj")self.skipWaiting();if(e.data==="sonne")e.waitUntil(sonner())});
self.addEventListener("sync",e=>{if(e.tag==="envoi")e.waitUntil(envoie(self.registration,true).then(ok=>{if(!ok)throw Error("plus tard")}))});
self.addEventListener("pushsubscriptionchange",e=>e.waitUntil(self.registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:CLE_PUB}).then(()=>envoie(self.registration,true))));

const RETARD=90*60e3,montre=(titre,o)=>self.registration.showNotification(titre,{icon:"icones/carnet-192.png",badge:"icones/badge.png",lang:"fr",...o});
let file=Promise.resolve();const sonner=()=>file=file.then(sonner1,sonner1);
async function sonner1(){
 const t=Date.now(),lim=t+MARGE,plan=await lis1("plan")||{},journal=await lis1("journal")||[],tard=await lis1("tard")||[],faits=new Set([...(plan.faits||[]),...journal.filter(x=>x.a==="fait").map(x=>x.ref)]);let depuis=0;
 await change("traite",v=>{depuis=v||t-60e3;return Math.max(depuis,lim)});const dus=new Map();
 for(const o of[...(plan.items||[]),...tard]){if(o.t<=depuis||o.t>lim||t-o.t>(o.important?8*RETARD:RETARD)||o.ref&&faits.has(o.ref))continue;const c=o.ref||o.type;if(!dus.has(c)||dus.get(c).t<o.t)dus.set(c,o)}
 await change("tard",v=>(v||[]).filter(o=>o.t>lim));let n=0;
 for(const[c,o]of dus){let{titre,texte}=o,actions=[];
  if(o.type==="eau"){const E=plan.eau||{},bus=(E.date===o.date?E.bus:0)+journal.filter(x=>x.a==="eau"&&x.date===o.date).length;if(bus>=(E.but||8))continue;texte=bus?`Tu as bu ${bus} ${bus>1?"verres":"verre"} sur ${E.but||8}.`:"Ton premier verre de la journée.";actions=[{action:"eau",title:"J'ai bu un verre"}]}
  else if(o.type==="bilan"){const r=(o.liste||[]).filter(x=>!faits.has(x.ref));titre=r.length?r.length===1?"Il reste une chose à faire":`Il reste ${r.length} choses à faire`:"Tout est coché, bravo !";texte=r.length?r.map(x=>x.nom).join(", "):o.bravo}
  else if(o.type==="regles"){titre="Mon Cap";texte="Une petite question pour toi."}
  else if(o.ref)actions=[{action:"fait",title:o.type==="priere"?"J'ai prié":"C'est fait"},{action:"tard",title:"Dans 15 min"}];
  await montre(titre,{body:texte,tag:c,renotify:true,data:o,actions});n++}
 return n}
self.addEventListener("push",e=>e.waitUntil((async()=>{
 let essai=false;await change("essai",v=>{if(v&&v>Date.now()){essai=true;return 0}});
 /* Le serveur regroupe ce qui tombe dans les 90 secondes : on montre aussi les vrais rappels tout proches */
 if(essai){await sonner();return montre("Ça marche !",{body:"Tes rappels arriveront comme ce message, même quand l'appli est fermée.",tag:"essai"})}
 /* Chrome exige un message à chaque réveil : s'il n'y a rien à rappeler, un mot doux */
 if(!await sonner())await montre("Mon Cap",{body:"Tu avances bien. Passe voir ta journée quand tu veux.",tag:"mot",silent:true})})()));
self.addEventListener("notificationclick",e=>{const o=e.notification.data||{},t=Date.now();e.notification.close();e.waitUntil((async()=>{
 const pages=await self.clients.matchAll({type:"window",includeUncontrolled:true});
 if(e.action){if(e.action==="fait")await change("journal",v=>[...(v||[]),{a:"fait",ref:o.ref,ts:t}]);if(e.action==="eau")await change("journal",v=>[...(v||[]),{a:"eau",date:o.date,ts:t}]);if(e.action==="tard")await change("tard",v=>[...(v||[]),{...o,t:t+15*60e3}]);await envoie(self.registration);for(const p of pages)p.postMessage({a:"arrive"});return}
 const p=pages[0];if(p){await p.focus().catch(()=>{});p.postMessage({a:"aller",ecran:o.ecran||"jour"})}else await self.clients.openWindow("./#"+(o.ecran||"jour"))})())});
