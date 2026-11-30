/* Tryb pokazowy LaboClass (≈60 s) do nagrania ekranu: otwórz stronę z ?demo, np. https://laboclass.com/?demo#zadania
   Kliknij „Start”, odsuń swoją myszkę — dalej wszystko dzieje się samo, z własnym kursorem i efektem kliknięcia.
   Przebieg (stan w sessionStorage, bo przejście do doświadczenia przeładowuje stronę):
   1) katalog: przegląd kafelków, podgląd treści zadania płyty CD, otwarcie laboratorium
   2) płyta CD: Przewodnik 3D — kilka kroków z ruchami
   3) kulka: suwaki w „Przemieszczaniu”, przełączniki, widoki i obrót kamery */
(()=>{
const EXP=/[?&]eksport\b/.test(location.search);   // nagrywanie klatka po klatce (tools/film.py): bez ekranu startowego, krótsza wersja pod muzykę
 const K="laboclass-demo",ss=sessionStorage,ph=()=>+(ss.getItem(K)||0),setPh=n=>ss.setItem(K,String(n));
/* w trybie pokazowym nic nie zapisujemy: każdy przebieg zaczyna od czystego układu */
const _set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(this===localStorage&&/^lab-/.test(k))return;return _set.call(this,k,v)};
try{_set.call(localStorage,"lab-help-seen","1")}catch(e){}
const clean=()=>{try{Object.keys(localStorage).filter(k=>/^lab-(of56-2-led-cd|of65-2-kulka)-.*-state$/.test(k)).forEach(k=>localStorage.removeItem(k))}catch(e){}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const $=s=>document.querySelector(s);
async function el(sel,t=8000){const t0=Date.now();while(Date.now()-t0<t){const e=typeof sel==="function"?sel():$(sel);if(e&&e.offsetParent!==null)return e;await wait(80)}return null}
const byText=(sel,re)=>()=>[...document.querySelectorAll(sel)].find(b=>re.test(b.textContent)&&b.offsetParent!==null);

// ---------- kursor ----------
const css=document.createElement("style");css.textContent=`
html.demo,html.demo *{cursor:none!important}
#dcur{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;width:26px;height:26px;transform:translate(-100px,-100px);filter:drop-shadow(0 2px 3px rgba(0,0,0,.35));transition:none}
#dcur svg{width:26px;height:26px;display:block;transform-origin:3px 3px;transition:transform .12s}
#dcur.down svg{transform:scale(.86)}
.dring{position:fixed;z-index:2147483646;pointer-events:none;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:2.5px solid #2f62c6;background:rgba(47,98,198,.18);animation:dring .5s ease-out forwards}
@keyframes dring{from{transform:scale(.3);opacity:1}to{transform:scale(1.25);opacity:0}}
#dstart{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;background:rgba(15,28,45,.55);font:500 15px "Archivo",system-ui,sans-serif;color:#fff;text-align:center}
#dstart button{margin-top:14px;padding:12px 26px;border:0;border-radius:10px;background:#fff;color:#1f3d63;font:700 16px "Archivo",system-ui,sans-serif;cursor:pointer!important}
#install{display:none!important}
#dend{position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;background:linear-gradient(120deg,#1a3456 0%,#1f3d63 45%,#2b5487 100%);clip-path:circle(0 at var(--x) var(--y));transition:clip-path .9s cubic-bezier(.7,0,.2,1)}
#dend.on{clip-path:circle(150vmax at var(--x) var(--y))}
#dend .w{justify-content:center;font:800 clamp(64px,13vw,190px)/1 "Nunito",system-ui,sans-serif;letter-spacing:-.02em;color:#fff;display:flex}
#dend .w span{display:inline-block;opacity:0;transform:translateY(.45em) scale(.9);filter:blur(8px);transition:transform .7s cubic-bezier(.2,.9,.25,1.25),opacity .5s,filter .6s}
#dend .w span.c{font-weight:500}
#dend.go .w span{opacity:1;transform:none;filter:none}
#dend .ds{display:flex;flex-direction:column;align-items:center;gap:6px;margin-top:26px;text-align:center}
#dend .ds>*{opacity:0;transform:translateY(14px);transition:opacity .6s,transform .6s cubic-bezier(.2,.9,.3,1.15)}
#dend.go .ds>*{opacity:1;transform:none}
#dend .dp{font:500 clamp(18px,2.2vw,30px) "Outfit",system-ui,sans-serif;color:rgba(255,255,255,.7);transition-delay:1.15s!important}
#dend .dq{font:600 clamp(20px,2.6vw,36px) "Outfit",system-ui,sans-serif;color:#fff;transition-delay:1.6s!important}
#dend .du{margin-top:22px;padding:14px 34px;border-radius:999px;background:#fff;color:#1f3d63;font:800 clamp(20px,2.4vw,32px) "Nunito",system-ui,sans-serif;letter-spacing:.01em;box-shadow:0 12px 36px rgba(0,0,0,.25);transform:translateY(14px) scale(.85)!important;transition-delay:2.1s!important}
#dend.go .du{transform:none!important}
#dend .old{margin-top:22px;font:500 clamp(16px,2vw,26px) "Outfit","Archivo",system-ui,sans-serif;color:rgba(255,255,255,.82);text-align:center;opacity:0;transform:translateY(12px);transition:opacity .6s 1.1s,transform .6s 1.1s}
#dend.go .ds{opacity:1;transform:none}

#dcap{position:fixed;left:50%;top:78px;transform:translate(-50%,-16px) scale(.96);z-index:2147483645;padding:15px 30px;border-radius:999px;background:rgba(16,28,44,.95);border:1px solid rgba(255,255,255,.14);box-shadow:0 14px 40px rgba(8,18,32,.45);color:#fff;font:600 22px "Outfit","Archivo",system-ui,sans-serif;letter-spacing:.005em;white-space:nowrap;opacity:0;transition:opacity .25s,transform .35s cubic-bezier(.2,.9,.3,1.2);pointer-events:none}
#dcap.on{opacity:1;transform:translate(-50%,0) scale(1)}`;
document.head.appendChild(css);
let cx=innerWidth/2,cy=innerHeight/2,cur,cap;
function mk(){if(cur)return;document.documentElement.classList.add("demo");
 cur=document.createElement("div");cur.id="dcur";cur.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 2.5 3 19.5 7.6 15.3 10.6 22 13.6 20.7 10.7 14.1 17 14.1Z" fill="#fff" stroke="#17212c" stroke-width="1.5" stroke-linejoin="round"/></svg>';document.body.appendChild(cur);
 cap=document.createElement("div");cap.id="dcap";document.body.appendChild(cap);place()}
const place=()=>{cur.style.transform=`translate(${cx-3}px,${cy-3}px)`};
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
function move(x,y,ms=650){const x0=cx,y0=cy,t0=performance.now();return new Promise(r=>{const f=t=>{const u=Math.min(1,(t-t0)/ms),e=ease(u);cx=x0+(x-x0)*e;cy=y0+(y-y0)*e-Math.sin(Math.PI*u)*Math.min(40,Math.hypot(x-x0,y-y0)*.08);place();u<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)})}
const ctr=e=>{const b=e.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]};
async function to(e,ms){if(!e)return;if(zP)await zP;e.scrollIntoView({block:"nearest",behavior:"smooth"});await wait(80);const[x,y]=ctr(e);await move(x,y,ms)}
let zEls=[],zP=null;const DEMO=/^(dcur|dcap|dend|dstart)$/;
function pz(s,ms){/* lekkie zbliżenie całego widoku wokół kursora */const t=`transform ${ms}ms cubic-bezier(.3,.7,.2,1)`;
 if(s>1){zEls=[...document.body.children].filter(e=>!DEMO.test(e.id)&&!e.classList.contains("dring")&&e.tagName!=="SCRIPT"&&e.tagName!=="STYLE"&&getComputedStyle(e).display!=="none");
  zEls.forEach(e=>{const r=e.getBoundingClientRect();e.style.transition=t;e.style.transformOrigin=`${cx-r.left}px ${cy-r.top}px`;e.style.transform=`scale(${s})`})}
 else zEls.forEach(e=>{e.style.transition=t;e.style.transform=""});
 return wait(ms)}
async function tap(e,ms,z=false){if(!e)return;if(zP)await zP;await to(e,ms);if(z){await pz(1.2,750);await wait(250)}cur.classList.add("down");const r=document.createElement("div");r.className="dring";r.style.left=cx+"px";r.style.top=cy+"px";document.body.appendChild(r);setTimeout(()=>r.remove(),600);await wait(80);cur.classList.remove("down");e.click();await wait(90);if(z){await wait(500);zP=pz(1,850).then(()=>{zP=null})}}
function say(t,ms){cap.classList.remove("on");void cap.offsetWidth;cap.textContent=t;cap.classList.add("on");clearTimeout(cap._h);if(ms)cap._h=setTimeout(()=>cap.classList.remove("on"),ms)}
// suwak: kursor chwyta gałkę i przesuwa ją do wartości v (jak prawdziwe przeciąganie: pointerdown → input → pointerup)
async function slide(inp,v,ms=1200){if(!inp)return;inp.scrollIntoView({block:"nearest"});const b=inp.getBoundingClientRect(),mn=+inp.min,mx=+inp.max,px=val=>b.left+8+(b.width-16)*(val-mn)/(mx-mn),y=b.top+b.height/2;
 await move(px(+inp.value),y,500);cur.classList.add("down");inp.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}));const a=+inp.value,t0=performance.now();
 await new Promise(r=>{const f=t=>{const u=Math.min(1,(t-t0)/ms),val=a+(v-a)*ease(u);inp.value=val;inp.dispatchEvent(new Event("input",{bubbles:true}));cx=px(+inp.value);place();u<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
 window.dispatchEvent(new PointerEvent("pointerup",{bubbles:true}));inp.dispatchEvent(new Event("change",{bubbles:true}));cur.classList.remove("down");await wait(90)}
const sliderBy=re=>()=>{const L=[...document.querySelectorAll("#sliders label")].find(l=>re.test(l.textContent));return L&&(L.querySelector("input")||L.nextElementSibling)};
// obrót sceny: kursor „przeciąga” po scenie, kamera płynnie jedzie do nowego ujęcia
async function orbit(dyaw,dp,dd,ms=1500){const k=LAB.camGet(),x0=innerWidth*.62,y0=innerHeight*.5;await move(x0,y0,450);cur.classList.add("down");
 LAB.goCam({t:k.t,yaw:k.yaw+dyaw,pitch:k.pitch+dp,dist:k.dist*dd},ms);await move(x0-dyaw*170,y0+dp*170,ms);cur.classList.remove("down");await wait(90)}

// ---------- fazy ----------
const CAT=()=>$("#catalog");
function scrollCat(y,ms=1400){const c=CAT(),y0=c.scrollTop,t0=performance.now();return new Promise(r=>{const f=t=>{const u=Math.min(1,(t-t0)/ms);c.scrollTop=y0+(y-y0)*ease(u);u<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)})}
/* ujęcie katalogu: panel wyszukiwania u góry, pierwszy rząd w całości, kolejny lekko odsłonięty */
function catTarget(){const c=CAT(),top=c.getBoundingClientRect().top,st=c.scrollTop,nav=(c.querySelector(".nav")||{offsetHeight:64}).offsetHeight,
 pan=c.querySelector(".zpanel"),cards=[...c.querySelectorAll("#zg .kc")];if(!pan||!cards.length)return 0;
 const pY=pan.getBoundingClientRect().top-top+st,r1=cards[0].getBoundingClientRect().top,r2c=cards.find(k=>k.getBoundingClientRect().top>r1+20),
 r2=r2c?r2c.getBoundingClientRect().top-top+st:pY+innerHeight;
 return Math.max(0,Math.min(pY-nav-14,r2+120-c.clientHeight))}
async function catalog(){mk();CAT().scrollTop=0;await wait(250);
 /* start na stronie głównej: chwila na nagłówek, potem „Doświadczenia” w menu */
 if(!/^#zadania/.test(location.hash)){await move(innerWidth*.62,innerHeight*.42,900);await wait(1200);
  await tap(await el('.navl a[data-p="zadania"]'),800);await wait(700)}
 move(innerWidth*.5,innerHeight*.55,1400);await scrollCat(catTarget(),1500);await wait(160);say("Zadania doświadczalne z Olimpiady Fizycznej i matury",2300);
 const card=$('#zg .kc');await tap(card.querySelector(".kprev"),560);await wait(930);
 setPh(1);clean();await tap(await el("#prevGo"),480)}
async function cd(){mk();await wait(430);say("Uczeń nie czyta o doświadczeniu. Wykonuje je sam.",3600);
 await tap(await el("#goTour",12000),520);await wait(810);
 for(let i=0;i<(EXP?3:4);i++){const a=await el("#tAct",500);if(a&&!a.disabled){if(!cd.s){cd.s=1;say("Każdy krok widzi od razu w układzie 3D",3400);await tap(a,400)}else await tap(a,400);await wait(1180)}else await wait(500);
  await tap(await el("#tNext"),400);await wait(500)}
 setPh(2);clean();await tap(await el("#bZad"),520);await wait(560);
 const c=CAT(),k=[...c.querySelectorAll("#zg .kc")].find(x=>/kulki/i.test(x.textContent));
 if(k){const y=Math.max(0,k.getBoundingClientRect().top-c.getBoundingClientRect().top+c.scrollTop-c.clientHeight*.35);move(innerWidth*.5,innerHeight*.5,900);await scrollCat(y,900);await wait(120);await tap(k.querySelector(".krun"),480)}
 else location.hash="#of65-2-kulka/4242"}
async function zoom(f,ms){const k=LAB.camGet();LAB.goCam({t:k.t,yaw:k.yaw,pitch:k.pitch,dist:k.dist*f},ms);await wait(ms)}
async function kulka(){mk();await wait(430);say("Sam ustawia układ i steruje kamerą",3600);
 await tap(await el("#goStart",12000),480);await wait(310);await zoom(.6,900);
 await slide(await el(sliderBy(/Plastelina/)),0.05,850);await wait(160);
 await slide(await el(sliderBy(/Kulka/)),0.36,850);await wait(120);
 await orbit(-.55,.12,.85,1150);
 await tap(await el(byText("#slActs button",/Puść kulkę/)),480);await wait(1550);
 say("Sam mierzy i odczytuje wynik, jak w pracowni",4200);await tap(await el(byText("#slActs button",/kalk/i)),480);await wait(500);
 const vb=[...document.querySelectorAll("#views button")];if(vb[1]){await tap(vb[1],480);await wait(810)}
 await tap(await el(byText("#slActs button",/Paski/)),480);await wait(370);
 if(!EXP){await orbit(.7,-.1,.95,1250);await wait(190)}
 setPh(3);await outro()}
const endHTML=()=>`<div><div class="w">${[..."Labo"].map(c=>`<span>${c}</span>`).join("")+[..."Class"].map(c=>`<span class="c">${c}</span>`).join("")}</div><div class="ds"><div class="dp">Brakuje sprzętu albo czasu na doświadczenia?</div><div class="dq">Masz LaboClass. Interaktywnie. Sprawnie. Skutecznie.</div><div class="du">www.laboclass.pl</div></div></div>`;
async function outro(){cap.classList.remove("on");await move(innerWidth*.5,innerHeight*.5,600);cur.classList.add("down");await wait(120);cur.classList.remove("down");
 const d=document.createElement("div");d.id="dend";d.style.setProperty("--x",cx+"px");d.style.setProperty("--y",cy+"px");
 d.innerHTML=endHTML();
 document.body.appendChild(d);d.querySelectorAll(".w span").forEach((e,i)=>e.style.transitionDelay=(.45+i*.06)+"s");
 cur.style.opacity="0";await wait(30);d.classList.add("on","go");addEventListener("keydown",e=>{if(e.key==="Escape"){ss.removeItem(K);location.href=location.pathname+"?demo#zadania"}})}
async function outroStatic(){mk();cur.style.opacity="0";cx=innerWidth/2;cy=innerHeight/2;const d=document.createElement("div");d.id="dend";d.style.cssText="--x:50%;--y:50%;transition:none";d.innerHTML=endHTML();document.body.appendChild(d);d.classList.add("on","go");addEventListener("keydown",e=>{if(e.key==="Escape"){ss.removeItem(K);location.href=location.pathname+"?demo#zadania"}})}
async function startScreen(){if(EXP){setPh(0);clean();await wait(400);return catalog()}let ok=true;try{const r=await fetch("/api/me",{credentials:"same-origin",cache:"no-store"});ok=r.ok||r.status===404}catch(e){}
 if(!ok){const d=document.createElement("div");d.id="dstart";d.innerHTML='<div><b style="font-size:20px">Najpierw zaloguj się</b><br>Pokaz otwiera doświadczenie z kulką, które wymaga konta.<br>Zamknij to okno, kliknij „Zaloguj się” w menu, a potem otwórz /demo jeszcze raz.<br><button>Zamknij</button></div>';document.body.appendChild(d);d.querySelector("button").onclick=()=>d.remove();return}
 const d=document.createElement("div");d.id="dstart";d.innerHTML='<div><b style="font-size:20px">Tryb pokazowy LaboClass (≈60 s)</b><br>Włącz nagrywanie ekranu (najlepiej pełny ekran, F11), kliknij Start i odsuń myszkę.<br><button>Start</button></div>';
 document.body.appendChild(d);d.querySelector("button").onclick=async()=>{d.remove();setPh(0);clean();await wait(1550);catalog()}}
function hideUser(){const f=()=>{const b=document.getElementById("navLogin");if(b&&b.classList.contains("me")){b.classList.remove("me");b.lastChild.textContent="Zaloguj się"}};f();new MutationObserver(f).observe(document.body,{childList:true,subtree:true})}
function boot(){hideUser();const p=ph(),h=location.hash;if(p===3)return outroStatic();
 if(/of56-2-led-cd/.test(h)&&p===1)cd();else if(/of56-2-led-cd/.test(h)&&p===2)location.hash="#of65-2-kulka/4242";else if(/of65-2-kulka/.test(h)&&p===2)kulka();else{if(h&&h!=="#"&&!/^#zadania/.test(h)){history.replaceState(null,"",location.pathname+location.search);location.reload();return}startScreen()}}
if(document.readyState==="complete")setTimeout(boot,600);else addEventListener("load",()=>setTimeout(boot,600));
})();
