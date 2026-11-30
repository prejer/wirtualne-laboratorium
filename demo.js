/* Tryb pokazowy LaboClass (≈60 s) do nagrania ekranu: otwórz stronę z ?demo, np. https://laboclass.com/?demo#zadania
   Kliknij „Start”, odsuń swoją myszkę — dalej wszystko dzieje się samo, z własnym kursorem i efektem kliknięcia.
   Przebieg (stan w sessionStorage, bo przejście do doświadczenia przeładowuje stronę):
   1) katalog: przegląd kafelków, podgląd treści zadania płyty CD, otwarcie laboratorium
   2) płyta CD: Przewodnik 3D — kilka kroków z ruchami
   3) kulka: suwaki w „Przemieszczaniu”, przełączniki, widoki i obrót kamery */
(()=>{
const K="laboclass-demo",ss=sessionStorage,ph=()=>+(ss.getItem(K)||0),setPh=n=>ss.setItem(K,String(n));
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
#dcap{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:2147483645;padding:10px 18px;border-radius:999px;background:rgba(18,30,46,.88);color:#fff;font:600 15px "Outfit","Archivo",system-ui,sans-serif;letter-spacing:.01em;opacity:0;transition:opacity .3s;pointer-events:none}
#dcap.on{opacity:1}`;
document.head.appendChild(css);
let cx=innerWidth/2,cy=innerHeight/2,cur,cap;
function mk(){if(cur)return;document.documentElement.classList.add("demo");
 cur=document.createElement("div");cur.id="dcur";cur.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 2.5 3 19.5 7.6 15.3 10.6 22 13.6 20.7 10.7 14.1 17 14.1Z" fill="#fff" stroke="#17212c" stroke-width="1.5" stroke-linejoin="round"/></svg>';document.body.appendChild(cur);
 cap=document.createElement("div");cap.id="dcap";document.body.appendChild(cap);place()}
const place=()=>{cur.style.transform=`translate(${cx-3}px,${cy-3}px)`};
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
function move(x,y,ms=650){const x0=cx,y0=cy,t0=performance.now();return new Promise(r=>{const f=t=>{const u=Math.min(1,(t-t0)/ms),e=ease(u);cx=x0+(x-x0)*e;cy=y0+(y-y0)*e-Math.sin(Math.PI*u)*Math.min(40,Math.hypot(x-x0,y-y0)*.08);place();u<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)})}
const ctr=e=>{const b=e.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]};
async function to(e,ms){if(!e)return;e.scrollIntoView({block:"nearest",behavior:"smooth"});await wait(120);const[x,y]=ctr(e);await move(x,y,ms)}
async function tap(e,ms){if(!e)return;await to(e,ms);cur.classList.add("down");const r=document.createElement("div");r.className="dring";r.style.left=cx+"px";r.style.top=cy+"px";document.body.appendChild(r);setTimeout(()=>r.remove(),600);await wait(110);cur.classList.remove("down");e.click();await wait(150)}
function say(t,ms){cap.textContent=t;cap.classList.add("on");clearTimeout(cap._h);if(ms)cap._h=setTimeout(()=>cap.classList.remove("on"),ms)}
// suwak: kursor chwyta gałkę i przesuwa ją do wartości v (jak prawdziwe przeciąganie: pointerdown → input → pointerup)
async function slide(inp,v,ms=1200){if(!inp)return;inp.scrollIntoView({block:"nearest"});const b=inp.getBoundingClientRect(),mn=+inp.min,mx=+inp.max,px=val=>b.left+8+(b.width-16)*(val-mn)/(mx-mn),y=b.top+b.height/2;
 await move(px(+inp.value),y,500);cur.classList.add("down");inp.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}));const a=+inp.value,t0=performance.now();
 await new Promise(r=>{const f=t=>{const u=Math.min(1,(t-t0)/ms),val=a+(v-a)*ease(u);inp.value=val;inp.dispatchEvent(new Event("input",{bubbles:true}));cx=px(+inp.value);place();u<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
 window.dispatchEvent(new PointerEvent("pointerup",{bubbles:true}));inp.dispatchEvent(new Event("change",{bubbles:true}));cur.classList.remove("down");await wait(150)}
const sliderBy=re=>()=>{const L=[...document.querySelectorAll("#sliders label")].find(l=>re.test(l.textContent));return L&&(L.querySelector("input")||L.nextElementSibling)};
// obrót sceny: kursor „przeciąga” po scenie, kamera płynnie jedzie do nowego ujęcia
async function orbit(dyaw,dp,dd,ms=1500){const k=LAB.camGet(),x0=innerWidth*.62,y0=innerHeight*.5;await move(x0,y0,450);cur.classList.add("down");
 LAB.goCam({t:k.t,yaw:k.yaw+dyaw,pitch:k.pitch+dp,dist:k.dist*dd},ms);await move(x0-dyaw*170,y0+dp*170,ms);cur.classList.remove("down");await wait(150)}

// ---------- fazy ----------
const CAT=()=>$("#catalog");
function scrollCat(y,ms=1400){const c=CAT(),y0=c.scrollTop,t0=performance.now();return new Promise(r=>{const f=t=>{const u=Math.min(1,(t-t0)/ms);c.scrollTop=y0+(y-y0)*ease(u);u<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)})}
/* ujęcie katalogu: panel wyszukiwania u góry, pierwszy rząd w całości, kolejny lekko odsłonięty */
function catTarget(){const c=CAT(),top=c.getBoundingClientRect().top,st=c.scrollTop,nav=(c.querySelector(".nav")||{offsetHeight:64}).offsetHeight,
 pan=c.querySelector(".zpanel"),cards=[...c.querySelectorAll("#zg .kc")];if(!pan||!cards.length)return 0;
 const pY=pan.getBoundingClientRect().top-top+st,r1=cards[0].getBoundingClientRect().top,r2c=cards.find(k=>k.getBoundingClientRect().top>r1+20),
 r2=r2c?r2c.getBoundingClientRect().top-top+st:pY+innerHeight;
 return Math.max(0,Math.min(pY-nav-14,r2+120-c.clientHeight))}
async function catalog(){mk();CAT().scrollTop=0;await wait(400);say("LaboClass — doświadczenia z fizyki w 3D",2400);
 move(innerWidth*.5,innerHeight*.55,1400);await scrollCat(catTarget(),1500);await wait(250);
 const card=$('#zg .kc');await tap(card.querySelector(".kprev"),700);await wait(1500);
 setPh(1);await tap(await el("#prevGo"),600)}
async function cd(){mk();await wait(700);say("Przewodnik 3D prowadzi krok po kroku",2400);
 await tap(await el("#goTour",12000),650);await wait(1300);
 for(let i=0;i<4;i++){const a=await el("#tAct",500);if(a&&!a.disabled){await tap(a,500);await wait(1900)}else await wait(800);
  await tap(await el("#tNext"),500);await wait(800)}
 setPh(2);await tap(await el("#bZad"),650);await wait(900);
 const c=CAT(),k=[...c.querySelectorAll("#zg .kc")].find(x=>/kulki/i.test(x.textContent));
 if(k){const y=Math.max(0,k.getBoundingClientRect().top-c.getBoundingClientRect().top+c.scrollTop-c.clientHeight*.35);move(innerWidth*.5,innerHeight*.5,900);await scrollCat(y,900);await wait(200);await tap(k.querySelector(".krun"),600)}
 else location.hash="#of65-2-kulka/4242"}
async function zoom(f,ms){const k=LAB.camGet();LAB.goCam({t:k.t,yaw:k.yaw,pitch:k.pitch,dist:k.dist*f},ms);await wait(ms)}
async function kulka(){mk();await wait(700);say("Sterujesz sam: suwaki, przełączniki, kamera",2800);
 await tap(await el("#goStart",12000),600);await wait(500);await zoom(.6,900);
 await slide(await el(sliderBy(/Plastelina/)),0.05,1100);await wait(250);
 await slide(await el(sliderBy(/Kulka/)),0.36,1100);await wait(200);
 await orbit(-.55,.12,.85,1400);
 await tap(await el(byText("#slActs button",/Puść kulkę/)),600);await wait(2500);
 await tap(await el(byText("#slActs button",/kalk/i)),600);await wait(800);
 const vb=[...document.querySelectorAll("#views button")];if(vb[1]){await tap(vb[1],600);await wait(1300)}
 await tap(await el(byText("#slActs button",/Paski/)),600);await wait(600);
 await orbit(.7,-.1,.95,1600);await wait(300);
 say("LaboClass",0);await move(innerWidth*.5,innerHeight*.5,800);ss.removeItem(K)}
function startScreen(){const d=document.createElement("div");d.id="dstart";d.innerHTML='<div><b style="font-size:20px">Tryb pokazowy LaboClass (≈60 s)</b><br>Włącz nagrywanie ekranu (najlepiej pełny ekran, F11), kliknij Start i odsuń myszkę.<br><button>Start</button></div>';
 document.body.appendChild(d);d.querySelector("button").onclick=async()=>{d.remove();setPh(0);await wait(2500);catalog()}}
function boot(){const p=ph(),h=location.hash;
 if(/of56-2-led-cd/.test(h)&&p===1)cd();else if(/of56-2-led-cd/.test(h)&&p===2)location.hash="#of65-2-kulka/4242";else if(/of65-2-kulka/.test(h)&&p===2)kulka();else{if(!/^#zadania/.test(h)){location.hash="#zadania";return}startScreen()}}
if(document.readyState==="complete")setTimeout(boot,600);else addEventListener("load",()=>setTimeout(boot,600));
})();
