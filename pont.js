/* Remplace la partie Android quand l'appli est une page installée */
const installee=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
window.Android=(()=>{
 let journal=[],gard=null,abonne=false,inst=null,tEnvoi=0;const sw="serviceWorker"in navigator&&location.protocol!=="file:";
 const relit=async()=>{journal=await lis1("journal")||[];window.arrive?.()};
 const envoi=tout=>{clearTimeout(tEnvoi);tEnvoi=0;if(gard)envoie(gard).catch(()=>{})};
 let essaiAb=null;const abonner1=async()=>{if(!gard||!SERVEUR||!window.PushManager||Notification.permission!=="granted")return;let s=await gard.pushManager.getSubscription();if(!s)s=await gard.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:CLE_PUB});abonne=!!s;await envoie(gard)};
 /* Une seule inscription à la fois ; si Google ne répond pas en 20 s, on pourra réessayer */
 const abonner=()=>essaiAb||(essaiAb=Promise.race([abonner1(),new Promise((_,non)=>setTimeout(()=>non(Error("trop long")),20000))]).finally(()=>{essaiAb=null}));
 if(sw){let avait=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(avait)change1();avait=true});
  navigator.serviceWorker.addEventListener("message",e=>{if(e.data?.a==="arrive")relit();if(e.data?.a==="aller")relit().then(()=>window.aller(e.data.ecran||"jour"))});
  /* La nouvelle version s'ouvre toute seule, mais jamais pendant qu'on écrit */
  const change1=()=>{if(F||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName))setTimeout(change1,1000);else setTimeout(()=>location.reload(),500)};
  addEventListener("load",()=>{const v=document.documentElement.dataset.v,a=localStorage.getItem("mon-cap-v");localStorage.setItem("mon-cap-v",v);if(S?.pret&&a!==v)toast("Mon Cap est à jour.")});
  addEventListener("load",()=>navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(async r=>{document.addEventListener("visibilitychange",()=>{if(!document.hidden)r.update().catch(()=>{})});
   gard=await navigator.serviceWorker.ready;abonne=!!await gard.pushManager?.getSubscription();await abonner().catch(()=>{});await relit();if(!abonne)redessine()}).catch(()=>{}));
  /* Sans serveur, les rappels marchent au moins tant que l'appli est ouverte */
  setInterval(()=>{if(!abonne&&window.Notification?.permission==="granted"){gard?.active?.postMessage("sonne");if(SERVEUR&&gard&&!document.hidden)abonner().then(()=>{if(abonne)redessine()}).catch(()=>{})}},20000)}
 const redessine=()=>{if(!F&&S&&(!S.pret&&R.etape===2||sous==="tel"||vue==="jour"&&S.pret))dessine()};
 navigator.storage?.persist?.().catch(()=>{});
 addEventListener("beforeinstallprompt",e=>{e.preventDefault();inst=e;redessine()});addEventListener("appinstalled",()=>{inst=null;toast("C'est installé. Cherche Mon Cap parmi tes applis.");redessine()});
 document.addEventListener("visibilitychange",()=>{if(document.hidden){if(tEnvoi)envoi()}else relit()});
 /* Le bouton retour du téléphone */
 let garde=false;const dedans=()=>F||S?.pret&&(sous||vue!=="jour");document.addEventListener("click",()=>setTimeout(()=>{if(dedans()&&!garde){history.pushState({cap:1},"");garde=true}},0));
 addEventListener("popstate",()=>{if(!garde)return;garde=false;window.retour();if(dedans()){history.pushState({cap:1},"");garde=true}});
 return{web:true,lire:()=>localStorage.getItem("mon-cap")||"",ecrire(s){try{localStorage.setItem("mon-cap",s);return true}catch{return false}},
  journal:()=>JSON.stringify(journal),journalLu(n){journal=journal.slice(n);change("journal",v=>(v||[]).slice(n)).then(()=>{if(gard)envoie(gard)}).catch(()=>{})},
  planifier(s){const p=JSON.parse(s);change("plan",()=>p).then(async()=>{const f=new Set(p.faits);await change("tard",v=>(v||[]).filter(o=>!f.has(o.ref)));if(gard)for(const n of await gard.getNotifications())if(f.has(n.tag))n.close();clearTimeout(tEnvoi);tEnvoi=setTimeout(envoi,document.hidden?0:2500)}).catch(()=>{});return true},
  permissions:()=>JSON.stringify({web:true,notif:window.Notification?.permission==="granted",refuse:window.Notification?.permission==="denied",abonne,serveur:!!SERVEUR,installe:installee(),peut:!!inst,usage:true,batterie:true}),
  demander(q){if(q==="notif"&&window.Notification)Notification.requestPermission().then(r=>{if(r==="granted")return abonner();if(r==="denied")toast("Chrome bloque les rappels. Touche l'icône à gauche de l'adresse, puis Notifications.")}).catch(()=>toast("Il faut Internet pour activer les rappels. Réessaie.")).then(()=>redessine());
   if(q==="installe"){if(inst){inst.prompt();inst=null}else toast("Ouvre le menu ⋮ de Chrome, puis « Ajouter à l'écran d'accueil ».")}},
  stage:()=>JSON.stringify({enCours:false,precis:true}),applis:()=>"[]",
  async essaiNotif(){if(!gard||Notification.permission!=="granted")return;if(!abonne&&SERVEUR)await abonner().catch(()=>{});if(!abonne&&SERVEUR)return toast("Je n'arrive pas à activer les rappels. Vérifie Internet et réessaie.");if(abonne){try{await envoie(gard,true);const r=await fetch(SERVEUR+"/essai",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id:await lis1("id")})});if(!r.ok)throw 0;await change("essai",()=>Date.now()+60e3);return toast("Ferme l'appli maintenant : le rappel arrive dans 10 secondes.")}catch{toast("Le serveur ne répond pas. Vérifie Internet.")}}else gard.showNotification("Ça marche !",{body:"Tes rappels arriveront comme ce message.",icon:"icones/carnet-192.png",badge:"icones/badge.png",tag:"essai"})},
  ouvrir(u){if(u.startsWith("tel:"))location.href=u;else open(u,"_blank","noopener")},vibrer(){navigator.vibrate?.(12)},version:()=>document.documentElement.dataset.v||"",
  sauvegarder(n,s){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([s],{type:"application/json"}));a.download=n;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);window.sauve(true)},
  restaurer(){const i=document.createElement("input");i.type="file";i.accept=".json,application/json";i.onchange=async()=>{const f=i.files[0];if(f&&f.size<2e7)window.recu(await f.text())};i.click()}}})();
