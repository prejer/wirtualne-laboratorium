// ---------- pokaz rozwiązania: krok po kroku, przewijany tylko przez człowieka ----------
// T.tour = {steps:[krok], table:{cols, rows()}, plot(), snap() → stan, restore(stan), exit()}
// krok = {title, text, cam() → widok, nauka,
//   enter() — przygotowanie układu przy pierwszym wejściu (stan po nim jest zapamiętywany: Wstecz i „Powtórz ruch” wracają do niego),
//   ruch:{label, start(), tick() → true gdy skończone, speed} — czynność wykonywana przyciskiem „Wykonaj ruch”,
//   reka — opis, jak zrobić to samemu; zapis:[{label,run()}] — przyciski zapisu własnego pomiaru,
//   pokaz(D,c,viz) — wymiary i znaczniki w scenie: co i gdzie się mierzy}
let TOUR=null;
// wzory LaTeX (KaTeX z własnego serwera, ładowany dopiero przy pierwszym pokazie): $…$ w tekście, $$…$$ jako osobny wiersz
let KTX=null;function loadKatex(){if(KTX)return KTX;KTX=new Promise(res=>{const l=document.createElement("link");l.rel="stylesheet";l.href="vendor/katex/katex.min.css";document.head.appendChild(l);
 const a=document.createElement("script");a.src="vendor/katex/katex.min.js";a.onload=()=>{const b=document.createElement("script");b.src="vendor/katex/auto-render.min.js";b.onload=()=>res(true);b.onerror=()=>res(false);document.head.appendChild(b)};a.onerror=()=>res(false);document.head.appendChild(a)});return KTX}
function setMath(el,html){if(!el||el._src===html)return;el._src=html;el.innerHTML=html;if(!/\$/.test(html))return;loadKatex().then(ok=>{if(ok&&el._src===html&&window.renderMathInElement)renderMathInElement(el,{delimiters:[{left:"$$",right:"$$",display:true},{left:"$",right:"$",display:false}],throwOnError:false})})}
function tourOpen(){if(!T.tour)return;TOUR={i:-1,k:1,run:false,done:false,snaps:[]};$("stage").classList.add("touring");$("tour").classList.add("on");$("bTour").classList.add("on");tourGo(0,true)}
function tourClose(){if(!TOUR)return;TOUR=null;$("tour").classList.remove("on");$("stage").classList.remove("touring");$("bTour").classList.remove("on");setMode("pomiar");T.tour.exit&&T.tour.exit();forceRedraw()}
const tsnap=()=>T.tour.snap?JSON.parse(JSON.stringify(T.tour.snap())):null;
function tourGo(i,fwd){const S=T.tour.steps;i=Math.max(0,Math.min(S.length-1,i));const s=S[i];TOUR.i=i;TOUR.run=false;TOUR.done=false;TOUR.k=1;
 if(fwd||!TOUR.snaps[i]){s.enter&&s.enter();TOUR.snaps[i]=tsnap();TOUR.snaps.length=i+1}   // dalej: nowy stan; wstecz: powrót do stanu z początku kroku
 else if(T.tour.restore)T.tour.restore(JSON.parse(JSON.stringify(TOUR.snaps[i])));
 if(s.cam)goCam(s.cam(),s.camMs||1400);setMode(s.nauka?"nauka":"pomiar");forceRedraw();tourRender()}
function tourAct(){const s=T.tour.steps[TOUR.i];if(!s.ruch)return;if(TOUR.done||TOUR.run){if(T.tour.restore&&TOUR.snaps[TOUR.i])T.tour.restore(JSON.parse(JSON.stringify(TOUR.snaps[TOUR.i])));if(s.cam)goCam(s.cam(),500)}
 TOUR.run=true;TOUR.done=false;TOUR.k=s.ruch.speed||1;s.ruch.start&&s.ruch.start();forceRedraw();tourRender()}
function tourTick(dt){if(!TOUR)return;const s=T.tour.steps[TOUR.i];if(!s)return;
 if(TOUR.run&&s.ruch){if(s.ruch.tick()){TOUR.run=false;TOUR.done=true;TOUR.k=1;tourRender()}}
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
function tourLive(){if(!TOUR)return;const s=T.tour.steps[TOUR.i];setMath($("tourTxt"),tv(s.text))
 const tb=T.tour.table,rows=tb?tb.rows():[],cols=tb?tv(tb.cols):[];const k=JSON.stringify(rows)+cols.join();if(k!==TOUR._rows){TOUR._rows=k;
  $("tourData")._src=null;$("tourData").innerHTML=(rows.length?`<table class="ttab"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table>`:`<p class="tempty">Pomiary pojawią się tutaj.</p>`)+tourPlot();const td=$("tourData");if(/\$/.test(td.innerHTML)){const h=td.innerHTML;td._src=null;setMath(td,h)}}}
function tourRender(){if(!TOUR)return;const S=T.tour.steps,s=S[TOUR.i],n=S.length,last=TOUR.i===n-1;const zap=s.zapis||[];
 const act=s.ruch?`<div class="tact"><button class="btn p" id="tAct"${TOUR.run?" disabled":""}>${TOUR.run?"Wykonuje się…":TOUR.done?"↻ Powtórz ruch":"▶ "+(s.ruch.label||"Wykonaj ruch")}</button>${TOUR.done?`<span class="tok">Zrobione</span>`:""}</div>`:"";
 const own=s.reka?`<details class="town"><summary>Zrób to sam</summary><p></p>${zap.length?`<div class="tzap">${zap.map((z,j)=>`<button class="btn" data-z="${j}">${z.label}</button>`).join("")}</div>`:""}</details>`:"";
 $("tour").innerHTML=`<div class="th"><b>Pokaz rozwiązania</b><button class="tx" id="tourX" aria-label="Zakończ pokaz">✕</button></div>
  <div class="tsteps" aria-hidden="true">${S.map((_,j)=>`<i class="${j<TOUR.i?"d":j===TOUR.i?"c":""}"></i>`).join("")}</div>
  <div class="tn">Krok ${TOUR.i+1} z ${n}${TOUR.run&&TOUR.k>1?` · symulacja przyspieszona ×${TOUR.k}`:""}</div><h3 id="tourH"></h3><div class="ttxt" id="tourTxt"></div>
  ${act}${own}<div class="tctl"><button class="btn" id="tPrev"${TOUR.i?"":" disabled"}>Wstecz</button><button class="btn${s.ruch&&!TOUR.done?"":" p"}" id="tNext">${last?"Zakończ":"Dalej"}</button></div>
  <div id="tourData"></div>`;TOUR._rows=null;tourLive();const o=$("tour").querySelector(".town");if(o&&TOUR.ownOpen)o.open=true;if(o)o.ontoggle=()=>TOUR.ownOpen=o.open;
 setMath($("tourH"),s.title);setMath($("tourTxt"),tv(s.text));const rk=$("tour").querySelector(".town p");if(rk)setMath(rk,tv(s.reka));
 $("tourX").onclick=tourClose;$("tPrev").onclick=()=>tourGo(TOUR.i-1,false);$("tNext").onclick=()=>last?tourClose():tourGo(TOUR.i+1,true);const a=$("tAct");if(a)a.onclick=tourAct;
 $("tour").querySelectorAll("[data-z]").forEach(b=>b.onclick=()=>{zap[+b.dataset.z].run();forceRedraw();tourLive()})}
