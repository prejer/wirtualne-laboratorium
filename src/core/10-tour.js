// ---------- pokaz rozwiązania: krok po kroku, przewijany tylko przez człowieka ----------
// T.tour = {steps:[krok], table:{cols (tablica lub funkcja), rows()}, plot() → {pts,fit,xl,yl}, exit()}
// krok = {title, text (tekst lub funkcja), cam() → widok, nauka, enter() — przygotowanie (zawsze),
//   auto:{start(), tick() → true gdy skończone} — czynność wykonywana sama (autoruch włączony),
//   reka:{opis (tekst/funkcja), gotowe() → bool} — ta sama czynność do zrobienia samemu (autoruch wyłączony),
//   zapis:[{label, run()}] — przyciski zapisu pomiaru przy samodzielnej pracy,
//   pokaz(D,c,viz) — wymiary i znaczniki rysowane w scenie, żeby było widać, co i gdzie się mierzy,
//   speed — przyspieszenie symulacji przy autoruchu}
let TOUR=null,AUTORUCH=true;try{AUTORUCH=localStorage.getItem("lab-autoruch")!=="0"}catch(e){}
function tourOpen(){if(!T.tour)return;TOUR={i:-1,k:1,autoDone:false};$("stage").classList.add("touring");$("tour").classList.add("on");$("bTour").classList.add("on");tourGo(0)}
function tourClose(){if(!TOUR)return;TOUR=null;$("tour").classList.remove("on");$("stage").classList.remove("touring");$("bTour").classList.remove("on");setMode("pomiar");T.tour.exit&&T.tour.exit();forceRedraw()}
function tourStartAuto(){const s=T.tour.steps[TOUR.i];TOUR.autoDone=!s.auto;TOUR.k=s.auto&&AUTORUCH?(s.speed||1):1;if(s.auto&&AUTORUCH)s.auto.start&&s.auto.start()}
function tourGo(i){const S=T.tour.steps;i=Math.max(0,Math.min(S.length-1,i));TOUR.i=i;const s=S[i];
 if(s.cam)goCam(s.cam(),s.camMs||1400);setMode(s.nauka?"nauka":"pomiar");s.enter&&s.enter();tourStartAuto();forceRedraw();tourRender()}
function tourTick(dt){if(!TOUR)return;const s=T.tour.steps[TOUR.i];if(!s)return;
 if(AUTORUCH&&s.auto&&!TOUR.autoDone){TOUR.autoDone=!!s.auto.tick();if(TOUR.autoDone){TOUR.k=1;tourRender()}}
 if((TOUR._r=(TOUR._r||0)+dt)>0.25){TOUR._r=0;tourLive()}}
function tourPlot(){const p=T.tour.plot&&T.tour.plot();if(!p||p.pts.length<2)return"";const W=300,H=190,m={l:40,r:10,t:10,b:38};
 const xs=p.pts.map(q=>q[0]),ys=p.pts.map(q=>q[1]);let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);const px=(x1-x0)*0.12||0.1,py=(y1-y0)*0.12||0.1;x0-=px;x1+=px;y0-=py;y1+=py;
 const X=x=>m.l+(x-x0)/(x1-x0)*(W-m.l-m.r),Y=y=>H-m.b-(y-y0)/(y1-y0)*(H-m.t-m.b);
 const tick=(a,b)=>{const st=Math.pow(10,Math.floor(Math.log10((b-a)/3)));const s=(b-a)/st>8?st*2:st;const r=[];for(let v=Math.ceil(a/s)*s;v<=b+1e-9;v+=s)r.push(+v.toFixed(6));return r};
 let g=`<svg viewBox="0 0 ${W} ${H}" class="tplot" role="img" aria-label="${p.xl} i ${p.yl}">`;
 for(const v of tick(x0,x1))g+=`<line x1="${X(v)}" y1="${m.t}" x2="${X(v)}" y2="${H-m.b}" class="gl"/><text x="${X(v)}" y="${H-m.b+15}" text-anchor="middle">${fmt(v,2)}</text>`;
 for(const v of tick(y0,y1))g+=`<line x1="${m.l}" y1="${Y(v)}" x2="${W-m.r}" y2="${Y(v)}" class="gl"/><text x="${m.l-5}" y="${Y(v)+3.5}" text-anchor="end">${fmt(v,2)}</text>`;
 if(p.fit)g+=`<line x1="${X(x0)}" y1="${Y(p.fit.b+p.fit.a*x0)}" x2="${X(x1)}" y2="${Y(p.fit.b+p.fit.a*x1)}" class="fit"/>`;
 for(const[x,y]of p.pts)g+=`<circle cx="${X(x)}" cy="${Y(y)}" r="3.6" class="pt"/>`;
 return g+`<text x="${(W+m.l)/2}" y="${H-3}" text-anchor="middle" class="ax">${p.xl}</text><text x="11" y="${(H-m.b)/2}" text-anchor="middle" class="ax" transform="rotate(-90 11 ${(H-m.b)/2})">${p.yl}</text></svg>`}
const tv=v=>typeof v==="function"?v():v;
function tourStatus(s){if(AUTORUCH&&s.auto)return TOUR.autoDone?`<div class="tst ok">Zrobione. Przejdź dalej, kiedy chcesz.</div>`:`<div class="tst run">Wykonuje się samo…</div>`;
 if(!AUTORUCH&&s.reka){const ok=s.reka.gotowe?s.reka.gotowe():false;return`<div class="tst you${ok?" ok":""}"><b>${ok?"Zrobione":"Twoja kolej"}</b>${tv(s.reka.opis)}</div>`}return""}
function tourLive(){if(!TOUR)return;const s=T.tour.steps[TOUR.i];const tx=$("tourTxt");if(tx){const h=tv(s.text);if(tx.innerHTML!==h)tx.innerHTML=h}
 const sb=$("tourSt");if(sb){const h=tourStatus(s);if(sb.innerHTML!==h)sb.innerHTML=h}
 const tb=T.tour.table,rows=tb?tb.rows():[],cols=tb?tv(tb.cols):[];const k=JSON.stringify(rows)+cols.join();if(k!==TOUR._rows){TOUR._rows=k;
  $("tourData").innerHTML=(rows.length?`<table class="ttab"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table>`:`<p class="tempty">Pomiary pojawią się tutaj.</p>`)+tourPlot()}}
function tourRender(){if(!TOUR)return;const S=T.tour.steps,s=S[TOUR.i],n=S.length,last=TOUR.i===n-1;const zap=!AUTORUCH&&s.zapis?s.zapis:[];
 $("tour").innerHTML=`<div class="th"><b>Pokaz rozwiązania</b><button class="tx" id="tourX" aria-label="Zakończ pokaz">✕</button></div>
  <label class="tauto"><input type="checkbox" id="tAuto"${AUTORUCH?" checked":""}><span class="sw" aria-hidden="true"></span><span><b>Autoruch</b>${AUTORUCH?"czynności wykonują się same":"czynności wykonujesz sam"}</span></label>
  <div class="tsteps" aria-hidden="true">${S.map((_,j)=>`<i class="${j<TOUR.i?"d":j===TOUR.i?"c":""}"></i>`).join("")}</div>
  <div class="tn">Krok ${TOUR.i+1} z ${n}${AUTORUCH&&TOUR.k>1&&!TOUR.autoDone?` · symulacja przyspieszona ×${TOUR.k}`:""}</div><h3>${s.title}</h3><div class="ttxt" id="tourTxt">${tv(s.text)}</div>
  <div id="tourSt">${tourStatus(s)}</div>${zap.length?`<div class="tzap">${zap.map((z,j)=>`<button class="btn" data-z="${j}">${z.label}</button>`).join("")}</div>`:""}
  <div class="tctl"><button class="btn" id="tPrev"${TOUR.i?"":" disabled"}>Wstecz</button><button class="btn p" id="tNext">${last?"Zakończ":"Dalej"}</button></div>
  <div id="tourData"></div>`;TOUR._rows=null;tourLive();
 $("tourX").onclick=tourClose;$("tPrev").onclick=()=>tourGo(TOUR.i-1);$("tNext").onclick=()=>last?tourClose():tourGo(TOUR.i+1);
 $("tAuto").onchange=e=>{AUTORUCH=e.target.checked;try{localStorage.setItem("lab-autoruch",AUTORUCH?"1":"0")}catch(_){}if(AUTORUCH)tourStartAuto();else TOUR.k=1;tourRender()};
 $("tour").querySelectorAll("[data-z]").forEach(b=>b.onclick=()=>{zap[+b.dataset.z].run();forceRedraw();tourLive()})}
