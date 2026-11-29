/* Liceum (podstawa programowa, zakres rozszerzony, V.8 a, b, e) — Wahadło matematyczne: wyznaczanie przyspieszenia ziemskiego.
   Fizyka: pełne równanie θ'' = −(g/L)·sinθ − b·θ' (bez przybliżenia małych kątów — przy dużych wychyleniach okres rośnie),
   L liczone do środka kulki; ukryte: przesunięcie zaczepu (węzeł), tłumienie. Uczeń sam mierzy L taśmą i czas stoperem. */
(()=>{const{V,add,sub,mul,len,nrm,Z}=LAB;const S=LAB.sprzet;let P={},gauss=()=>0;
const g=9.81,FLOOR=-0.75,TB={x0:-0.6,x1:0.6,y0:-0.6,y1:0,th:0.028,floor:FLOOR};
const H=0.72,PIV=V(0,0.11,H),RB=0.012;                     // zaczep nici, promień kulki
const st={L:0.80,th:0,om:0,held:false,t:0,run:false,maxTh:0};let tHalf=[],lastSign=0,tSim=0,cross=0,job=null,relDeg=0,autoStop=0;   // relDeg: wychylenie, z którego ostatnio puszczono kulkę [°]
const Lc=()=>st.L+RB+P.knot;                              // długość do środka kulki (z ukrytym przesunięciem węzła)
const bob=()=>add(PIV,V(Lc()*Math.sin(st.th),0,-Lc()*Math.cos(st.th)));
function step(dt){if(st.run)st.t+=dt;tSim+=dt;if(st.held)return;const L=Lc();
 // RK4 dla θ'' = −(g/L)sinθ − bθ' − c·θ'|θ'| (opór powietrza)
 const f=(th,om)=>-(g/L)*Math.sin(th)-P.b*om-P.c*om*Math.abs(om)*L;const k1t=st.om,k1o=f(st.th,st.om),k2t=st.om+k1o*dt/2,k2o=f(st.th+k1t*dt/2,st.om+k1o*dt/2),
  k3t=st.om+k2o*dt/2,k3o=f(st.th+k2t*dt/2,st.om+k2o*dt/2),k4t=st.om+k3o*dt,k4o=f(st.th+k3t*dt,st.om+k3o*dt);
 const th0=st.th,om0=st.om;st.th+=dt/6*(k1t+2*k2t+2*k3t+k4t);st.om+=dt/6*(k1o+2*k2o+2*k3o+k4o);
 const s=Math.sign(st.th);if(s!==0&&lastSign!==0&&s!==lastSign){cross++;tHalf.push(tSim-dt*Math.abs(st.th)/(Math.abs(st.th-th0)||1))}if(s)lastSign=s;if(tHalf.length>8)tHalf.shift();
 // automatyczne zatrzymanie stopera (przewodnik): po zadanej liczbie przejść przez pion, w punkcie zwrotnym — dokładnie w kroku symulacji
 if(autoStop&&cross>=autoStop&&Math.sign(st.om)!==Math.sign(om0)){st.run=false;autoStop=0}}
function periodMeas(){if(tHalf.length<3)return null;return 2*(tHalf[tHalf.length-1]-tHalf[0])/(tHalf.length-1)}
function draw(D){S.statyw({baza:V(0,-0.27,0),H,belka:0.42,belkaY:-0.08});
 // zacisk na końcu poprzeczki i nić
 D.box(add(PIV,V(0,0,-0.004)),V(0.01,0,0),V(0,0.008,0),V(0,0,0.008),"#26292e",{metal:15});const b=bob(),top=add(PIV,V(0,0,-0.012));
 S.nic([top,add(b,mul(nrm(sub(top,b)),RB))],{grubosc:0.0006,kolor:"#efefe6"});D.sphere(b,RB,"#c4cad1",{metal:70,spec:0.9,amb:0.35,nl:22,n:36});
 // taśma miernicza zwisająca z poprzeczki (zero na krawędzi zacisku), stoper i kątomierz-tektura za nicią
 S.miarka({o:add(PIV,V(0.014,0.003,-0.012)),d:V(0,0,-1),w:V(1,0,0),L:1.4,W:0.016});
 S.stoper({c:V(0.16,-0.07,0),czas:st.t,biegnie:st.run,obrot:true});   // wyświetlaczem do patrzącego
 // kątomierz kartonowy przyklejony za zaczepem (do oceny amplitudy)
 const kc=add(PIV,V(0,0.012,-0.012));for(let a=-40;a<=40;a+=5){const r0=a%10?0.085:0.075,u=V(Math.sin(a*Math.PI/180),0,-Math.cos(a*Math.PI/180));D.lineNow(add(kc,mul(u,r0)),add(kc,mul(u,0.095)),0.0006,"#333")}
 D.quadNow([add(kc,V(-0.07,0.0005,0)),add(kc,V(0.07,0.0005,0)),add(kc,V(0.07,0.0005,-0.1)),add(kc,V(-0.07,0.0005,-0.1))],"rgba(240,232,214,.85)")}

// ---------- przewodnik 3D ----------
const F=(v,d)=>LAB.fmt(v,d),FM=(v,d)=>F(v,d).replace(",","{,}");
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
const lRead=()=>r1((st.L+P.knot)*100);                 // odczyt taśmy przy górze kulki [cm]
const LRead=()=>r1(lRead()+RB*100);                    // L = odczyt + promień kulki [cm]
const ease=u=>u<0?0:u>1?1:u*u*(3-2*u);
function* wait(T){const t0=tSim;while(tSim-t0<T)yield}
function* setLen(L,T=0.8){st.held=true;st.th=0;st.om=0;const a=st.L,t0=tSim;while(tSim-t0<T){st.L=a+(L-a)*ease((tSim-t0)/T);yield}st.L=L;st.held=false}
function* swing(deg){st.held=true;st.om=0;const a=st.th,b=deg*Math.PI/180,t0=tSim;while(tSim-t0<0.5){st.th=a+(b-a)*ease((tSim-t0)/0.5);yield}st.th=b;st.held=false;tHalf=[];lastSign=0;cross=0;relDeg=deg;st.t=0;st.run=true;autoStop=40;yield}   // stoper rusza w chwili puszczenia
// pomiar czasu 20 okresów stoperem: start przy puszczeniu, stop gdy kulka po 20 pełnych wahnięciach wraca do wychylenia; refleks ±0,1 s
// pomiar czasu 20 okresów: stoper włączony przy puszczeniu, zatrzymany po 20 pełnych wahnięciach (powrót do wychylenia); refleks: ±0,1 s przy starcie i stopie
function* time20(out){const q={n:20,t:null};out&&out(q);while(st.run)yield;q.t=r2(st.t+0.07*gauss()+0.07*gauss());st.t=Math.max(0,q.t);return q}
function* jobT(Lcm,deg,out){if(Lcm!=null)yield*setLen(Lcm/100-RB-P.knot+0.004*gauss());yield*swing(deg);const q={L:LRead(),A:deg,t:null,T:null};out&&out(q);const r=yield*time20(v=>{q.live=v});q.t=r.t;q.T=r2(q.t/20)/1;q.T=Math.round(q.t/20*1000)/1000;q.T2=q.T*q.T;return q}
// ta sama czynność bez animacji (gdy ktoś przeskoczy kroki z pomiarami)
function runSync(gen){for(let i=0;i<200000;i++){step(0.002);const r=gen.next();if(r.done)return r.value}}
const fitL=P2=>{const n=P2.length;if(n<2)return null;const mx=P2.reduce((s,p)=>s+p[0],0)/n,my=P2.reduce((s,p)=>s+p[1],0)/n;let a=0,b=0;for(const[x,y]of P2){a+=(x-mx)*(y-my);b+=(x-mx)**2}const k=a/b;return{a:k,b:my-k*mx}};
const TR={ph:"wstep",ra:[],rl:[],cur:null};
const AS=[5,10,20,40],LS=[30,45,60,75,90,105];
const camAll=()=>({t:V(0,0.05,0.25),yaw:2.75,pitch:0.22,dist:1.9});
const camTop=()=>({t:add(PIV,V(0,0,-0.08)),yaw:Math.PI-0.3,pitch:0.15,dist:0.35});
const camBob=()=>({t:add(PIV,V(0,0,-Lc())),yaw:Math.PI-0.15,pitch:0.1,dist:0.45});
const camWork=()=>({t:V(0.05,0.0,0.25),yaw:Math.PI-0.45,pitch:0.35,dist:1.5});
function showL(D,c,viz){const b=bob(),x=0.05;viz.dim(c,D,add(PIV,V(x,0,-0.012)),V(PIV.x+x,PIV.y,b.z),"L = "+FM(LRead(),1).replace("{,}",",")+" cm","#c8372d")}
const TOURDEF={exit(){job=null},
 snap:()=>({L:st.L,TR:{ph:TR.ph,ra:TR.ra.slice(),rl:TR.rl.slice()}}),restore(o){job=null;st.L=o.L;st.th=0;st.om=0;st.held=false;st.run=false;st.t=0;Object.assign(TR,o.TR);TR.cur=null},
 table:{cols:()=>TR.ph==="amp"?["amplituda","$t_{20}$ [s]","$T$ [s]"]:["$L$ [cm]","$t_{20}$ [s]","$T$ [s]","$T^2$ [s²]"],
  rows:()=>TR.ph==="amp"?TR.ra.map(q=>[q.A+"°",F(q.t,2),F(q.T,3)]):TR.rl.map(q=>[F(q.L,1),F(q.t,2),F(q.T,3),F(q.T2,3)])},
 plot:()=>{if(TR.ph==="amp")return null;const P2=TR.rl.map(q=>[q.L/100,q.T2]);return{pts:P2,fit:fitL(P2),xl:"L [m]",yl:"T² [s²]"}},
 steps:[
 {title:"Układ pomiarowy",cam:camAll,enter(){job=null;TR.ph="wstep";TR.ra=[];TR.rl=[];st.L=0.8;st.th=0;st.om=0;st.run=false;st.t=0},
  pokaz(D,c,viz){viz.ring(c,D,PIV,"zaczep nici","#1f3d63",10);viz.ring(c,D,bob(),"kulka","#1f3d63",12);viz.ring(c,D,V(0.16,-0.07,0),"stoper","#1f3d63",12);viz.ring(c,D,add(PIV,V(0.014,0.003,-0.35)),"taśma miernicza","#1f3d63",10)},
  text:`<p>Stalowa kulka wisi na nici zaciśniętej na końcu poprzeczki statywu. Obok nici zwisa taśma miernicza z zerem przy zacisku, a na stole leży stoper.</p><p>Wahadło odchylamy o niewielki kąt i mierzymy czas wielu wahnięć. Z zależności okresu od długości wyznaczymy $g$.</p>`},
 {title:"Długość wahadła L",cam:camBob,pokaz:showL,enter(){job=null},
  reka:"Odczytaj na taśmie, na wysokości której kreski jest górny brzeg kulki, i dodaj promień kulki (12 mm).",
  text:()=>`<p>Długość wahadła liczymy od zaczepu do <b>środka</b> kulki. Na taśmie odczytujemy górny brzeg kulki i dodajemy promień ($24\\ \\mathrm{mm}/2$):</p><span class="tres">$l = ${FM(lRead(),1)}\\ \\mathrm{cm}\\qquad L = l + r = ${FM(LRead(),1)}\\ \\mathrm{cm}$</span><p class="twhy"><b>Dlaczego do środka?</b> Kulka zachowuje się jak punkt skupiony w jej środku masy — wzór $T = 2\\pi\\sqrt{L/g}$ dotyczy właśnie tej odległości.</p>`},
 {title:"Okres: 20 wahnięć",cam:camWork,enter(){job=null;TR.cur=null},
  ruch:{label:"Odchyl o 10°, puść i zmierz",speed:4,start(){job=jobT(null,10,v=>{TR.cur=v})},tick:()=>!job},
  reka:"Odchyl kulkę suwakiem o kilka stopni (kątomierz z tektury za nicią) i puść. Włącz stoper, policz 20 pełnych wahnięć i zatrzymaj.",
  text:()=>{const q=TR.cur,lv=q&&q.live;return`<p>Odchylamy kulkę o ok. $10^\\circ$ i puszczamy. Włączamy stoper i liczymy 20 pełnych wahnięć (tam i z powrotem), potem zatrzymujemy stoper.</p>${q?`<span class="tres">${q.t!=null?`$t_{20} = ${FM(q.t,2)}\\ \\mathrm{s}\\qquad T = \\dfrac{t_{20}}{20} = ${FM(q.T,3)}\\ \\mathrm{s}$`:`liczymy: $${Math.min(20,Math.floor(cross/2))}$ / 20 wahnięć`}</span>`:""}<p class="twhy"><b>Dlaczego 20, a nie jedno?</b> Refleks przy włączaniu i wyłączaniu stopera to ok. $0{,}1\\ \\mathrm{s}$. Przy 20 wahnięciach ten błąd dzieli się przez 20.</p>`}},
 {title:"Czy okres zależy od amplitudy?",cam:camWork,enter(){job=null;TR.ph="amp"},
  ruch:{label:"Zmierz dla 5°, 10°, 20°, 40°",speed:8,start(){TR.ra=[];TR.cur=null;job=(function*(){for(const a of AS){const r=yield*jobT(null,a,v=>{TR.cur=v});TR.ra.push(r)}TR.cur=null})()},tick:()=>!job},
  reka:"Powtórz pomiar 20 wahnięć dla kilku wychyleń, przy tej samej długości nici.",
  zapis:[{label:"Zapisz pomiar",run(){if(!st.t){LAB.flash("Najpierw zmierz czas stoperem");return}TR.ra.push({A:relDeg,t:r2(st.t),T:Math.round(st.t/20*1000)/1000})}}],
  text:()=>{const q=TR.cur;return`<p>Ta sama długość, różne wychylenia początkowe.</p>${q?`<span class="tres">amplituda $${q.A}^\\circ$${q.live&&q.live.t==null?`: liczymy $${Math.min(20,Math.floor(cross/2))}$ / 20`:""}</span>`:""}<p>Dla małych kątów okres prawie się nie zmienia — wahadło jest izochroniczne. Przy dużych wychyleniach rośnie: przy $40^\\circ$ o ok. $3\\%$.</p><p class="twhy"><b>Skąd ta różnica?</b> Wzór $T = 2\\pi\\sqrt{L/g}$ wynika z przybliżenia $\\sin\\theta \\approx \\theta$. Dla dużych kątów siła zwrotna $mg\\sin\\theta$ jest mniejsza niż $mg\\,\\theta$, więc kulka wraca wolniej.</p>`}},
 {title:"Seria: T od L",cam:camWork,enter(){job=null;TR.ph="len"},
  ruch:{label:"Zmierz dla 6 długości",speed:10,start(){TR.rl=[];TR.cur=null;job=(function*(){for(const L of LS){const r=yield*jobT(L,8,v=>{TR.cur=v});TR.rl.push(r)}TR.cur=null})()},tick:()=>!job},
  reka:"Zmieniaj długość nici suwakiem, za każdym razem zmierz L i czas 20 wahnięć przy małym wychyleniu. Zapisz pomiar.",
  zapis:[{label:"Zapisz pomiar",run(){if(!st.t){LAB.flash("Najpierw zmierz czas stoperem");return}const T=Math.round(st.t/20*1000)/1000;TR.rl.push({L:LRead(),t:r2(st.t),T,T2:T*T})}}],
  text:()=>{const q=TR.cur,f=fitL(TR.rl.map(q=>[q.L/100,q.T2]));return`<p>Skracamy lub wydłużamy nić, za każdym razem mierzymy $L$ i czas 20 wahnięć przy małym wychyleniu.</p>${q?`<span class="tres">$L = ${FM(q.L,1)}\\ \\mathrm{cm}$${q.t!=null?`$\\quad T = ${FM(q.T,3)}\\ \\mathrm{s}$`:""}</span>`:""}<p>Z $T = 2\\pi\\sqrt{L/g}$ wynika $T^2 = \\dfrac{4\\pi^2}{g}\\,L$ — punkty $(L,\\ T^2)$ leżą na prostej.</p>${f&&TR.rl.length>1?`<span class="tres">nachylenie $a = ${FM(f.a,3)}\\ \\mathrm{s^2/m}$</span>`:""}`}},
 {title:"Wynik: g",cam:camAll,enter(){job=null;TR.ph="len";if(TR.rl.length<2){TR.rl=LS.map(L=>runSync(jobT(L,8)));st.th=0;st.om=0;st.run=false}},
  text:()=>{const f=fitL(TR.rl.map(q=>[q.L/100,q.T2]));if(!f)return"<p>Potrzebna jest seria pomiarów.</p>";const gg=4*Math.PI*Math.PI/f.a;return`<p>Z nachylenia prostej $T^2(L)$:</p>$$g=\\frac{4\\pi^2}{a}$$<span class="tres">$a = ${FM(f.a,3)}\\ \\mathrm{s^2/m}\\qquad g = ${FM(gg,2)}\\ \\mathrm{m/s^2}$</span><p>Wyraz wolny prostej $b = ${FM(f.b,3)}\\ \\mathrm{s^2}$ powinien być bliski zera. Jeśli nie jest, długości mierzone są z błędem systematycznym (np. węzeł nici w zacisku) — nachylenie, a więc i $g$, jest na to niewrażliwe.</p>`}}]};
LAB.defineTask({id:"lo-wahadlo",hasTimeScale:true,tour:TOURDEF,
 meta:{kicker:"Liceum · matura rozszerzona · V.8",title:"Wahadło matematyczne — wyznaczanie g",desc:"Statyw, nić, stalowa kulka, taśma miernicza i stoper. Zbadaj T(L) i wyznacz przyspieszenie ziemskie."},
 task:{"sprzet": ["statyw z poprzeczką", "nić", "stalowa kulka (średnica $24\\ \\mathrm{mm}$)", "taśma miernicza", "stoper", "kątomierz z tektury"], "zadania": [["A)", "Pokaż, że okres małych drgań nie zależy od amplitudy."], ["B)", "Zbadaj zależność okresu od długości wahadła."], ["C)", "Wyznacz przyspieszenie ziemskie $g$."]]},
 hints:["Mierz czas kilkunastu lub kilkudziesięciu pełnych wahnięć, a nie jednego — błąd refleksu rozłoży się na wszystkie.", "Długość wahadła to odległość od zaczepu do środka kulki.", "Dla małych wychyleń $T = 2\\pi\\sqrt{L/g}$, więc $T^2$ zależy od $L$ liniowo. Z nachylenia prostej wyznaczysz $g$."],
 params:{knot:{min:-0.004,max:0.006},b:{min:0.004,max:0.009},c:{min:0.01,max:0.02}},
 scene:{table:TB,draw,light:V(0.3,0.5,1)},
 views:[{label:"Cały układ",cam:camAll},{label:"Z boku",cam:()=>({t:V(0,0.11,0.06),yaw:Math.PI,pitch:0.04,dist:2.0})},{label:"Kulka i taśma",cam:camBob},{label:"Zaczep",cam:camTop},
  {label:"Stoper",cam:()=>({t:V(0.16,-0.07,0.01),yaw:Math.PI,pitch:1.1,dist:0.2})}],
 // panel z boku: suwaki (Przemieszczanie) i przełączniki zamiast dolnego paska
 sliders:[{label:"Kulka (odchyl i puść)",min:-1.3,max:1.3,step:0.002,get:()=>st.th,onStart:()=>{st.held=true;st.om=0},set:v=>{st.held=true;st.om=0;st.th=v},onEnd:()=>{st.held=false;st.om=0;tHalf=[];lastSign=0;cross=0;relDeg=Math.round(Math.abs(st.th)*180/Math.PI)}},
  {label:"Długość nici",min:0.15,max:1.35,step:0.001,get:()=>st.L,set:v=>{st.th=0;st.om=0;st.L=v}}],
 movables:[
  {id:"bob",label:"Kulka",hint:"odchyl i puść",grab:()=>({p:bob(),r:0.02,axis:V(Math.cos(st.th),0,Math.sin(st.th)),onStart:()=>{st.held=true;st.om=0},onMove:ds=>{st.th=Math.max(-1.3,Math.min(1.3,st.th+ds/Lc()))},onEnd:()=>{st.held=false;st.om=0;tHalf=[];lastSign=0;cross=0;relDeg=Math.round(Math.abs(st.th)*180/Math.PI)}})},
  {id:"len",label:"Długość nici",hint:"przeciągnij nić przez zacisk",grab:()=>({p:add(PIV,V(0,0,-0.03)),r:0.012,axis:Z,onStart:()=>{st.th=0;st.om=0},onMove:ds=>{st.L=Math.max(0.15,Math.min(1.35,st.L-ds*2))}})}],
 actions:[
  {icon:"release",label:"Odchyl o 10° i puść",tip:"Małe wychylenie",run:()=>{st.held=false;st.th=10*Math.PI/180;st.om=0;tHalf=[];lastSign=0}},
  {icon:"stop",label:"Zatrzymaj kulkę",tip:"Złap kulkę ręką",run:()=>{st.th=0;st.om=0;tHalf=[]}},
  {icon:"slow",label:()=>st.run?"Stoper: stop":"Stoper: start",tip:"Start / stop stopera",run:()=>{st.run=!st.run}},
  {icon:"wipe",label:"Stoper: zeruj",tip:"Wyzeruj stoper",run:()=>{st.t=0}}],
 learn(D,c,viz){const L=Lc(),T0=2*Math.PI*Math.sqrt(L/g),A=Math.max(Math.abs(st.th),Math.hypot(st.th,st.om*Math.sqrt(L/g)));const k=Math.sin(A/2),Tn=T0*(1+k*k/4+9*k**4/64);const Tm=periodMeas();
  const v=st.om*L,h=L*(1-Math.cos(st.th)),Ek=v*v/2,Ep=g*h,Et=Ek+Ep||1;
  viz.panel(c,[["L (do środka kulki)",LAB.fmt(L*100,1)+" cm"],["amplituda",LAB.fmt(A*180/Math.PI,1)+"°"],["T = 2π√(L/g)",LAB.fmt(T0,3)+" s"],["T dla tej amplitudy",LAB.fmt(Tn,3)+" s"],
   ["T z ruchu (ostatnie wahnięcia)",Tm?LAB.fmt(Tm,3)+" s":"—"],["energia: kinetyczna / potencjalna",Math.round(100*Ek/Et)+"% / "+Math.round(100*Ep/Et)+"%"]]);
  const b=bob(),m=0.07,Tn2=m*(Math.cos(st.th)+st.om*st.om*L/g);viz.arrow(c,D,b,V(0,0,-m),"#c0392b","mg");viz.arrow(c,D,b,mul(nrm(sub(PIV,b)),Tn2),"#2471a3","N");
  const tg=V(Math.cos(st.th),0,Math.sin(st.th));viz.arrow(c,D,b,mul(tg,-m*Math.sin(st.th)),"#8e44ad","mg·sinθ");viz.line(c,D,PIV,add(PIV,V(0,0,-L)),"rgba(0,0,0,.35)",true)},
 init(env){P=env.P;gauss=env.gauss||gauss;window.LOW_TEST={runSync,jobT,fitL,st,P:()=>P,step,Lc,periodMeas,reset:()=>{tHalf=[];lastSign=0;tSim=0}}},
 update(dt){const n=Math.max(1,Math.ceil(dt/0.002));for(let i=0;i<n;i++)step(dt/n);if(job&&job.next().done)job=null},
 status(){return""},
 getState:()=>({L:st.L,th:Math.round(st.th*1e4),t:Math.floor(st.t*100),run:st.run}),setState(o){if(o.L)st.L=o.L}});
})();
