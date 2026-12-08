/* 10-navigatie.js — Navigatie en weergave.
   Alle bestanden in bron/js worden op volgorde samengevoegd tot één script (één scope). */
/* ---------- navigatie ---------- */
let view='home',st={};
const NAV=[['home','Home',I.home],['oef','Oefen',I.oef],['paden','Paden',I.pad],['kaart','Kaarten',I.kaart],['zoek','Zoeken',I.search],['meer','Meer',I.meer]];
const navEl=document.getElementById('nav');
navEl.innerHTML=NAV.map(([k,l,i])=>`<button data-v="${k}" ${k==='zoek'?'class="desk"':''}>${i}<span>${l}</span></button>`).join('');
const PARENT={sess:'oef',quiz:'oef',dlgs:'oef',dlg:'oef',gram:'oef',les:'oef',mc:'oef',zin:'oef',omzet:'oef',reis:'oef',cult:'oef',media:'oef',klank:'oef',vertaal:'oef',print:'kaart',spel:'oef',mem:'oef',race:'oef',inzicht:'meer',beheer:'meer',mijlpalen:'meer',deel:'meer',gat:'oef',beeld:'oef',plaat:'oef',examen:'oef',exam:'oef',cert:'oef',seizoen:'oef',szquiz:'oef',vv:'oef',stories:'oef',story:'oef',path:'paden',luister:'oef',weak:'oef',toets:'home',own:'kaart',zoek:'zoek'};
function setNav(){if(typeof syncUI==='function')syncUI();const cur=st&&st.ret?'paden':PARENT[view]||view;for(const b of navEl.children){const on=b.dataset.v===cur;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')}}
const motionOk=()=>!navigator.webdriver&&!(matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
/* ---------- adres per scherm: terugknop van browser/telefoon en deelbare links ----------
   Elk scherm krijgt een adres als #/paden of #/path?p=week1. De geschiedenis staat ook in HST,
   zodat 'terug' de vorige toestand (filters, voortgang) herstelt. */
const RP={path:['p'],les:['l'],dlg:['t'],story:['id'],kaart:['cat','q'],zoek:['q'],media:['tab'],cult:['tab'],mc:['kind'],beeld:['th'],seizoen:['id'],exam:['lv'],cert:['lv']};
/* Oefeningen starten na herladen niet vanzelf opnieuw; dan kom je op home (met 'Ga verder waar je was'). */
const EXER=new Set(['sess','quiz','gat','toets','mem','race','weak','plaat','exam','szquiz','stepdone']);
const hashOf=(v,s)=>{const q=new URLSearchParams();for(const k of RP[v]||[])if(s&&typeof s[k]==='string'&&s[k])q.set(k,s[k]);const t=q.toString();return v==='home'&&!t?'#/':'#/'+v+(t?'?'+t:'')};
function parseHash(h){const m=/^#\/([a-z]*)(?:\?(.*))?$/.exec(h||'');if(!m)return null;const v=m[1]||'home';if(!(v in V))return null;const s={},q=new URLSearchParams(m[2]||'');for(const k of RP[v]||[]){const x=q.get(k);if(x)s[k]=x.slice(0,200)}return[v,s]}
const HST=[];let HPOS=0;
function record(push){const h=hashOf(view,st);try{if(push){HPOS++;HST.length=HPOS;HST[HPOS]={v:view,s:st,h};history.pushState({am:HPOS},'',h)}else{HST[HPOS]={v:view,s:st,h};history.replaceState({am:HPOS},'',h)}}catch{}}
/* Na een filter of zoekopdracht het adres bijwerken zonder nieuwe stap in de geschiedenis. */
function syncHash(){const h=hashOf(view,st);if(location.hash!==h)try{if(HST[HPOS])HST[HPOS].h=h;history.replaceState({am:HPOS},'',h)}catch{}}
function go(v,s){
 /* Is het doel precies het vorige scherm, dan gaan we echt terug (zelfde als de terugknop). */
 const prev=HST[HPOS-1],onlyRoute=!s||Object.keys(s).every(k=>(RP[v]||[]).includes(k));
 if(prev&&onlyRoute&&!EXER.has(v)&&history.state&&history.state.am===HPOS&&prev.h===hashOf(v,s)){history.back();return}
 const run=()=>{const same=v===view;view=v;st=s||{};record(!same);if(!same)stat('v',v);focusNew=true;render();scrollTo(0,0)};if(document.startViewTransition&&motionOk()&&v!==view)document.startViewTransition(run);else run()}
addEventListener('popstate',e=>{const sh=document.getElementById('sheet');if(sh)sh.remove();const i=e.state&&e.state.am,ent=typeof i==='number'?HST[i]:null;
 if(ent&&ent.h===location.hash){HPOS=i;view=ent.v;st=ent.s}else{const r=parseHash(location.hash)||['home',{}];view=EXER.has(r[0])?'home':r[0];st=r[1];if(typeof i==='number')HPOS=i;HST[HPOS]={v:view,s:st,h:location.hash}}
 stat('v',view);focusNew=true;const run=()=>{render();scrollTo(0,0)};if(document.startViewTransition&&motionOk())document.startViewTransition(run);else run()});
const V={};
/* Indeling op brede schermen: 'wide' = volle breedte met kolommen, 'read' = zelfde linkerkant maar smaller (lezen),
   'focus' = oefening, gecentreerd. Op de telefoon is alles één kolom. */
const WIDE=new Set(['home','mijlpalen','oef','kaart','paden','zoek','vv','gram','dlgs','stories','cult','reis','media','klank','meer','inzicht','spel','beheer','beeld','examen','seizoen']);
const READ=new Set(['path','dlg','story','own','print','deel','cert']);
const layout=()=>WIDE.has(view)||view==='les'&&st.n===undefined?'wide':READ.has(view)?'wide read':'focus';
const DEPS={home:['facts','paths','sz'],oef:['sz'],seizoen:['sz'],szquiz:['sz'],paden:['paths'],path:['paths','les','dlg'],dlgs:['dlg'],dlg:['dlg'],gram:['les'],les:['les'],mc:['ext','vv'],zin:['ext'],omzet:['ext'],reis:['ext'],cult:['ext','facts'],media:['media'],klank:['ext'],vertaal:['ext','dlg','vv'],vv:['vv'],stories:['vv'],story:['vv'],luister:['ext','dlg'],zoek:['dlg','vv','les','ext','paths','media','pics'],meer:['paths'],mijlpalen:['paths','les'],gat:['vv'],beeld:['pics'],plaat:['pics']};
function render(){setNav();if(typeof selHide==='function')selHide();app.className=layout();const need=(DEPS[view]||[]).filter(n=>!D[n]);
 if(NEEDALL(view)&&GOT.size<3){const v=view,s0=st;app.innerHTML='<p class="loading" role="status">Laden…</p>';allCards().then(()=>{if(view===v&&st===s0)render()},loadError);return}
 if(need.length){const v=view,s0=st;app.innerHTML='<p class="loading" role="status">Laden…</p>';Promise.all(need.map(load)).then(()=>{if(view===v&&st===s0)render()},loadError);return}
 (V[view]||V.home)()}
function loadError(){app.className='focus';app.innerHTML=`<div class="result stack"><h1>Laden lukte niet</h1><p class="muted">De inhoud kon niet worden opgehaald. Controleer je internetverbinding en probeer het opnieuw.</p><div class="stack" style="margin-top:22px"><button class="btn" data-reload="1">Opnieuw proberen</button></div></div>`}
/* Na een schermwissel gaat de focus naar de paginatitel (of de vraag), zodat een schermlezer het nieuwe scherm meldt.
   Binnen hetzelfde scherm (volgende vraag, filter) blijft de focus waar hij is. */
let focusNew=false;
/* Afrikaanse tekst krijgt lang="af" (WCAG 3.1.2), ook in lijsten en vensters die later worden ingevoegd. */
const AFSEL='.af,.ex,.hello',markAf=r=>{if(r.matches&&r.matches(AFSEL)&&!r.lang)r.lang='af';r.querySelectorAll&&r.querySelectorAll(AFSEL).forEach(e=>{if(!e.lang)e.lang='af'})};
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)markAf(n)}).observe(document.body,{childList:true,subtree:true});
const draw=h=>{app.innerHTML=h;if(focusNew){focusNew=false;const t=app.querySelector('h1')||app.querySelector('.card.q')||app.querySelector('.result');if(t){if(!t.hasAttribute('tabindex'))t.setAttribute('tabindex','-1');t.focus({preventScroll:true})}}};
const CATI={"Basis & zinnen": "<path d=\"M4 5h16v10H9l-5 4z\"/><path d=\"M8 9h8M8 12h5\"/>", "Begroetingen & conversatie": "<path d=\"M3 6h11v7H7l-4 3z\"/><path d=\"M10 16h4l4 3v-3h3V9h-4\"/>", "Eten & drinken": "<path d=\"M6 3v8M4 3v5a2 2 0 004 0V3M6 11v10\"/><path d=\"M17 21V3c-2 1-3 3.5-3 7h3\"/>", "Reis & vervoer": "<path d=\"M3 15l18-7-2 9-6-2-3 4v-5\"/>", "Natuur & weer": "<circle cx=\"8\" cy=\"8\" r=\"3\"/><path d=\"M8 2v1.5M2 8h1.5M3.8 3.8l1 1M12.2 3.8l-1 1\"/><path d=\"M8 19h10a3.5 3.5 0 00-.8-6.9A5 5 0 008 13.5 3 3 0 008 19z\"/>", "Huis & wonen": "<path d=\"M3 11l9-7 9 7\"/><path d=\"M5 10v10h14V10\"/><path d=\"M10 20v-6h4v6\"/>", "Situaties": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M15.5 8.5l-2 5-5 2 2-5z\"/>", "Werk & kantoor": "<rect x=\"3\" y=\"7\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"M9 7V5h6v2M3 12h18\"/>", "Getallen & tijd": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>", "Winkelen": "<path d=\"M5 8h14l-1 12H6z\"/><path d=\"M9 8V6a3 3 0 016 0v2\"/>", "Zuid-Afrika & cultuur": "<path d=\"M2 19l5-7 3 3 4-7 8 11z\"/><circle cx=\"17\" cy=\"6\" r=\"2\"/>", "Uitspraken & idiomen": "<path d=\"M7 7c-2 1-3 3-3 6h4v4H4M17 7c-2 1-3 3-3 6h4v4h-4\"/>", "Gevoelens & emoties": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8.5 14.5c2 2 5 2 7 0M9 9.5h.01M15 9.5h.01\"/>", "Technologie & online": "<rect x=\"7\" y=\"2.5\" width=\"10\" height=\"19\" rx=\"2\"/><path d=\"M11 18.5h2\"/>", "Gezondheid & medisch": "<path d=\"M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z\"/><path d=\"M9 11h2l1-2 1.5 4 1-2H16\"/>", "Sport & hobby's": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7l4 3-1.5 5h-5L8 10z\"/>", "Bijvoeglijke naamwoorden": "<path d=\"M4 19l5-14 5 14M6 14h6\"/><path d=\"M15 15a2.5 2.5 0 105 0v-4M20 19v-4\"/>", "Werkwoorden": "<path d=\"M5 12h11M12 6l6 6-6 6\"/>", "Media & entertainment": "<path d=\"M9 18V5l11-2v13\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><circle cx=\"17\" cy=\"16\" r=\"3\"/>", "Grammatica": "<path d=\"M2.5 5.5c3-1.2 6.2-1 9.5 1 3.3-2 6.5-2.2 9.5-1V19c-3-1.2-6.2-1-9.5 1-3.3-2-6.5-2.2-9.5-1z\"/><path d=\"M12 6.5V20\"/>", "Vocabulaire": "<rect x=\"4\" y=\"3\" width=\"16\" height=\"14\" rx=\"2\"/><path d=\"M8 21h8M8 7h8M8 11h5\"/>", "Liefde & relaties": "<path d=\"M12 20s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 9c0 6-8 11-8 11z\"/>", "Kleding & mode": "<path d=\"M8 3l-5 4 3 3 2-1v12h8V9l2 1 3-3-5-4c-1 2-2.5 3-4 3s-3-1-4-3z\"/>", "Feesten & tradities": "<rect x=\"3\" y=\"9\" width=\"18\" height=\"12\" rx=\"1.5\"/><path d=\"M12 9v12M3 13h18M12 9c-1-3-5-4-5-1.5S12 9 12 9zM12 9c1-3 5-4 5-1.5S12 9 12 9z\"/>", "School & onderwijs": "<path d=\"M2 9l10-5 10 5-10 5z\"/><path d=\"M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6\"/>", "Geld & bankieren": "<rect x=\"2.5\" y=\"6\" width=\"19\" height=\"12\" rx=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"2.5\"/><path d=\"M6 9.5v5M18 9.5v5\"/>", "Familie & kinderen": "<circle cx=\"8\" cy=\"7\" r=\"3\"/><circle cx=\"17\" cy=\"9\" r=\"2.3\"/><path d=\"M2.5 20a5.5 5.5 0 0111 0M13.5 20a4 4 0 017.5-1.5\"/>", "Dieren & safari": "<circle cx=\"7\" cy=\"9\" r=\"2\"/><circle cx=\"12\" cy=\"6\" r=\"2\"/><circle cx=\"17\" cy=\"9\" r=\"2\"/><path d=\"M12 12c-3.5 0-6 4-4.5 6 1 1.5 3 .5 4.5.5s3.5 1 4.5-.5c1.5-2-1-6-4.5-6z\"/>", "Lichaam": "<circle cx=\"12\" cy=\"4.5\" r=\"2\"/><path d=\"M5 8.5l7 1 7-1M12 9.5V14M12 14l-3.5 7M12 14l3.5 7\"/>", "Politiek & recht": "<path d=\"M12 3v18M5 21h14M4 7h16\"/><path d=\"M6 7l-3 7a3 3 0 006 0zM18 7l-3 7a3 3 0 006 0z\"/>", "Formeel & zakelijk": "<path d=\"M4 4h11l5 5v11H4z\"/><path d=\"M15 4v5h5M8 13h8M8 17h5\"/>", "Nood & veiligheid": "<path d=\"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z\"/><path d=\"M12 8v5M12 16h.01\"/>", "Valse vrienden": "<path d=\"M4 8h13l-3-3M20 16H7l3 3\"/>", "Beurtkrag & nuts": "<path d=\"M13 2L4 14h7l-1 8 9-12h-7z\"/>", "Eigen kaarten": "<path d=\"M4 20h4L19 9l-4-4L4 16z\"/><path d=\"M13 7l4 4\"/>"};
const catIcon=c=>ic(CATI[c]||CATI.Vocabulaire);
const catHue=c=>['h-af','h-nl','h-gold'][[...c].reduce((a,ch)=>a+ch.charCodeAt(0),0)%3];
const back=(a,l)=>`<button class="back" data-a="${a}">${I.back}${l}</button>`;
const topbar=(i,n,a='back')=>`<h1 class="sr">${esc(VNAME[view]||'Oefening')}</h1><div class="top"><button class="x" data-a="${a}" aria-label="Stoppen">${I.x}</button><div class="bar"><i style="width:${i/n*100}%"></i></div><span class="muted" style="font-variant-numeric:tabular-nums">${Math.min(i+1,n)} / ${n}</span></div>`;
const spk=(t,cls='')=>`<button class="icon ${cls}" data-sp="${esc(t)}" aria-label="Uitspraak">${I.spk}</button>`;
/* Nederlandse vertaling van de voorbeeldzin, onder de Afrikaanse zin. */
const exnl=c=>c.vbnl?`<p class="exnl">${esc(c.vbnl)}</p>`:'';
const mark=k=>k?`<span class="done-mark" aria-label="Gedaan">${I.check}</span>`:'';
const row=(attrs,icon,title,sub,trail)=>`<button class="li tile" ${attrs}>${icon?`<span class="ico">${icon}</span>`:''}<span class="grow"><h2>${title}</h2>${sub?`<span class="muted">${sub}</span>`:''}</span>${trail??`<span class="chev">${I.chev}</span>`}</button>`;
function result(sc,n,msg,btns,extra=''){if(!st.__sd){st.__sd=1;stat('d',view)}draw(`<div class="result stack"><div class="score" aria-label="${sc} van ${n} goed">${sc}<small> / ${n}</small></div>${msg?`<h1>${msg}</h1>`:''}${extra}<div class="stack" style="margin-top:22px">${btns}</div></div>`)}
/* Eén ritme in alle oefeningen: na het antwoord terugkoppeling en zelf verder met 'Volgende'. */
const fbCard=(ok,af,nl,extra='')=>`<div class="card pfb ${ok?'good':'wrong'}" role="status"><b>${ok?'Goed!':'Net niet.'}</b> <span class="af">${esc(af)}</span> = ${esc(nl)}${extra}</div>`;
const nextBtn=(id,last)=>`<button class="btn nxt" id="${id}">${last?'Bekijk je score':'Volgende'}</button>`;
const focusNext=id=>{const b=document.getElementById(id);if(b)b.focus({preventScroll:true})};
const praise=(sc,n)=>sc===n?'Foutloos, knap gedaan!':sc>=n*.7?'Goed bezig!':'Oefening baart kunst';

/* ---------- sessieknop met voortgang ---------- */
function cta(){const g=S.goal,n=todayN(),d=dueCount(),pct=Math.min(1,n/g);
 return`<button class="cta" data-a="sess"><span class="grow"><b>${n>=g?'Doel gehaald, nog een ronde?':'Dagelijkse sessie'}</b><small>${d} te herhalen · daarna nieuwe kaarten</small></span><span class="n">${Math.min(n,g)}/${g}</span><span class="fill"><i style="width:${pct*100}%"></i></span></button>`}
