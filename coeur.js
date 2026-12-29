/* Le cœur de Mon Cap : dates, prières, tâches, kilomètres et rappels. Sans écran, pour pouvoir tout vérifier. */
const JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"],MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
const p2=n=>String(n).padStart(2,"0"),iso=d=>d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate()),dt=s=>{const[a,m,j]=s.split("-").map(Number);return new Date(a,m-1,j,12)};
const plusJ=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)},ecart=(a,b)=>Math.round((dt(b)-dt(a))/864e5),hm=d=>p2(d.getHours())+":"+p2(d.getMinutes());
const aHeure=(s,h)=>{const d=dt(s),[a,b]=h.split(":").map(Number);d.setHours(a,b,0,0);return d.getTime()},maj=s=>s?s[0].toUpperCase()+s.slice(1):s;
const dateFr=(s,auj)=>{const e=auj?ecart(auj,s):99;if(e===0)return"aujourd'hui";if(e===1)return"demain";if(e===-1)return"hier";const d=dt(s);return JOURS[d.getDay()]+" "+(d.getDate()===1?"1er":d.getDate())+" "+MOIS[d.getMonth()]};

/* ---- prières ---- */
const PRIERES=[["fajr","Fajr"],["dhuhr","Dhuhr"],["asr","Asr"],["maghrib","Maghrib"],["isha","Isha"]],NOMP=Object.fromEntries(PRIERES);
const VILLES=[["Tunis",36.8065,10.1815],["Ariana",36.8665,10.1647],["Béja",36.7256,9.1817],["Ben Arous",36.7531,10.2189],["Bizerte",37.2744,9.8739],["Gabès",33.8815,10.0982],["Gafsa",34.425,8.7842],["Hammamet",36.4,10.6167],["Jendouba",36.5011,8.7802],["Kairouan",35.6781,10.0963],["Kasserine",35.1676,8.8365],["Kébili",33.7044,8.969],["La Manouba",36.8081,10.0972],["Le Kef",36.1742,8.7049],["Mahdia",35.5047,11.0622],["Médenine",33.3549,10.5055],["Monastir",35.7643,10.8113],["Nabeul",36.4561,10.7376],["Sfax",34.7406,10.7603],["Sidi Bouzid",35.0382,9.4849],["Siliana",36.0849,9.3708],["Sousse",35.8256,10.6369],["Tataouine",32.9297,10.4518],["Tozeur",33.9197,8.1335],["Zaghouan",36.4029,10.1429],["Barcelone",41.3874,2.1686,"ES"],["Madrid",40.4168,-3.7038,"ES"],["Malaga",36.7213,-4.4214,"ES"],["Séville",37.3891,-5.9845,"ES"],["Valence",39.4699,-.3763,"ES"]];
function soleil(date,lat,lng,tz,angF,angI){
 const r=Math.PI/180,sin=x=>Math.sin(x*r),cos=x=>Math.cos(x*r),tan=x=>Math.tan(x*r),fix=(a,b)=>(a%b+b)%b,d=dt(date),J=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5+2440587.5-lng/360;
 const pos=j=>{const D=j-2451545,g=fix(357.529+.98560028*D,360),q=fix(280.459+.98564736*D,360),L=fix(q+1.915*sin(g)+.02*sin(2*g),360),e=23.439-36e-8*D,ra=Math.atan2(cos(e)*sin(L),cos(L))/r/15;return[Math.asin(sin(e)*sin(L))/r,q/15-fix(ra,24)]};
 const midi=t=>fix(12-pos(J+t)[1],24),ang=(a,t,s)=>{const c=pos(J+t)[0],x=(-sin(a)-sin(c)*sin(lat))/(cos(c)*cos(lat));return midi(t)+s*Math.acos(Math.max(-1,Math.min(1,x)))/r/15};
 const asr=t=>{const c=pos(J+t)[0];return ang(-Math.atan(1/(1+tan(Math.abs(lat-c))))/r,t,1)};
 let o={fajr:5/24,lever:6/24,dhuhr:.5,asr:13/24,maghrib:18/24,isha:18/24};
 for(let i=0;i<2;i++){o={fajr:ang(angF,o.fajr,-1),lever:ang(.833,o.lever,-1),dhuhr:midi(o.dhuhr),asr:asr(o.asr),maghrib:ang(.833,o.maghrib,1),isha:ang(angI,o.isha,1)};if(!i)for(const k in o)o[k]/=24}
 for(const k in o)o[k]=Math.round((o[k]+tz-lng/15)*60);return o}
const cacheP={};
function prieres(S,date){
 const v=VILLES.find(x=>x[0]===S.regl.ville)||VILLES[0],a=S.regl.ajust||{},cle=[date,v[0],JSON.stringify(a)].join();if(cacheP[cle])return cacheP[cle];
 const tz=-dt(date).getTimezoneOffset()/60,o=soleil(date,v[1],v[2],tz,18,v[3]==="ES"?17:18),r={};
 for(const k in o){const m=((o[k]+(+a[k]||0))%1440+1440)%1440;r[k]=p2(m/60|0)+":"+p2(m%60)}return cacheP[cle]=r}

/* ---- état ---- */
const neuf=(auj,ts)=>({v:1,debut:auj,debutTs:ts,nom:"",pret:false,reves:["Faire le tour du monde","Travailler et vivre en Espagne"],
 hab:[["lit","Faire mon lit","07:30"],["dentsm","Me brosser les dents, matin","07:45"],["pfe","Avancer sur mon stage PFE","08:15",[1,2,3,4,5]],["espagnol","Étudier l'espagnol","18:30"],["dentss","Me brosser les dents, soir","22:00"]].map(([id,nom,h,j])=>({id,nom,h,j:j||[0,1,2,3,4,5,6],rap:true,de:auj,fin:null})),
 taches:[],jours:{},regles:[],rattrape:{},pfe:{date:"",choix:"",parties:[]},
 etapes:["Atteindre le niveau B1 en espagnol","Terminer mon stage PFE","Avoir mon diplôme","Atteindre le niveau B2 en espagnol","Écrire mon CV en espagnol","Mettre mon profil LinkedIn en espagnol","Passer un examen officiel (DELE ou SIELE)","Envoyer 10 candidatures en Espagne","Passer un entretien en espagnol","Préparer les papiers et le visa","Faire ma valise"].map((nom,i)=>({id:"e"+i,nom,fait:0})),
 regl:{ville:"Tunis",ajust:{},rapP:{fajr:1,dhuhr:1,asr:1,maghrib:1,isha:1},prieres:true,relance:true,matin:"07:15",soir:"21:30",dimanche:"18:00",eau:{actif:true,but:8,de:"09:00",a:"21:00",pas:120},jeune:false,stage:{actif:true,j:[1,2,3,4,5],plages:[["08:00","12:00"],["14:00","17:00"]],seuil:15,pas:60,pauses:[],exclues:[]}}});
const jour=(S,d)=>S.jours[d]||(S.jours[d]={f:{},eau:0});
const vide={f:{},eau:0},voir=(S,d)=>S.jours[d]||vide;
const enRegles=(S,d,auj)=>S.regles.some(r=>d>=r.d&&(r.f?d<=r.f:d<=auj||ecart(auj,d)<21)),reglesEnCours=S=>S.regles.find(r=>!r.f);
const habDu=(S,d)=>{const w=dt(d).getDay();return S.hab.filter(h=>h.de<=d&&(!h.fin||d<h.fin)&&h.j.includes(w))};
const nomRef=(S,ref)=>{const[k,x]=ref.split(":"),id=x.split("@")[0];return k==="p"?NOMP[id]:k==="h"?S.hab.find(h=>h.id===id)?.nom||"Habitude":S.taches.find(t=>t.id===id)?.nom||"Tâche"};
/* Tout ce qui est à faire un jour donné : [{ref,nom,h,fait,type}] */
function duJour(S,d,auj){
 const J=voir(S,d),l=[];
 if(J.clos&&d<auj)for(const ref of J.clos)l.push({ref,nom:nomRef(S,ref),type:ref[0],h:ref[0]==="p"?prieres(S,d)[ref.slice(2).split("@")[0]]:S.hab.find(h=>"h:"+h.id+"@"+d===ref)?.h||"",fait:!!J.f[ref]});
 else{if(S.regl.prieres&&!enRegles(S,d,auj)){const p=prieres(S,d);const fin=S.regles.find(r=>r.fts&&iso(new Date(r.fts))===d),apres={fajr:"lever",dhuhr:"asr",asr:"maghrib",maghrib:"isha"};for(const[k,n]of PRIERES)if(!fin||!apres[k]||aHeure(d,p[apres[k]])>fin.fts)l.push({ref:`p:${k}@${d}`,nom:n,type:"p",h:p[k],fait:!!J.f[`p:${k}@${d}`]})}
  for(const h of habDu(S,d))l.push({ref:`h:${h.id}@${d}`,nom:h.nom,type:"h",h:h.h,fait:!!J.f[`h:${h.id}@${d}`]})}
 for(const t of S.taches){const retard=d===auj&&t.d<auj&&(!t.fait||t.fd===auj);if(t.d===d||retard)l.push({ref:"t:"+t.id,nom:t.nom,type:"t",h:t.h||"",fait:!!t.fait,retard:retard?t.d:null})}
 return l}
/* Avant l'installation, rien n'est « oublié ». */
const avantDebut=(S,o,d)=>d===S.debut&&o.h&&aHeure(d,o.h)<S.debutTs;
function cloturer(S,auj){let n=0;for(let d=S.debut;d<auj;d=plusJ(d,1)){const J=jour(S,d);if(J.clos)continue;J.clos=duJour(S,d,auj).filter(o=>o.type!=="t"&&(o.fait||!avantDebut(S,o,d))).map(o=>o.ref);n++}return n}
const oublis=(S,d)=>{const J=voir(S,d);return(J.clos||[]).filter(r=>!J.f[r])};
function aRattraper(S,auj){const l=[];for(let d=S.debut;d<auj;d=plusJ(d,1))for(const r of oublis(S,d))if(r[0]==="p"&&!S.rattrape[r])l.push(r);return l}
function cocher(S,ref,oui,ts,auj){
 if(ref[0]==="t"){const t=S.taches.find(t=>"t:"+t.id===ref);if(!t)return false;t.fait=oui?ts:0;t.fd=oui?auj:null;return true}
 const d=ref.split("@")[1];if(!/^\d{4}-\d\d-\d\d$/.test(d||""))return false;const J=jour(S,d);if(oui)J.f[ref]=ts;else delete J.f[ref];return true}
function appliquer(S,journal,auj){for(const x of journal){if(x.a==="fait")cocher(S,x.ref,true,x.ts,iso(new Date(x.ts)));if(x.a==="eau"&&x.date)jour(S,x.date).eau++}return journal.length}

/* ---- kilomètres ---- */
const KM={p:15,h:15,t:20,eau:15,humeur:5,plein:30};
function kmJour(S,d,auj){
 const J=S.jours[d];let k=0;const l=duJour(S,d,auj);
 for(const o of l)if(o.type!=="t"&&o.fait)k+=KM[o.type];
 for(const t of S.taches)if(t.fait&&t.fd===d)k+=KM.t;
 for(const p of S.pfe.parties)for(const x of p.e)if(x.fait&&x.fd===d)k+=KM.t;
 if(J){if(S.regl.eau.actif&&J.eau>=S.regl.eau.but)k+=KM.eau;if(J.humeur)k+=KM.humeur}
 if(S.regl.prieres&&enRegles(S,d,auj)&&J)k+=5*KM.p;
 if(l.length>2&&l.every(o=>o.fait))k+=KM.plein;return k}
function kmTotal(S,auj){let k=0;for(let d=S.debut;d<=auj;d=plusJ(d,1))k+=kmJour(S,d,auj);return k}
const ROUTE=[["Tunis",36.8,10.2],["Rome",41.9,12.5],["Athènes",38,23.7],["Istanbul",41,29],["Le Caire",30,31.2],["Dubaï",25.2,55.3],["New Delhi",28.6,77.2],["Bangkok",13.8,100.5],["Singapour",1.35,103.8],["Bali",-8.4,115.2],["Sydney",-33.9,151.2],["Auckland",-36.8,174.8],["Honolulu",21.3,202.1],["Los Angeles",34,241.8],["Mexico",19.4,260.9],["La Havane",23.1,277.6],["Lima",-12,283],["Buenos Aires",-34.6,301.6],["Rio de Janeiro",-22.9,316.8],["Dakar",14.7,342.6],["Marrakech",31.6,352],["Lisbonne",38.7,350.9],["Séville",37.4,354],["Madrid",40.4,356.3],["Barcelone",41.4,362.2]];
const distance=(a,b)=>{const r=Math.PI/180,x=Math.sin((b[1]-a[1])*r/2)**2+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.sin((b[2]-a[2])*r/2)**2;return Math.round(12742*Math.asin(Math.sqrt(x))/10)*10};
const TRAJETS=ROUTE.slice(1).map((b,i)=>distance(ROUTE[i],b)),TOUR=TRAJETS.reduce((a,b)=>a+b,0);
function position(km){const tours=Math.floor(km/TOUR);let r=km%TOUR,i=0;while(r>=TRAJETS[i]){r-=TRAJETS[i];i++}return{tours,i,fait:r,long:TRAJETS[i],reste:TRAJETS[i]-r,de:ROUTE[i][0],vers:ROUTE[i+1][0]}}
/* Jour où chaque ville du premier tour a été atteinte */
function tampons(S,auj){const o=[[ROUTE[0][0],S.debut]];let k=0,i=0,seuil=TRAJETS[0];for(let d=S.debut;d<=auj&&i<TRAJETS.length;d=plusJ(d,1)){k+=kmJour(S,d,auj);while(i<TRAJETS.length&&k>=seuil){i++;o.push([ROUTE[i][0],d]);seuil+=TRAJETS[i]||0}}return o}

/* ---- suites et bilans ---- */
function serie(S,id,auj){const h=S.hab.find(h=>h.id===id);if(!h)return 0;let n=0;for(let d=auj;d>=S.debut;d=plusJ(d,-1)){const du=voir(S,d).clos?voir(S,d).clos.includes(`h:${id}@${d}`):habDu(S,d).includes(h),ok=voir(S,d).f[`h:${id}@${d}`];if(ok)n++;else if(du&&d!==auj)break}return n}
const part=(S,d,auj)=>{const l=duJour(S,d,auj).filter(o=>!o.retard);return l.length?l.filter(o=>o.fait).length/l.length:null};
const DURS=["mal","stress","fatigue"];
const joursDurs=(S,auj)=>{let n=0;for(let i=0;i<7;i++)if(["mal","stress"].includes(voir(S,plusJ(auj,-i)).humeur?.h))n++;return n};

/* ---- mon PFE, en petites étapes ---- */
const pfeListe=S=>S.pfe.parties.flatMap(p=>p.e.map(x=>({id:x.id,nom:x.nom,fait:x.fait,fd:x.fd,pid:p.id,partie:p.nom,a:p.a||""})));
const pfeSuite=S=>{const l=pfeListe(S).filter(x=>!x.fait);return l.find(x=>x.id===S.pfe.choix)||l[0]||null};
/* Les parties commencées et pas finies */
const pfeEnCours=(S,auj)=>S.pfe.parties.filter(p=>p.de&&p.de<=auj&&p.e.some(x=>!x.fait));
/* Lit un plan collé. « # Partie (14/12/2026 au 15/01/2027) », puis « - étape » ou « [x] étape déjà faite » */
function lirePlan(texte){
 const L=String(texte).slice(0,40000).split(/\r?\n/).map(x=>x.trim()).filter(Boolean),diese=L.some(x=>/^#/.test(x)),puce=/^(?:\[( |x|X)?\]|[-•*–])\s*(?:\[( |x|X)?\]\s*)?/,parties=[];let date="";
 const jma=s=>{const m=/^(\d{1,2})\/(\d{1,2})\/(20\d\d)$/.exec(s);if(!m)return"";const d=new Date(+m[3],m[2]-1,+m[1],12);return d.getMonth()===m[2]-1?iso(d):""};
 for(const x of L){const so=/^#*\s*soutenance\s*:\s*(\S+)$/i.exec(x);if(so&&jma(so[1])){date=jma(so[1]);continue}
  const estTitre=diese?/^#/.test(x):!puce.test(x);
  if(estTitre){let nom=x.replace(/^#+\s*/,""),de="",a="";const m=/\s*\((\S+)\s*(?:au|à|-|>)\s*(\S+)\)\s*$/.exec(nom);if(m&&jma(m[1])&&jma(m[2])&&jma(m[1])<=jma(m[2])){de=jma(m[1]);a=jma(m[2]);nom=nom.slice(0,m.index)}nom=nom.trim().slice(0,80);if(nom&&parties.length<40)parties.push({nom,de,a,e:[]});continue}
  const p=parties[parties.length-1];if(!p||p.e.length>=60)continue;const m=puce.exec(x),nom=x.slice(m?m[0].length:0).trim().slice(0,140);if(nom)p.e.push({nom,fait:m&&/x/i.test((m[1]||"")+(m[2]||""))?1:0})}
 return{date,parties:parties.filter(p=>p.e.length)}}
/* Rythme : combien d'étapes par semaine pour finir une semaine avant la soutenance */
function pfeCompte(S,auj){const l=pfeListe(S),faits=l.filter(x=>x.fait).length,j=S.pfe.date?ecart(auj,S.pfe.date):null,reste=l.length-faits;return{n:l.length,faits,reste,jours:j,semaines:j==null?null:Math.floor((j-7)/7),parSem:j==null||j<14||!reste?null:Math.ceil(reste/Math.floor((j-7)/7))}}
/* Coche une étape ; l'habitude « PFE » du jour se coche avec elle. Rend vrai si l'habitude vient d'être cochée. */
function cocherPas(S,id,oui,ts,auj){for(const p of S.pfe.parties){const x=p.e.find(x=>x.id===id);if(!x)continue;x.fait=oui?ts:0;x.fd=oui?auj:null;const ref="h:pfe@"+auj;if(oui&&habDu(S,auj).some(h=>h.id==="pfe")&&!voir(S,auj).f[ref]){cocher(S,ref,true,ts,auj);return true}return false}return false}

/* ---- bilan de la semaine, du lundi au dimanche ---- */
const dimancheDe=d=>plusJ(d,(7-dt(d).getDay())%7);
function bilan(S,fin,auj){
 const jours=Array.from({length:7},(_,i)=>plusJ(fin,i-6)),vus=jours.filter(d=>d>=S.debut&&d<=auj),M={},dans=x=>x.fait&&x.fd>=jours[0]&&x.fd<=fin;let km=0,eau=0;
 for(const d of vus){km+=kmJour(S,d,auj);if(S.regl.eau.actif&&voir(S,d).eau>=S.regl.eau.but)eau++;
  for(const o of duJour(S,d,auj)){if(o.type==="t"||!o.fait&&(d===auj||avantDebut(S,o,d)))continue;const c=o.ref.split("@")[0],m=M[c]=M[c]||{cle:c,type:o.type,nom:o.nom,fait:0,total:0,min:[]},ts=voir(S,d).f[o.ref];m.total++;if(o.fait){m.fait++;const x=new Date(ts);if(ts>1&&iso(x)===d)m.min.push(x.getHours()*60+x.getMinutes())}}}
 const l=Object.values(M),fait=l.reduce((a,m)=>a+m.fait,0),total=l.reduce((a,m)=>a+m.total,0);
 return{jours,nb:vus.length,km,eau,fait,total,pct:total?Math.round(fait/total*100):null,taches:S.taches.filter(dans).length,pas:pfeListe(S).filter(dans).length,humeurs:jours.map(d=>voir(S,d).humeur?.h||""),
  reussi:l.filter(m=>m.total>=2&&m.fait/m.total>=.8).sort((a,b)=>b.fait/b.total-a.fait/a.total||b.fait-a.fait).slice(0,4),oublie:l.filter(m=>m.total-m.fait>=2).sort((a,b)=>(b.total-b.fait)-(a.total-a.fait)||a.fait/a.total-b.fait/b.total).slice(0,3)}}
/* Un seul petit changement, choisi d'après ce qui est le plus oublié */
function proposer(S,b){
 if(b.nb<3)return null;
 for(const m of b.oublie){if(m.type!=="h"||m.fait/m.total>.67)continue;const h=S.hab.find(h=>"h:"+h.id===m.cle&&!h.fin);if(!h)continue;
  if(h.h&&!h.rap)return{t:"rap",id:h.id,nom:h.nom,h:h.h};
  const l=[...m.min].sort((x,y)=>x-y),med=l.length>=2?Math.round(l[l.length>>1]/15)*15:null,de=h.h?h.h.split(":")[0]*60+ +h.h.split(":")[1]:null;if(de==null&&med==null)continue;
  const vrai=med!=null&&(de==null||Math.abs(med-de)>=30),a=Math.max(300,Math.min(1410,vrai?med:de>=1260?de-60:de+60));if(a===de)continue;return{t:"heure",id:h.id,nom:h.nom,de:h.h,a:p2(a/60|0)+":"+p2(a%60),vrai}}
 const p=b.oublie.find(m=>m.type==="p");if(!p)return null;const k=p.cle.slice(2);return{t:S.regl.rapP[k]?"conseil":"rapP",id:k,nom:p.nom}}

/* ---- « jeudi je dois… » ---- */
const sansAcc=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[’`]/g,"'");
function comprendre(texte,auj){
 let brut=texte.replace(/\s+/g," ").trim(),d=null,h="",j=null;
 /* sansAcc garde la même longueur : on peut couper le vrai texte au même endroit */
 brut=brut.normalize("NFC");const prends=(re,f)=>{const t=sansAcc(brut);if(t.length!==brut.length)return false;const m=re.exec(t);if(!m)return false;if(f(m)===false)return false;brut=(brut.slice(0,m.index)+" "+brut.slice(m.index+m[0].length)).replace(/\s+/g," ").trim();return true};
 const MS=MOIS.map(sansAcc),JS="dimanche|lundi|mardi|mercredi|jeudi|vendredi|samedi",wj=dt(auj).getDay();
 const futur=(a,m,x)=>{const t=new Date(a,m,x,12);return t.getMonth()===m&&x>0?iso(t):null};
 if(!prends(/\b(tous les jours|chaque jour|quotidiennement)( de la semaine)?\b/,m=>{j=m[2]?[1,2,3,4,5]:[0,1,2,3,4,5,6]})&&!prends(/\b(en semaine|du lundi au vendredi)\b/,()=>{j=[1,2,3,4,5]})&&!prends(/\b(tous les|chaque) week-?ends?\b/,()=>{j=[0,6]}))
  prends(new RegExp(`\\b(?:tous les|toutes les|chaque|les) ((?:${JS})s?(?:(?:,| et|, et) (?:les )?(?:${JS})s?)*)\\b`),m=>{j=[...new Set((m[1].match(new RegExp(JS,"g"))).map(x=>JOURS.indexOf(x)))].sort()});
 if(!j){
  prends(/\bapres[- ]demain\b/,()=>{d=plusJ(auj,2)})||prends(/\bdemain\b/,()=>{d=plusJ(auj,1)})||prends(/\b(aujourd'? ?hui)\b/,()=>{d=auj})||
  prends(/\bdans (un|une|deux|trois|quatre|cinq|six|\d{1,3}) (jour|semaine|mois)s?\b/,m=>{const n={un:1,une:1,deux:2,trois:3,quatre:4,cinq:5,six:6}[m[1]]||+m[1];if(m[2]==="mois"){const x=dt(auj),q=x.getDate();x.setDate(1);x.setMonth(x.getMonth()+n);x.setDate(Math.min(q,new Date(x.getFullYear(),x.getMonth()+1,0).getDate()));d=iso(x)}else d=plusJ(auj,n*(m[2]==="jour"?1:7))})||
  prends(new RegExp(`\\b(?:(?:${JS}) )?(?:le )?(\\d{1,2}|1er) (${MS.join("|")})(?: (20\\d\\d))?\\b`),m=>{const x=parseInt(m[1]),mo=MS.indexOf(m[2]),a=+m[3]||dt(auj).getFullYear();d=futur(a,mo,x);if(d&&d<auj&&!m[3])d=futur(a+1,mo,x);return!!d})||
  prends(/\b(?:le )?(\d{1,2})\/(\d{1,2})(?:\/(20\d\d|\d\d))?\b/,m=>{let a=m[3]?+m[3]%100+2000:dt(auj).getFullYear();d=futur(a,m[2]-1,+m[1]);if(d&&d<auj&&!m[3])d=futur(a+1,m[2]-1,+m[1]);return!!d})||
  prends(new RegExp(`\\b(?:ce |le )?(${JS})(?: (prochain|qui vient))?(?: le)?(?: (\\d{1,2}))?(?![\\dh:])\\b`),m=>{const n=(JOURS.indexOf(m[1])-wj+7)%7||7;d=plusJ(auj,n);if(m[3]){for(let k=1;k<400;k++){const x=plusJ(auj,k-1);if(dt(x).getDate()===+m[3]&&dt(x).getDay()===JOURS.indexOf(m[1])){d=x;break}}}})||
  prends(/\b(la )?semaine prochaine\b/,()=>{d=plusJ(auj,(8-wj)%7||7)})||prends(/\bce week-?end\b/,()=>{d=plusJ(auj,wj===0?0:6-wj)})||
  prends(/\ble (\d{1,2})(?= |$|,)(?! ?(h|eme|e |%|euros|dinars|fois|janv|fevr|mars|avr|mai|juin|juil|aout|sept|octo|nove|dece))/,m=>{const x=dt(auj);d=futur(x.getFullYear(),x.getMonth(),+m[1]);if(!d||d<auj)d=futur(x.getFullYear()+(x.getMonth()===11?1:0),(x.getMonth()+1)%12,+m[1]);return!!d})}
 const heure=(a,b)=>a<24&&b<60?p2(a)+":"+p2(b):null;
 prends(/\b(?:a |vers |des )?(\d{1,2}) ?(?:h|heures?)(?: ?(\d{2}))?( et demie| et quart)?( du soir| de l'apres-midi)?(?![a-z0-9])/,m=>{let a=+m[1],b=m[3]===" et demie"?30:m[3]?15:+m[2]||0;if(m[4]&&a<12)a+=12;h=heure(a,b)||"";return!!h})||prends(/\b(?:a |vers )?(\d{1,2}):(\d{2})\b/,m=>{h=heure(+m[1],+m[2])||"";return!!h})||prends(/\b(?:a |vers )midi\b/,()=>{h="12:00"})||
 prends(/\bce soir\b/,()=>{h="20:00";d=d||auj})||prends(/\bce matin\b/,()=>{h="09:00";d=d||auj})||prends(/\bcet apres-midi\b/,()=>{h="15:00";d=d||auj})||(d||j)&&(prends(/(^| )(le )?soir(?= je| il|,|$)/,()=>{h="20:00"})||prends(/(^| )(le )?matin(?= je| il|,|$)/,()=>{h="09:00"})||prends(/(^| )(l')?apres-midi(?= je| il|,|$)/,()=>{h="15:00"}));
 prends(/^[\s,.:;-]+/,()=>{});let enc=true;
 while(enc)enc=prends(/^(?:,|:|-|que |et |alors |donc |je dois |j'ai |il faut que je |il faut |faut que je |faut |je vais |je veux |rappelle[- ]moi (?:de |d'|que je )|rappelle[- ]moi |n'oublie pas (?:de |d')|ne pas oublier (?:de |d')|penser a |pense a )/,()=>{});
 brut=brut.replace(/[\s,;:-]+$/,"").replace(/\s+(à|a|le|pour|de|vers)$/i,"");
 return{nom:maj(brut),d:j?null:d||auj,dit:!!(d||j),h,j}}

/* ---- rappels, préparés pour 21 jours ---- */
const choisir=(l,n)=>l[((n%l.length)+l.length)%l.length];
function rappels(S,mots,maintenant,web){
 const auj=iso(new Date(maintenant)),R=S.regl,items=[],faits=[],mets=(t,o)=>{if(t>maintenant-(web?18e4:0))items.push({t,...o})},jn=d=>ecart("2026-01-01",d),qui=S.nom?" "+S.nom:"";
 for(const o of duJour(S,auj,auj))if(o.fait)faits.push(o.ref);
 for(const t of S.taches)if(t.fait&&!faits.includes("t:"+t.id)&&t.d>=auj)faits.push("t:"+t.id);
 const suite=serie(S,"espagnol",auj),pas=pfeSuite(S),txPas=pas?`Prochaine étape : ${pas.nom}.`:"";
 for(let i=0;i<21;i++){
  const d=plusJ(auj,i),J=voir(S,d),liste=duJour(S,d,auj),p=prieres(S,d),n=jn(d),regles=enRegles(S,d,auj),jeune=R.jeune&&!regles;
  if(R.matin&&!J.humeur)mets(aHeure(d,R.matin),{type:"matin",canal:"jour",ecran:"humeur",prive:true,titre:`Bonjour${qui} ! Comment tu te sens ?`,texte:choisir(mots.matin,n)});
  for(const o of liste){if(o.fait)continue;
   if(o.type==="p"){const k=o.ref.slice(2).split("@")[0];if(!R.rapP[k])continue;const t=aHeure(d,o.h),b={type:"priere",ref:o.ref,canal:"priere",ecran:"jour"};
    mets(t,{...b,titre:`C'est l'heure ${/^[AI]/.test(o.nom)?"d'":"de "}${o.nom}`,texte:`Il est ${o.h}. Coche quand tu as prié.`});
    if(R.relance){const suivante={fajr:"lever",dhuhr:"asr",asr:"maghrib",maghrib:"isha"}[k],t2=suivante?aHeure(d,p[suivante])-30*6e4:t+90*6e4;if(t2>t+20*6e4)mets(t2,{...b,titre:suivante?`Il reste 30 min pour ${o.nom}`:"Pense à Isha avant de dormir",texte:choisir(mots.priere,n+k.length)})}}
   if(o.type==="h"){const id=o.ref.slice(2).split("@")[0],h=S.hab.find(x=>x.id===id);if(!h?.rap||!h.h)continue;const esp=id==="espagnol",b={type:"tache",ref:o.ref,canal:"tache",ecran:"jour"},t=aHeure(d,h.h);
    mets(t,{...b,titre:o.nom,texte:esp?(i===0&&suite>1?`${suite} jours de suite : continue ! `:"")+choisir(mots.espagnol,n):id==="pfe"&&txPas||choisir(mots.tache,n+id.length)});
    if(R.relance)mets(t+60*6e4,{...b,titre:`N'oublie pas : ${o.nom}`,texte:esp?choisir(mots.espagnol,n+3):choisir(mots.relance,n+id.length)})}
   if(o.type==="t"&&!o.retard){const x=S.taches.find(x=>"t:"+x.id===o.ref);if(x.rap===false)continue;const b={type:"tache",ref:o.ref,canal:"tache",ecran:"jour",important:true};
    if(x.h){const t=aHeure(d,x.h);if(x.av)mets(t-x.av*6e4,{...b,titre:o.nom,texte:x.av>=1440?`C'est demain à ${x.h}.`:`C'est à ${x.h}.`});mets(t,{...b,titre:o.nom,texte:"C'est l'heure."});if(R.relance)mets(t+60*6e4,{...b,titre:`N'oublie pas : ${o.nom}`,texte:choisir(mots.relance,n)})}
    else{mets(aHeure(d,"09:00"),{...b,titre:o.nom,texte:"C'est prévu aujourd'hui."});if(R.relance)mets(aHeure(d,"17:30"),{...b,titre:`N'oublie pas : ${o.nom}`,texte:choisir(mots.relance,n)})}}}
  /* rappel de la veille pour une tâche d'un jour plus lointain que la fenêtre : inutile, la liste se refait à chaque ouverture */
  if(R.eau.actif){const E=R.eau,b={type:"eau",date:d,canal:"eau",ecran:"eau",titre:"Un verre d'eau ?"};if(!(i===0&&J.eau>=E.but)){if(jeune)for(let t=aHeure(d,p.maghrib)+20*6e4;t<=aHeure(d,"23:30");t+=45*6e4)mets(t,b);else for(let t=aHeure(d,E.de);t<=aHeure(d,E.a);t+=Math.max(30,E.pas)*6e4)mets(t,b)}}
  if(R.dimanche&&dt(d).getDay()===0&&ecart(S.debut,d)>=2)mets(aHeure(d,R.dimanche),{type:"semaine",canal:"jour",ecran:"bilan",titre:"Ton bilan de la semaine est prêt",texte:"Regarde ce que tu as réussi, et un petit changement pour la semaine prochaine."});
  if(R.soir){const ts=aHeure(d,R.soir);mets(ts,{type:"bilan",canal:"jour",ecran:"jour",liste:liste.filter(o=>!o.fait&&(o.type!=="p"||aHeure(d,o.h)<ts)).slice(0,30).map(o=>({ref:o.ref,nom:o.nom})),bravo:choisir(mots.bravo,n)})}
  /* Une page web ne peut pas mesurer le temps de téléphone : rappels réguliers pendant le stage */
  const G=R.stage;if(web&&G.actif&&G.j.includes(dt(d).getDay())&&!G.pauses.includes(d))for(const[ip,[a,b]]of G.plages.entries()){const t0=aHeure(d,a),t1=aHeure(d,b);let k=0;for(let t=t0;t<t1-10*6e4;t+=Math.max(15,G.pas)*6e4,k++)if(!(S.focus?.fin>t&&t>S.focus.fin-26*6e4))mets(t,{type:"stage",canal:"stage",ecran:"stage",titre:k?"Tu es sur ton téléphone ?":"C'est l'heure du stage",texte:!k&&(ip||!S.hab.some(h=>h.id==="pfe"&&!h.fin&&h.rap&&h.h))&&txPas||choisir(mots.stage,n+k)})}
  const enc=reglesEnCours(S);if(enc&&ecart(enc.d,d)>=6)mets(aHeure(d,"18:00"),{type:"regles",canal:"jour",ecran:"regles",prive:true,titre:"Tes règles sont finies ?",texte:"Si oui, touche ici : les prières reviennent dans ta journée."})}
 if(S.focus?.fin)mets(S.focus.fin,{type:"focus",canal:"stage",ecran:"stage",titre:"25 minutes sans téléphone, bravo !",texte:"Prends 5 minutes de pause : lève-toi, bois un verre d'eau."});
 items.sort((a,b)=>a.t-b.t);
 return{items,faits,eau:{date:auj,bus:voir(S,auj).eau,but:R.eau.but},stage:{actif:R.stage.actif,jours:R.stage.j,plages:R.stage.plages,seuil:R.stage.seuil,pauses:R.stage.pauses,exclues:R.stage.exclues,messages:mots.stage}}}
if(typeof module!=="undefined")module.exports={iso,dt,plusJ,ecart,prieres,neuf,jour,duJour,cloturer,oublis,aRattraper,cocher,appliquer,kmJour,kmTotal,position,tampons,serie,comprendre,rappels,ROUTE,TRAJETS,TOUR,enRegles,part,joursDurs,pfeSuite,pfeCompte,pfeEnCours,lirePlan,cocherPas,dimancheDe,bilan,proposer};
