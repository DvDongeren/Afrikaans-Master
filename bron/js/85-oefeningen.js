/* 85-oefeningen.js — Valse vrienden, verhaaltjes, luisteren, niveautoets en eigen kaarten.
   Alle bestanden in bron/js worden op volgorde samengevoegd tot één script (één scope). */
/* ---------- valse vrienden ---------- */
V.vv=()=>{const VV=Y().VV;
 draw(`${back('oef','Oefenen')}<h1>Valse vrienden</h1><p class="muted" style="margin:8px 0 16px">Woorden die op Nederlands lijken, maar in het Afrikaans iets anders betekenen.</p><button class="btn" data-a="mc:vv">Oefen met 10 vragen</button>
 <div class="stack cols" style="margin-top:16px">${VV.map(v=>`<div class="card vv"><div class="row sp"><div class="af">${esc(v.af)}</div>${spk(v.af,'sm')}</div>
 <div class="pair"><div><div class="lbl">Je denkt</div><div class="strike">${esc(v.schijn)}</div></div><div><div class="lbl">Het betekent</div><div style="font-weight:650">${esc(v.echt)}</div></div></div>
 <div class="bub"><div class="af">${esc(v.ex[0])}</div><div class="nl" style="font-size:.92rem">${esc(v.ex[1])}</div></div><p class="muted" style="margin-top:10px">${esc(v.tip)}</p></div>`).join('')}</div>`)};

/* ---------- verhaaltjes ---------- */
V.stories=()=>{const ST=Y().ST,n=ST.filter(x=>S.stories[x.id]).length;
 draw(`${back('oef','Oefenen')}<h1>Verhaaltjes</h1><p class="muted" style="margin:8px 0 16px">${n} van ${ST.length} gelezen</p>
 <div class="list grid2">${ST.map(x=>row(`data-story="${x.id}"`,null,esc(x.t),lvd(x.niv)+' · '+x.s.length+' zinnen',S.stories[x.id]?mark(1):undefined)).join('')}</div>`)};
const CG=L(()=>{const m=new Map(),bad=new Set();for(const c of CARDS){const k=c.af.toLowerCase();if(!/^\p{L}+$/u.test(k))continue;const v=m.get(k);if(v!==undefined&&v!==c.nl)bad.add(k);else m.set(k,c.nl)}bad.forEach(k=>m.delete(k));return m});
const wordRe=/('n(?!\p{L})|\p{L}+(?:['’-]\p{L}+)*)/gu;
function gloss(w,x){const k=w.toLowerCase();return k==="'n"?'een':x.g[k]||Y().G0[k]||CG().get(k)||null}
/* Eén zin van een verhaal met tikbare woorden. */
const storyP=(p,i,tr)=>`<p data-i="${i}" lang="af">${p[0].split(wordRe).map((t,j)=>j%2?`<span class="w" data-w="${esc(t)}">${esc(t)}</span>`:esc(t)).join('')}${spk(p[0],'sm')}${tr?`<span class="nl" lang="nl">${esc(p[1])}</span>`:''}</p>`;
V.story=()=>{const x=Y().ST.find(z=>z.id===st.id);if(!x)return go('stories');if(st.lm)return storyListen(x);
 const html=x.s.map((p,i)=>storyP(p,i,st.tr)).join('');
 draw(`<div class="row sp">${back('back','Verhaaltjes')}<span class="row" style="gap:8px;margin-top:-14px">${canSpeak()?`<button class="chip" id="lm">${I.ear}Luisteren</button>`:''}<button class="chip ${st.tr?'on':''}" id="tt">Vertaling</button></span></div><h1>${esc(x.t)}</h1><p class="muted" style="margin:8px 0 16px">${lvd(x.niv)} · tik op een woord voor de vertaling</p>
 <div class="card reader">${html}</div>
 <div class="row" style="margin:16px 0 120px"><button class="btn soft" id="pl">${I.spk}Voorlezen</button><button class="btn" id="fin">${S.stories[x.id]?'Opnieuw gelezen':'Klaar met lezen'}</button></div><div id="wp" role="status"></div>`);
 $('#tt').onclick=()=>{st.tr=!st.tr;V.story()};{const l=$('#lm');if(l)l.onclick=()=>{st.lm=1;st.li=0;st.shown=0;st.played=-1;V.story()}}
 $('#pl').onclick=()=>speakAll(x.s.map(p=>p[0]));
 $('#fin').onclick=()=>{stat('d','story');if(!S.stories[x.id]){S.stories[x.id]=1;count()}saveNow();go('stories')}};
/* Luisterverhaal: zin voor zin voorlezen; de tekst verschijnt pas als je erom vraagt. */
function storyListen(x){const n=x.s.length,i=st.li||0,cur=x.s[i];
 const html=x.s.slice(0,i).map((p,k)=>storyP(p,k,true)).join('')+(cur?(st.shown?storyP(cur,i,true).replace('<p ','<p class="cur" '):`<div class="hid" aria-live="polite">${I.ear}<span>Zin ${i+1} van ${n}: luister goed en probeer hem te begrijpen</span></div>`):'');
 draw(`<div class="row sp">${back('back','Verhaaltjes')}<button class="chip on" id="lm" style="margin-top:-14px">${I.ear}Luisteren</button></div><h1>${esc(x.t)}</h1><p class="muted" style="margin:8px 0 16px">${lvd(x.niv)} · ${i<n?`zin ${i+1} van ${n}`:'helemaal beluisterd'} · tik op een woord voor de vertaling</p>
 <div class="card reader">${html}</div>
 ${cur?`<div class="row lctl" style="margin:16px 0 120px"><button class="btn soft" id="lp">${I.spk}Nog eens</button><button class="btn soft" id="lps">Langzaam</button>${st.shown?`<button class="btn" id="lnx">${i+1<n?'Volgende zin':'Klaar'}</button>`:`<button class="btn" id="lsh">Toon tekst</button>`}</div>`
 :`<div class="row" style="margin:16px 0 120px"><button class="btn soft" id="lre">${I.ear}Opnieuw luisteren</button><button class="btn" id="fin">${S.stories[x.id]?'Opnieuw gelezen':'Klaar met luisteren'}</button></div>`}<div id="wp" role="status"></div>`);
 $('#lm').onclick=()=>{st.lm=0;V.story()};
 if(cur){$('#lp').onclick=()=>speak(cur[0]);$('#lps').onclick=()=>speak(cur[0],.6);
  const sh=$('#lsh');if(sh)sh.onclick=()=>{st.shown=1;V.story()};const nx=$('#lnx');if(nx)nx.onclick=()=>{st.li=i+1;st.shown=0;V.story()};
  if(st.played!==i){st.played=i;setTimeout(()=>{if(view==='story'&&st.lm&&st.li===i)speak(cur[0])},350)}}
 else{$('#lre').onclick=()=>{st.li=0;st.shown=0;st.played=-1;V.story()};$('#fin').onclick=()=>{stat('d','story');if(!S.stories[x.id]){S.stories[x.id]=1;count()}saveNow();go('stories')}}}
function storyWord(w){const x=Y().ST.find(z=>z.id===st.id);for(const z of app.querySelectorAll('.w.on'))z.classList.remove('on');w.classList.add('on');
 const t=w.dataset.w,g=gloss(t,x),p=$('#wp'),pi=w.closest('[data-i]'),vb=pi&&x.s[+pi.dataset.i]?x.s[+pi.dataset.i][0]:'';p.style.display='block';
 p.innerHTML=`<div class="row sp"><div class="grow"><div class="af" style="font-size:1.25rem">${esc(t)}</div><div>${g?esc(g):'<span class="muted">Geen vertaling bekend. Zet "Vertaling" aan.</span>'}</div></div>${spk(t)}</div>${storyActions(t,g,vb)}`;bindStoryActions(p,t,g,vb)}

/* ---------- oude voortgang ---------- */
async function importOld(){await load('ext');let srs,favs;try{srs=JSON.parse(localStorage.getItem('af_srs')||'null');favs=JSON.parse(localStorage.getItem('af_favs')||'null')}catch{}
 const DUP=X().DUP,m=byId(),rs=id=>{let n=0;id=+id;while(DUP[id]!==undefined&&n++<8)id=DUP[id];return m.has(id)?id:null};let a=0,b=0;
 if(srs&&typeof srs==='object')for(const[k,r]of Object.entries(srs)){const id=rs(k);if(id===null||!r)continue;const iv=+r.interval||0,box=iv<=0?0:iv<=1?1:iv<=3?2:iv<=7?3:iv<=14?4:iv<=30?5:6,old=S.srs[id];
  if(!old||old.box<box){S.srs[id]={box,due:+r.due>1e11?+r.due:Date.now(),t:Date.now()};a++}}
 if(Array.isArray(favs))for(const k of favs){const id=rs(k);if(id!==null&&!S.favs.includes(id)){S.favs.push(id);b++}}
 saveNow();return[a,b]}

/* ---------- moeilijke kaarten ---------- */
function weakList(){const m=byId(),out=[];for(const k in S.srs){const r=S.srs[k];if(r.box<=1&&r.t){const c=m.get(+k);if(c)out.push([c,r.t])}}return out.sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
V.weak=()=>{const w=weakList();if(!w.length){draw(`${back('oef','Oefenen')}<h1>Moeilijke kaarten</h1><div class="card" style="margin-top:16px"><p>Je hebt nog geen moeilijke kaarten. Kaarten die je fout hebt in een sessie of quiz komen hier vanzelf terecht.</p></div><button class="btn" data-a="sess" style="margin-top:16px">Start een gewone sessie</button>`);return}
 go('sess',{q:shuffle(w.slice(0,20))})};

/* ---------- luisteren ---------- */
const LPOOL=L(()=>{const a=[],seen=new Set();const add=(af,nl)=>{const w=af.split(/\s+/).length;if(w<2||w>9||seen.has(af))return;seen.add(af);a.push({af,nl})};
 X().REIS.forEach(r=>add(r.af,r.nl));DLG().forEach(d=>d.lines.forEach(l=>add(l.af,l.nl)));return a});
V.luister=()=>{
 if(!st.items){if(!st.go){draw(`${back('oef','Oefenen')}<h1>Dictee</h1><p class="muted" style="margin:8px 0 16px">Je hoort een Afrikaanse zin. Typ hem zo precies mogelijk. Hoofdletters en leestekens tellen niet mee; fouten zie je daarna per letter.</p><div class="lbl" style="margin:0 2px 6px">Lengte</div><div class="seg" id="ll">${[['','Alles'],['k','Kort'],['m','Middel'],['l','Lang']].map(([k,l])=>`<button class="chip ${(st.ll||'')===k?'on':''}" data-ll="${k}">${l}</button>`).join('')}</div><div style="height:14px"></div>${canSpeak()?'':'<div class="tip">Je toestel heeft geen spraakfunctie, dus deze oefening werkt hier niet.</div>'}<div class="card muted">Tip: werkt de uitspraak niet goed? Zet in je telefoon bij Tekst-naar-spraak een Afrikaanse of Nederlandse stem aan. In Meer kun je de spraaksnelheid instellen.</div><button class="btn" id="lgo" style="margin-top:16px" ${canSpeak()?'':'disabled'}>Start met 10 zinnen</button>`);$('#ll').onclick=e=>{const b=e.target.closest('[data-ll]');if(b){st.ll=b.dataset.ll;V.luister()}};$('#lgo').onclick=()=>{st.go=1;V.luister()};return}
  const wn=x=>x.af.split(/\s+/).length,lf={k:x=>wn(x)<=4,m:x=>wn(x)>4&&wn(x)<=6,l:x=>wn(x)>6}[st.ll];st.items=shuffle(lf?LPOOL().filter(lf):LPOOL()).slice(0,10);st.i=0;st.sc=0;st.res=null}
 const u=st.items[st.i],n=st.items.length;
 if(!u){result(st.sc,n,praise(st.sc,n),'<button class="btn" data-a="luister">Nog een ronde</button><button class="btn ghost" data-a="oef">Terug naar oefenen</button>');return}
 const r=st.res;
 draw(`${topbar(st.i,n,'oef')}<div class="card q"><div class="lbl">Luister en typ</div><div class="row" style="justify-content:center;gap:14px;margin-top:12px"><button class="icon" style="width:72px;height:72px" id="lp" aria-label="Afspelen">${I.spk}</button><button class="chip" id="ls2">Langzaam</button></div></div>
 ${r?`<div class="card stack" style="margin-top:12px"><div class="lbl">${r.ok?(r.acc?'Goed, maar let op de accenten':'Helemaal goed!'):'Zo moest het:'}</div><div class="af dict" style="font-size:1.2rem;line-height:1.6">${r.html}</div><div class="nl">${esc(u.nl)}</div>${r.ok&&!r.acc?'':`<div class="muted">Jij typte: ${esc(r.typed)||'(niets)'}</div>`}${r.ok&&!r.acc||!r.typed?'':`<div class="muted small">Onderstreept: de letters die anders moesten.${r.extra.length?' Te veel: '+esc(r.extra.join(', '))+'.':''}</div>`}</div><button class="btn" id="ln" style="margin-top:12px">${st.i+1<n?'Volgende':'Klaar'}</button>`
 :`<form id="lf" style="margin-top:12px"><input type="text" id="la" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Typ wat je hoort…" aria-label="Wat hoor je?">${accRow('la')}<div class="row" style="margin-top:10px"><button type="button" class="btn ghost" id="lsk">Weet ik niet</button><button class="btn" type="submit">Controleer</button></div></form>`}`);
 $('#lp').onclick=()=>speak(u.af);$('#ls2').onclick=()=>speak(u.af,.6);
 if(r){$('#ln').onclick=()=>{st.i++;st.res=null;V.luister();scrollTo(0,0)};return}
 const check=v=>{const d=dictDiff(v,u.af);st.res={ok:d.ok,acc:d.acc,extra:d.extra,html:d.html,typed:v.trim()};if(d.ok){st.sc++;count()}else buzz('bad');V.luister()};
 $('#lf').onsubmit=e=>{e.preventDefault();check($('#la').value)};$('#lsk').onclick=()=>check('');
 if(!st.played){st.played=st.i+1;setTimeout(()=>speak(u.af),250)}else if(st.played!==st.i+1){st.played=st.i+1;setTimeout(()=>speak(u.af),250)}
 requestAnimationFrame(()=>{const t=$('#la');t&&t.focus()})};

/* ---------- niveautoets ---------- */
V.toets=()=>{
 if(!st.items){const pick=lv=>shuffle(CARDS.filter(c=>!c.own&&c.niveau===lv&&okWord2(c))).slice(0,4).map(c=>({c,lv}));
  st.items=[...pick('Beginner'),...pick('Intermediate'),...pick('Advanced')];st.i=0;st.res={Beginner:0,Intermediate:0,Advanced:0};st.ans=null}
 const it=st.items[st.i],n=st.items.length;
 if(!it){const R=st.res,lv=R.Beginner<3?'Beginner':R.Intermediate<3?'Intermediate':'Advanced',nm=LVD;
  S.startLv=lv;S.lvDone=true;ORDER.reset();saveNow();
  draw(`<div class="result stack"><div class="score" style="font-size:2.6rem">${nm[lv]}</div><h1>Hier begin je</h1><p class="muted">Beginner ${R.Beginner}/4 · Gemiddeld ${R.Intermediate}/4 · Gevorderd ${R.Advanced}/4</p><p class="muted">${lv==='Beginner'?'We beginnen bij de basis.':lv==='Intermediate'?'Je kent de basis al. Nieuwe kaarten beginnen bij Gemiddeld.':'Je kent de basis en Gemiddeld al. Nieuwe kaarten beginnen bij Gevorderd.'} Je kunt dit altijd aanpassen in Meer.</p><div class="stack" style="margin-top:22px"><button class="btn" data-a="sess">Start je sessie</button><button class="btn ghost" data-a="home">Home</button></div></div>`);return}
 const c=it.c;if(!st.cur||st.cur.id!==c.id){const same=CARDS.filter(x=>!x.own&&x.niveau===it.lv&&x.id!==c.id&&x.af!==c.af),opts=[];for(const x of shuffle(same)){if(!opts.includes(x.af))opts.push(x.af);if(opts.length===3)break}st.cur={id:c.id,opts:shuffle(opts.concat(c.af))}}
 const done=st.ans!=null;
 draw(`${topbar(st.i,n,'home')}<div class="card q"><div class="lbl">Wat is dit in het Afrikaans?</div><div class="big">${esc(c.nl)}</div></div>
 <div class="stack" id="op" style="margin-top:14px">${st.cur.opts.map(o=>`<button class="opt af-opt ${done?(o===c.af?'ok':o===st.pick?'bad':''):''}" data-o="${esc(o)}" ${done?'disabled':''}>${esc(o)}</button>`).join('')}${done?'':'<button class="btn ghost" id="tdk">Weet ik niet</button>'}</div>
 ${done?fbCard(st.ans,c.af,c.nl)+nextBtn('tnx',st.i+1>=n):''}`);
 if(done){$('#tnx').onclick=()=>{st.i++;st.cur=null;st.ans=null;st.pick=null;V.toets();scrollTo(0,0)};return focusNext('tnx')}
 const answer=(ok,pick)=>{if(st.ans!=null)return;st.ans=ok;st.pick=pick;if(ok)st.res[it.lv]++;V.toets()};
 $('#op').onclick=e=>{const b=e.target.closest('.opt');if(b)answer(b.dataset.o===c.af,b.dataset.o)};
 $('#tdk').onclick=()=>answer(false,'')};
const okWord2=c=>c.nl.toLowerCase()!==c.af.toLowerCase()&&c.af.length<=30;

/* ---------- eigen kaarten ---------- */
const resetCards=()=>{[byId,IDX,TOK,BYCAT,ORDER,GAPS].forEach(f=>f.reset());CG.reset()};
V.own=()=>{draw(`${back('back',st.from?'Verhaal':'Kaarten')}<h1>Eigen kaart</h1><p class="muted" style="margin:8px 0 16px">Voeg een woord of zin toe. Hij komt in je dagelijkse sessie als eerstvolgende nieuwe kaart.</p>
 <form id="of" class="stack"><label class="lbl" for="onl">Nederlands</label><input type="text" id="onl" required maxlength="120" autocomplete="off" placeholder="bijvoorbeeld: stoplicht" value="${esc(st.nl||'')}">
 <label class="lbl" for="oaf">Afrikaans</label><input type="text" id="oaf" required maxlength="120" autocomplete="off" autocapitalize="off" placeholder="bijvoorbeeld: robot" value="${esc(st.af||'')}">
 <label class="lbl" for="ovb">Voorbeeldzin (mag leeg)</label><input type="text" id="ovb" maxlength="300" autocomplete="off" placeholder="bijvoorbeeld: Draai links by die robot." value="${esc(st.vb||'')}">
 <button class="btn" type="submit">Opslaan</button><p class="muted" id="om" role="status"></p></form>`);
 $('#of').onsubmit=e=>{e.preventDefault();const nl=$('#onl').value.trim(),af=$('#oaf').value.trim(),vb=$('#ovb').value.trim();if(!nl||!af){$('#om').textContent='Vul Nederlands en Afrikaans in.';return}
  let id=-Date.now();for(const o of S.own)if(o.id===id)id--;const o={id,nl,af,vb};S.own.push(o);CARDS.push(ownCard(o));resetCards();saveNow();
  $('#om').textContent='Opgeslagen: '+af+'.';st.af=st.nl=st.vb='';$('#onl').value='';$('#oaf').value='';$('#ovb').value='';$('#onl').focus()}
 if(st.af)requestAnimationFrame(()=>{const n=$('#onl');n&&n.focus()})};
function delOwn(id){const c=byId().get(id);if(!c||!confirm('Eigen kaart "'+c.af+'" verwijderen?'))return;S.own=S.own.filter(o=>o.id!==id);delete S.srs[id];S.favs=S.favs.filter(x=>x!==id);
 const i=CARDS.findIndex(x=>x.id===id);if(i>=0)CARDS.splice(i,1);resetCards();saveNow();V.kaart()}
