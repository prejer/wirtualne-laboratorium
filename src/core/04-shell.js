// ---------- LabShell: wspólna rama każdego doświadczenia ----------
// Buduje cały interfejs wokół sceny: górny pasek (Zadania, kamery, Pomiar/Nauka, tempo, nowy zestaw, pomoc, Zadanie),
// dolny dock (lewa sekcja: przedmioty do chwytania, prawa: akcje jednorazowe), panel Nauki, komunikaty, ekran startowy.
// Zadanie przekazuje wyłącznie konfigurację — patrz LAB.defineTask i src/ZADANIA.md.
const VERSION="0.99.42";
const ICONS={
 tape:'<rect x="2" y="8" width="20" height="8" rx="1.5"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/>',
 hand:'<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4a1.5 1.5 0 0 1 3 0v8M14 11.5V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6 7-2.6 0-4-1.3-5.3-3.4L3.5 14a1.5 1.5 0 0 1 2.6-1.5L8 15"/>',
 lift:'<path d="M12 3v14M8 7l4-4 4 4"/><path d="M6 21h12"/><circle cx="12" cy="18.5" r="1.6"/>',
 stop:'<circle cx="12" cy="12" r="9"/><path d="M9 9h6v6H9z"/>',
 wipe:'<path d="M4 18c3-1 5-4 7-8l5 3c-2 4-5 6-8 7z"/><path d="M11 10l2-5 5 3-2 5"/><path d="M3 21h18"/>',
 slide:'<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/><rect x="8" y="10" width="8" height="4" rx="2"/>',
 slow:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 2h4"/>',
 pencil:'<path d="M15 4l5 5L9 20H4v-5z"/><path d="M13 6l5 5"/>',
 mark:'<path d="M5 5l14 14M19 5L5 19"/>',
 pin:'<path d="M12 21V11"/><path d="M8 11h8l-1.5-6h-5z"/><path d="M9 21h6"/>',
 release:'<path d="M12 4v10M8 10l4 4 4-4"/><path d="M5 20h14"/>',
 paper:'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 12h6M9 16h6"/>',
 ruler:'<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
 grab:'<path d="M12 2v20"/><path d="m15 19-3 3-3-3"/><path d="m19 9 3 3-3 3"/><path d="M2 12h20"/><path d="m5 9-3 3 3 3"/><path d="m9 5 3-3 3 3"/>',   // Lucide „move”

 thread:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M7 8h10M7 12h10M7 16h10"/><path d="M17 6c3 0 4 2 4 4"/>'};

ICONS.dice='<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.2"/><circle cx="16" cy="16" r="1.2"/><circle cx="16" cy="8" r="1.2"/><circle cx="8" cy="16" r="1.2"/><circle cx="12" cy="12" r="1.2"/>';
function shellDOM(){const st=$("stage");st.insertAdjacentHTML("beforeend",`
 <div class="top"><button class="pill zad" id="bZad" title="Strona główna — wszystkie zadania" aria-label="Strona główna"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/></svg></button><span id="views"></span><span class="sp"></span>
  <span id="modes" class="seg" title="Pomiar: jak w laboratorium · Nauka: siły, kąty i odległości na żywo"><button class="pill on" data-m="pomiar">Pomiar</button><button class="pill" data-m="nauka">Nauka</button></span>
  ${T.hasTimeScale!==false?'<button class="pill" id="bSpeed" title="Tempo symulacji: ×1 → ×½ → ×¼ (zwolnione tempo ułatwia obserwację)">×1</button>':""}
  <button class="pill ico" id="bNew" title="Wylosuj nowy zestaw parametrów (nowa próba pomiarowa)" aria-label="Wylosuj nowy zestaw parametrów (nowa próba pomiarowa)">${'<svg viewBox="0 0 24 24">'+ICONS.dice+'</svg>'}</button>
  <span id="docs" class="seg"><button class="pill" id="bTask" title="Treść zadania">Zadanie</button><button class="pill" id="bHints" title="Wskazówki do zadania — odkrywane po kolei" hidden>Wskazówki</button></span>
  <button class="pill tourb" id="bTour" title="Przewodnik 3D: kamera przeprowadzi przez doświadczenie krok po kroku" hidden>▶ Przewodnik 3D</button><button class="pill" id="bHelp" title="Pomoc: sterowanie i przyciski">?</button></div>
 <div id="help" role="dialog" aria-label="Sterowanie i skróty"><div class="hh"><b>Sterowanie</b><button class="hx" id="helpX" aria-label="Zamknij">×</button></div>
  <h4>Kamera</h4><dl>
   <dt>Obrót widoku</dt><dd><kbd>LPM</kbd>+ przeciągnij <i>lub</i> <kbd>Strzałki</kbd></dd>
   <dt>Przybliżanie</dt><dd><kbd>Scroll</kbd> <i>lub</i> szczypanie</dd>
   <dt>Przesuwanie</dt><dd><kbd>Shift</kbd>+<kbd>LPM</kbd> <i>lub</i> <kbd>PPM</kbd></dd>
   <dt>Swobodny ruch</dt><dd><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></dd>
   <dt>Góra / dół</dt><dd><kbd>E</kbd> / <kbd>Q</kbd></dd>
   <dt>Szybciej</dt><dd><kbd>Shift</kbd></dd></dl>
  <h4>Interakcja</h4><dl>
   <dt>Przesuwanie przedmiotu</dt><dd>suwak z boku <i>lub</i> przeciągnij</dd>
   <dt>Odznacz / zamknij</dt><dd><kbd>Esc</kbd></dd></dl>
  <h4>Narzędzia</h4><dl>
   <dt>Nowa próba, nowe parametry</dt><dd><span class="hk" aria-label="kostka"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS.dice}</svg></span></dd>
   ${T.hasTimeScale!==false?'<dt>Tempo symulacji</dt><dd><span class="hk">×1</span><i>→</i><span class="hk">×½</span><i>→</i><span class="hk">×¼</span></dd>':""}
   ${(T.hints||[]).length?'<dt>Treść i wskazówki</dt><dd><span class="hk">Zadanie</span> <span class="hk">Wskazówki</span></dd>':""}
   ${T.tour?'<dt>Instruktaż krok po kroku</dt><dd><span class="hk">▶ Przewodnik 3D</span></dd>':""}</dl>
  <div class="hq"><span>Jakość 3D</span><span class="seg2" role="group" aria-label="Jakość 3D"><button data-q="full">Wysoka</button><button data-q="low">Wydajna</button></span></div></div>
 <div id="toast" role="status" aria-live="polite"></div>
 <div id="lcol"><aside id="learn" aria-hidden="true"></aside>
 ${T.sliders?`<div id="sliders" aria-label="Sterowanie">${T.sliders.length?`<b class="slh">Przemieszczanie</b>`:""}${T.sliders.map((q,i)=>`<label><span>${q.label}</span><input type="range" data-s="${i}" min="${q.min}" max="${q.max}" step="${q.step||(q.max-q.min)/500}"></label>`).join("")}<div class="slsec"><b class="slh">Przełączniki</b><div id="slActs"></div></div></div>`:""}</div>
<aside id="tour" aria-live="polite"></aside>
 <div id="dock"><div class="dsec" id="dockMove"></div><div class="dsplit"></div><div class="dsec" id="dockAct"></div></div>
 <div id="hint"></div><div id="status"></div><div id="ver" title="Dotknij: diagnostyka">v${VERSION} · Wirtualne Laboratorium</div><pre id="diag"></pre>`)}

// ---------- komunikaty ----------
let hintEl=null,hintT=0;function showHint(t,ms){hintEl.textContent=t;hintEl.style.opacity=1;clearTimeout(hintT);hintT=setTimeout(hideHint,ms||8000)}function hideHint(){if(hintEl)hintEl.style.opacity=0}
let flashT=0,flashMsg="";function flash(m){flashMsg=m;flashT=performance.now()}
// własne okno potwierdzenia (zamiast window.confirm) — styl okna powitalnego; Esc i klik obok = Anuluj
function askConfirm(o){return new Promise(res=>{let el=$("confOv");if(!el){document.body.insertAdjacentHTML("beforeend",'<div class="ov" id="confOv" role="dialog" aria-modal="true" aria-labelledby="confT"><div class="cbox"><h2 id="confT"></h2><p id="confP"></p><div class="crow"><button class="btn co" id="confNo">Anuluj</button><button class="btn cp" id="confYes"></button></div></div></div>');el=$("confOv")}
 $("confT").textContent=o.title;$("confP").textContent=o.text;$("confYes").textContent=o.ok||"OK";el.classList.add("on");const prev=document.activeElement;$("confYes").focus();
 const done=v=>{el.classList.remove("on");removeEventListener("keydown",key,true);el.onclick=null;prev&&prev.focus&&prev.focus();res(v)};
 const key=e=>{if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();done(false)}else if(e.key==="Tab"){const a=$("confNo"),b=$("confYes");if(document.activeElement===b&&!e.shiftKey){e.preventDefault();a.focus()}else if(document.activeElement===a&&e.shiftKey){e.preventDefault();b.focus()}}};
 addEventListener("keydown",key,true);$("confNo").onclick=()=>done(false);$("confYes").onclick=()=>done(true);el.onclick=e=>{if(e.target===el)done(false)}})}
let toastT=null;function toast(m,ms){const el=$("toast");if(!el)return;el.textContent=m;el.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove("on"),ms||2600)}
let lastStatus=null;function status(){let s=T.status?T.status():"";if(flashMsg&&performance.now()-flashT<3500)s+=(s?" · ":"")+"<b style='color:#1e5aa8'>"+esc(flashMsg)+"</b>";if(s===lastStatus)return;lastStatus=s;const el=$("status");el.innerHTML=s;el.style.display=s?"":"none"}

// ---------- dock: przedmioty (lewa sekcja) | akcje (prawa sekcja) ----------
const dockSync=[];
function toolBtn(icon,label,tip){const b=document.createElement("button");b.className="tool";b.title=tip||"";b.innerHTML=`<svg viewBox="0 0 24 24">${ICONS[icon]||ICONS.hand}</svg><span></span>`;b.lastChild.textContent=label;return b}
function buildDock(){const mv=$("dockMove"),ac=T.sliders&&$("slActs")?$("slActs"):$("dockAct");mv.innerHTML="";ac.innerHTML="";   // z suwakami całe sterowanie jest w panelu z boku
 // każdy przedmiot, który da się przesuwać, jest na liście: na dolnym pasku albo — gdy zadanie ma suwaki — w panelu „Przemieszczanie” po lewej (wtedy pasek zostawia same akcje)
 for(const m of (T.sliders?[]:T.movables)){
 const b=toolBtn("grab",m.label,`${m.label}: złap w scenie i przeciągnij (kliknij, żeby pokazać)`);b.classList.add("mv");b.onclick=()=>setMoveTool(m.id);mv.appendChild(b);dockSync.push(()=>b.classList.toggle("active",moveTool===m.id))}
 for(const a of T.actions){const lab=()=>typeof a.label==="function"?a.label():a.label;const b=toolBtn(a.icon,lab(),a.tip);
  b.onclick=()=>{a.run();b.classList.remove("pulse");void b.offsetWidth;b.classList.add("pulse")};ac.appendChild(b);
  if(typeof a.label==="function")dockSync.push(()=>{const t=lab();if(b.lastChild.textContent!==t)b.lastChild.textContent=t})
  if(a.show){const v=()=>{const on=!!a.show();if(b.hidden===on)b.hidden=!on};v();dockSync.push(v)}}   /* show(): przełącznik widoczny tylko wtedy, gdy ma sens */
 if(T.sliders){$("dock").style.display="none";$("slActs").parentNode.style.display=T.actions.length?"":"none"}
 const nm=T.sliders?0:T.movables.length;mv.style.display=nm?"":"none";$("dock").querySelector(".dsplit").style.display=nm&&T.actions.length?"":"none";
 requestAnimationFrame(()=>{$("status").style.bottom=($("dock").offsetHeight+24)+"px"})}
function syncUI(){dockSync.forEach(f=>f())}

// ---------- tryby: Pomiar / Nauka ----------
let mode="pomiar";
function setMode(m){mode=m;forceRedraw();document.querySelectorAll("#modes button").forEach(b=>b.classList.toggle("on",b.dataset.m===m));const L=$("learn");L.classList.toggle("on",m==="nauka"&&!!T.learn);L.setAttribute("aria-hidden",m!=="nauka")}
let learnHTML="";function renderLearn(rows){const h=rows?rows.map(r=>`<div class="lr"><span${r[2]?` style="color:${r[2]}"`:""}>${r[0]}</span><b>${r[1]}</b></div>`).join(""):"";if(h!==learnHTML){learnHTML=h;$("learn").innerHTML=h?`<div class="lh">Nauka · wielkości w układzie</div>${h}`:""}}

// ---------- rysowanie na żądanie ----------
let lastKey=null;function forceRedraw(){lastKey=null}
function frameKey(){let st="";try{st=T.getState?JSON.stringify(T.getState()):""}catch(e){}return [cam.t.x,cam.t.y,cam.t.z,cam.yaw,cam.pitch,cam.dist,SW,SH,mode,moveTool,hoverId,st,(typeof TOUR!=="undefined"&&TOUR)?TOUR.i:-1].join("|")}

// ---------- tempo symulacji ----------
const SPEEDS=[1,0.5,0.25];let speed=1;

// ---------- parametry ukryte: losowane z numeru zestawu, z możliwością lokalnego przelosowania ----------
let P={},PSPEC={},prng=Math.random;
function rollParams(spec,r){const o={};for(const k in spec){const s=spec[k];o[k]=s.min+(s.max-s.min)*r()}return o}
const params={get:()=>P,
 reroll(names){for(const k of names){const s=PSPEC[k];if(s)P[k]=s.min+(s.max-s.min)*prng()}},              // nowe losowanie w pełnym zakresie
 jitter(names,rel){for(const k of names){const s=PSPEC[k];if(!s)continue;P[k]=Math.max(s.min,Math.min(s.max,P[k]*(1+rel*(2*prng()-1))))}}}; // niewielka zmiana

// ---------- definicja zadania (jedyny punkt wejścia dla kolejnych symulacji) ----------
function defineTask(cfg){
 const movables=cfg.movables||[];
 const tb=cfg.scene.table||null;
 T={...cfg,draw:cfg.scene.draw,table:tb,light:cfg.scene.light,
  shadowOn:cfg.scene.shadowOn||null,   // dodatkowe płaszczyzny przyjmujące cień: [{area:[4 punkty], z}]
  shadowArea:cfg.scene.shadowArea||(tb?[V(tb.x0,tb.y0,0),V(tb.x1,tb.y0,0),V(tb.x1,tb.y1,0),V(tb.x0,tb.y1,0)]:null),
  camMinZ:cfg.scene.camMinZ??(tb?(tb.floor??-0.75)+0.03:null),
  movables,actions:cfg.actions||[],views:cfg.views,pip:cfg.pip||null,sliders:cfg.sliders||null,
  grabbables:()=>movables.map(m=>{const g=m.grab();return g?{...g,id:m.id,label:m.label,hint:g.hint||m.hint}:null}).filter(Boolean)};
 run()}

let NOSAVE=false;
// suwaki zadania (T.sliders): ustawiają wielkości bez chwytania w scenie; wartości odświeżane z modelu, gdy suwak nie jest przeciągany
function syncSliders(){if(!T.sliders)return;document.querySelectorAll("#sliders input").forEach(el=>{if(el._held)return;const v=T.sliders[+el.dataset.s].get();if(Math.abs(+el.value-v)>1e-9)el.value=v})}
function run(){if(T.light)LIGHT=nrm(T.light);document.title=T.meta.title+" — Wirtualne Laboratorium";
 shellDOM();hintEl=$("hint");
 const SKEY="lab-"+T.id+"-"+seed+"-state";let saved=null;try{saved=JSON.parse(localStorage.getItem(SKEY))}catch(e){}
 PSPEC=T.params||{};prng=rng(seed*13+5);P=rollParams(PSPEC,prng);if(saved&&saved.__params)for(const[k,v]of Object.entries(saved.__params)){const sp=PSPEC[k];if(sp&&typeof v==="number"&&v>=Math.min(sp.min,sp.max)&&v<=Math.max(sp.min,sp.max))P[k]=v}   // zapisane parametry tylko, jeśli pasują do obecnej wersji zadania
 T.init({seed,rng,gauss,P,params});if(saved&&T.setState){try{T.setState(saved)}catch(e){}}
 // ekran startowy i treść zadania
 const ov=$("startOv");ov.querySelector(".box").innerHTML=`<div class="kick">${T.meta.kicker}</div><h2>${T.meta.title}</h2><p>${T.meta.desc}</p>
  <div class="row srow">${T.tour?`<button class="btn sp" id="goTour">▶ Przewodnik 3D</button>`:""}<button class="btn ${T.tour?"so":"sp"}" id="goStart">Przejdź do symulatora</button><button class="btn so" id="goTask">Treść zadania</button></div>
  <div class="smeta"><span>Zestaw nr <b>${seed}</b> · <button class="lnk" id="cpS">Kopiuj link do zestawu</button></span>${saved?`<span>Układ zapisany · <button class="lnk" id="rstS">Zacznij od nowa</button></span>`:""}</div>`;
 // okno „Treść zadania”: sekcje (wprowadzenie z wzorem, wyposażenie, zadanie, uwagi), wskazówki zwinięte; wzory w LaTeX ($…$) składa KaTeX
 const Z=T.task,ul=(L,c)=>`<ul class="${c}">${L.map(x=>`<li>${x}</li>`).join("")}</ul>`;
 const hintsH=(T.hints||[]).map((h,i)=>typeof h==="string"?{title:"Wskazówka "+(i+1),html:h}:h).map(h=>`<details><summary>${h.title}</summary><div>${h.html}</div></details>`).join("");
 setMath($("taskBox"),`<div class="tzh"><div><div class="kick">Treść zadania · ${T.meta.kicker}</div><h2>${T.meta.title}</h2></div><button class="tzx" id="taskXx" aria-label="Zamknij">×</button></div>`+
  (Z?
`<section><h3>Wyposażenie</h3>${ul(Z.sprzet,"tzs")}</section>`+
   `<section><h3>Zadanie do wykonania</h3><ul class="tzz">${Z.zadania.map(([l,t])=>`<li${l?"":' class="solo"'}>${l?`<b>${l}</b>`:""}<span>${t}</span></li>`).join("")}</ul>${Z.dane&&Z.dane.length?`<div class="tzd"><b>Dane i założenia</b>${ul(Z.dane,"")}</div>`:""}</section>`
  :`<div class="tzold">${T.taskHtml||""}</div>`)+
  `<div class="tzf"><span class="tzset">Zestaw nr <b>${seed}</b> · <button class="lnk" id="cpT">Kopiuj link do zestawu</button></span><button class="btn sp" id="taskX">Przejdź do układu</button></div>`);
 let pendToast=null;try{pendToast=sessionStorage.getItem("lab-toast");sessionStorage.removeItem("lab-toast")}catch(e){}   // komunikat po losowaniu pokazujemy, gdy uczeń wejdzie do układu
 const enter=(tour,quiet)=>{ov.classList.remove("on");if(pendToast){const m=pendToast;pendToast=null;setTimeout(()=>toast(m,2500),250)}if(!tour&&!quiet)try{if(!localStorage.getItem("lab-help-seen"))$("help").classList.add("on")}catch(e){}T.start&&T.start(!!saved);if(tour)tourOpen()};
 $("goStart").onclick=()=>enter(false);if($("goTour"))$("goTour").onclick=()=>enter(true);$("goTask").onclick=()=>taskOpen();
 // nowa próba: nowe ziarno losowania = nowe parametry i czysty stan (pomiary poprzedniej próby zostają przy jej ziarnie)
 const newSet=t=>{let ns;do ns=1000+Math.floor(Math.random()*899000);while(ns===seed);try{localStorage.removeItem("lab-"+T.id+"-"+ns+"-state");if(t)sessionStorage.setItem("lab-toast","Wylosowano nowy zestaw parametrów")}catch(e){}location.hash="#"+T.id+"/"+ns};
 // link do tego samego zestawu (te same ukryte parametry) — do wysłania komuś; stan układu nie jest w linku
 const setLink=()=>location.origin+location.pathname+"#"+T.id+"/"+seed;
 const copyLink=e=>{const btn=e&&e.currentTarget,u=setLink(),ok=()=>{toast("Skopiowano link do zestawu nr "+seed);if(btn){const t0=btn.dataset.t||btn.textContent;btn.dataset.t=t0;btn.textContent="✓ Skopiowano";btn.classList.add("ok");clearTimeout(btn._t);btn._t=setTimeout(()=>{btn.textContent=t0;btn.classList.remove("ok")},2200)}},fb=()=>{const t=document.createElement("textarea");t.value=u;t.style.cssText="position:fixed;opacity:0";document.body.appendChild(t);t.select();let r=false;try{r=document.execCommand("copy")}catch(e){}t.remove();r?ok():toast("Skopiuj adres z paska przeglądarki: "+u,5000)};
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(u).then(ok,fb);else fb()};
 $("cpS").onclick=copyLink;$("cpT").onclick=copyLink;
 // zacznij od nowa: ten sam zestaw, układ w stanie początkowym (zapis usunięty, bez ponownego zapisu przed przeładowaniem)
 if($("rstS"))$("rstS").onclick=()=>askConfirm({title:"Zacząć od nowa?",text:"Układ wróci do stanu początkowego. Zestaw parametrów zostaje ten sam, więc Twoje dotychczasowe pomiary z kartki nadal do niego pasują.",ok:"Zacznij od nowa"}).then(y=>{if(!y)return;NOSAVE=true;try{localStorage.removeItem(SKEY);sessionStorage.setItem("lab-toast","Układ ustawiony od nowa — zestaw nr "+seed)}catch(e){}location.reload()});
 $("bNew").onclick=()=>askConfirm({title:"Wylosować nowy zestaw parametrów?",text:"Ukryte parametry układu (np. stałe fizyczne lub tarcie) zostaną wylosowane na nowo, układ wróci do stanu początkowego, a dotychczasowe pomiary z bieżącej próby zostaną wyczyszczone.",ok:"Losuj nowy zestaw"}).then(y=>{if(y)newSet(true)});
 if(pendToast)setTimeout(()=>enter(false,true),0);   // po losowaniu wracamy prosto do układu (bez okna powitalnego) i pokazujemy komunikat

 // osobne okno wskazówek (przycisk na górnym pasku) — nie miesza się z treścią zadania; wskazówki zwinięte, odkrywane po kolei
 if(hintsH){document.body.insertAdjacentHTML("beforeend",'<div class="ov" id="hintOv" role="dialog" aria-modal="true" aria-label="Wskazówki"><div class="box" id="hintBox"></div></div>');
  setMath($("hintBox"),`<div class="tzh"><div><div class="kick">${T.meta.title}</div><h2>Wskazówki</h2></div><button class="tzx" id="hintXx" aria-label="Zamknij">×</button></div><section class="tzh2"><p class="tzhn">Najpierw spróbuj sam. Odkrywaj wskazówki po kolei, dopiero gdy utkniesz.</p>${hintsH}</section><div class="tzf"><button class="btn sp" id="hintX">Wracam do pomiarów</button></div>`);
  const hOpen=()=>{$("hintBox").querySelectorAll("details[open]").forEach(d=>d.open=false);$("hintOv").classList.add("on");$("hintBox").scrollTop=0},hClose=()=>$("hintOv").classList.remove("on");
  $("bHints").hidden=false;$("bHints").onclick=hOpen;$("hintX").onclick=hClose;$("hintXx").onclick=hClose;$("hintOv").addEventListener("click",e=>{if(e.target===$("hintOv"))hClose()});
  addEventListener("keydown",e=>{if(e.key==="Escape"&&$("hintOv").classList.contains("on")){hClose();e.stopImmediatePropagation()}},true)}
 const taskOpen=()=>{$("taskBox").querySelectorAll("details[open]").forEach(d=>d.open=false);$("taskOv").classList.add("on");$("taskBox").scrollTop=0},taskClose=()=>$("taskOv").classList.remove("on");
 $("bTask").onclick=taskOpen;$("taskX").onclick=()=>{taskClose();if($("startOv").classList.contains("on"))enter(false)};/* „Przejdź do układu” z okna powitalnego: od razu do symulatora */$("taskXx").onclick=taskClose;addEventListener("keydown",e=>{if(e.key==="Escape"&&$("taskOv").classList.contains("on")){taskClose();e.stopImmediatePropagation()}},true);$("taskOv").addEventListener("click",e=>{if(e.target===$("taskOv"))$("taskOv").classList.remove("on")});
 // górny pasek
 // skróty widoków: pierwszy to zawsze cały układ, kolejne to kluczowe miejsca pomiaru (tip — opis w dymku)
 const vb=$("views");vb.innerHTML=T.views.map((v,i)=>`<button class="pill${i===0?" main":""}" data-v="${i}"${v.tip?` title="${esc(v.tip)}"`:""}>${v.label}</button>`).join("");
 vb.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{const v=T.views[+b.dataset.v];viewOff();goCam(v.cam(),v.ms||650);CAMVIEW=v;b.classList.add("on")});
 document.querySelectorAll("#modes button").forEach(b=>b.onclick=()=>setMode(b.dataset.m));if(!T.learn)$("modes").style.display="none";
 // diagnostyka (dotknij numeru wersji): typ grafiki, utraty kontekstu, kamera, ostatni błąd
 let diagOn=false;$("ver").onclick=()=>{diagOn=!diagOn;$("diag").style.display=diagOn?"block":"none"};
 setInterval(()=>{if(!diagOn)return;const g=gl,ri=g&&g.getExtension("WEBGL_debug_renderer_info");$("diag").textContent=
  `grafika: ${g?(typeof WebGL2RenderingContext!=="undefined"&&g instanceof WebGL2RenderingContext?"WebGL2":"WebGL1"):"BRAK"}${g&&g.isContextLost()?" (UTRACONA)":""}\n`+
  `GPU: ${ri?g.getParameter(ri.UNMASKED_RENDERER_WEBGL):"?"} · głębia: ${g?g.getParameter(g.DEPTH_BITS):"?"} bit · grafika: ${LQ?"lżejsza":"pełna"}\nutraty: ${GLSTAT.lost} · odtworzenia: ${GLSTAT.remade} · próby: ${GLSTAT.retry||0} · klatki: ${GLSTAT.frames}\n`+
  `płótno 3D: ${glc?glc.width+"×"+glc.height:"-"} (gdpr ${gdpr})\nkamera: t=(${[cam.t.x,cam.t.y,cam.t.z].map(v=>v.toFixed(3))}) yaw=${cam.yaw.toFixed(2)} pitch=${cam.pitch.toFixed(2)} dist=${cam.dist.toFixed(3)}\n`+
  `błąd: ${GLSTAT.err||"-"}`},500);
 if(T.sliders){document.querySelectorAll("#sliders input").forEach(el=>{const q=T.sliders[+el.dataset.s];el.value=q.get();el.addEventListener("pointerdown",()=>{el._held=true;q.onStart&&q.onStart();setTimeout(()=>q.set(+el.value),0)});el.addEventListener("input",()=>{q.set(+el.value)});addEventListener("pointerup",()=>{if(el._held){el._held=false;q.onEnd&&q.onEnd()}});/* onEnd zawsze przy puszczeniu, także bez ruchu */el.addEventListener("keydown",e=>e.stopPropagation())});setInterval(syncSliders,200)}
 const help=$("help"),helpClose=()=>{if(!help.classList.contains("on"))return;help.classList.remove("on");try{localStorage.setItem("lab-help-seen","1")}catch(e){}};
 $("bHelp").onclick=()=>help.classList.contains("on")?helpClose():help.classList.add("on");$("helpX").onclick=helpClose;
 document.addEventListener("pointerdown",e=>{if(help.classList.contains("on")&&!help.contains(e.target)&&!$("bHelp").contains(e.target))helpClose()},true);
 addEventListener("keydown",e=>{if(e.key==="Escape"&&help.classList.contains("on")){helpClose();e.stopImmediatePropagation()}},true);
 help.querySelectorAll("[data-q]").forEach(b=>{const on=(b.dataset.q==="low")===LQ;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);b.onclick=()=>{if(on)return;try{localStorage.setItem("lab-quality",b.dataset.q)}catch(e){}location.reload()}});
 const bs=$("bSpeed");if(bs)bs.onclick=()=>{speed=SPEEDS[(SPEEDS.indexOf(speed)+1)%SPEEDS.length];bs.textContent={1:"×1",0.5:"×½",0.25:"×¼"}[speed];bs.classList.toggle("on",speed!==1)};
 if(T.tour){$("bTour").hidden=false;$("bTour").onclick=()=>TOUR?tourClose():tourOpen()}
 $("bZad").onclick=()=>{renderCatalog(widoczne());$("catalog").classList.add("on")};
 // zapis stanu (z parametrami ukrytymi)
 const persist=()=>{if(T.getState&&!NOSAVE)try{localStorage.setItem(SKEY,JSON.stringify({...T.getState(),__params:P}))}catch(e){}};setInterval(persist,2000);document.addEventListener("visibilitychange",persist);window.addEventListener("pagehide",persist);
 buildDock();resize();Object.assign(cam,T.views[0].cam());cam.dist*=2;cam.yaw-=0.6;
 let tPrev=performance.now();function loop(now){let dt=Math.min(0.05,(now-tPrev)/1000);tPrev=now;
  flyStep(dt);T.update(dt*speed*(TOUR?TOUR.k:1));tourTick(dt);
  if(CAMVIEW&&CAMVIEW.track&&!camAnim){const v=CAMVIEW.cam(),dt3=sub(v.t,cam.t);if(dot(dt3,dt3)>1e-12)cam.t=v.t;if(CAMVIEW.track==="full"){cam.yaw=v.yaw;cam.pitch=v.pitch;cam.dist=v.dist}}   // track:"full" — kamera podąża też kierunkiem (np. oko na linii odbicia)
  // rysujemy tylko, gdy coś się zmieniło (kamera, stan układu, uchwyty, tryb) — mniej pracy GPU, mniej utrat grafiki na tabletach
  const key=frameKey();if(key!==lastKey||camAnim||grab||glLost){lastKey=key;learnRows=null;draw();renderLearn(mode==="nauka"?learnRows:null)}
  status();syncUI();requestAnimationFrame(loop)}
 window.addEventListener("resize",()=>resize());new ResizeObserver(()=>resize()).observe(cv);requestAnimationFrame(loop)}
