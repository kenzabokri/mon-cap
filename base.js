/* Mémoire commune à l'écran et au gardien (sw.js), et envoi des heures au serveur */
const SERVEUR="https://mon-cap.sol-et-ayla.workers.dev",CLE_PUB="BMNqIW_jXDNXIy5Sk0fi1u6oX_V93sKX0Pqa0fyk8j9gXcExbK_0hUkguQE7HYMsOapJWi5A7KINhK2sgVmDdF4";
const base=()=>new Promise((ok,non)=>{const r=indexedDB.open("mon-cap",1);r.onupgradeneeded=()=>r.result.createObjectStore("b");r.onsuccess=()=>ok(r.result);r.onerror=()=>non(r.error)});
/* Lit puis change une valeur, d'un seul coup */
async function change(cle,f){const d=await base();try{return await new Promise((ok,non)=>{const t=d.transaction("b","readwrite"),s=t.objectStore("b"),q=s.get(cle);let v;q.onsuccess=()=>{v=f(q.result);if(v!==undefined)s.put(v,cle)};t.oncomplete=()=>ok(v);t.onerror=t.onabort=()=>non(t.error)})}finally{d.close()}}
async function lis1(cle){const d=await base();try{return await new Promise((ok,non)=>{const q=d.transaction("b").objectStore("b").get(cle);q.onsuccess=()=>ok(q.result);q.onerror=()=>non(q.error)})}finally{d.close()}}
const MARGE=90e3;
/* Le serveur reçoit seulement des heures : pas de texte, pas de nom */
async function heures(){const t=Date.now(),plan=await lis1("plan")||{},tard=await lis1("tard")||[],faits=new Set([...(plan.faits||[]),...(await lis1("journal")||[]).filter(x=>x.a==="fait").map(x=>x.ref)]);
 const l=[...(plan.items||[]),...tard].filter(o=>o.t>t&&!(o.ref&&faits.has(o.ref))).map(o=>Math.round(o.t/1000)).sort((a,b)=>a-b),r=[];for(const x of l)if(!r.length||x-r[r.length-1]>MARGE/1000)r.push(x);return r.slice(0,1200)}
async function envoie(reg,force){
 if(!SERVEUR)return false;const sub=await reg.pushManager?.getSubscription();if(!sub)return false;
 const id=await change("id",v=>v||[...crypto.getRandomValues(new Uint8Array(24))].map(x=>x.toString(16).padStart(2,"0")).join("")),t=await heures(),dit=sub.endpoint+t.join();
 if(!force&&await lis1("envoye")===dit)return true;
 try{const r=await fetch(SERVEUR+"/rappels",{method:"POST",keepalive:true,headers:{"content-type":"application/json"},body:JSON.stringify({id,adresse:sub.endpoint,t})});if(!r.ok)throw 0;await change("envoye",()=>dit);return true}
 catch{await change("envoye",()=>"");try{await reg.sync?.register("envoi")}catch{}return false}}
