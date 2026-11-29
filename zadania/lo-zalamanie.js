/* Liceum (podstawa programowa, zakres rozszerzony, X.18 e) — Załamanie światła i kąt graniczny.
   Tarcza optyczna ze skalą kątową, półwalec z pleksi w środku, laser na obrzeżu.
   Fizyka: prawo Snella, wzory Fresnela (jasność promienia odbitego i załamanego), całkowite wewnętrzne odbicie.
   n jest ukryte (losowe dla zestawu) — uczeń wyznacza je z pomiaru kąta granicznego albo z pary kątów (α, β). */
(()=>{const{V,add,sub,mul,len,nrm,Z}=LAB;const S=LAB.sprzet;let P={};
const TB={x0:-0.5,x1:0.5,y0:-0.4,y1:0.4},RD=0.15,TD=0.004,RB=0.05,HB=0.02,ZB=TD+0.0002;
const LAS=[{n:"czerwony",rgb:"255,40,30",dn:0},{n:"zielony",rgb:"40,255,70",dn:0.006}];
const st={phi:20,flip:false,laser:0};
const O=V(0,0,ZB);const dirA=a=>V(Math.sin(a*Math.PI/180),-Math.cos(a*Math.PI/180),0);   // kierunek od środka do punktu na obwodzie (kąt od normalnej −y)
function fres(n1,n2,ci){const si=Math.sqrt(1-ci*ci),st2=n1/n2*si;if(st2>=1)return{R:1,T:0,tir:true};const ct=Math.sqrt(1-st2*st2);
 const rs=(n1*ci-n2*ct)/(n1*ci+n2*ct),rp=(n2*ci-n1*ct)/(n2*ci+n1*ct),R=(rs*rs+rp*rp)/2;return{R,T:1-R,tir:false,bt:Math.asin(st2)}}
// laser może być w dowolnym miejscu obwodu (−180°…180°). Kąt φ mierzony od normalnej −y; strona lasera: znak d.y.
// Gdy laser jest po stronie łuku, promień wchodzi przez łuk radialnie (bez załamania) i pada na płaską ścianę od strony szkła;
// gdy po drugiej — pada z powietrza na płaską ścianę, a załamany wychodzi przez łuk radialnie.
function rays(){const n=P.n+LAS[st.laser].dn,d=dirA(st.phi),din=mul(d,-1),side=st.flip?1:-1,lasSide=Math.sign(d.y)||-1,fromGlass=lasSide===side;
 const ci=Math.abs(din.y),f=fromGlass?fres(n,1,ci):fres(1,n,ci);
 const refl=V(din.x,-din.y,0),out=f.tir?null:V(Math.sign(din.x)*Math.sin(f.bt)||0,Math.sign(din.y)*Math.cos(f.bt),0);
 const alpha=Math.acos(Math.min(1,ci))*180/Math.PI,beta=out?f.bt*180/Math.PI:null;
 return{n,f,din,refl,out,side,fromGlass,alpha,beta}}
function strip(D,a,b,w,rgb,al,layer){if(al<0.01)return;D.stripNow(a,b,w,`rgba(${rgb},${Math.min(1,al).toFixed(3)})`,layer)}
function beam(D,a,b,I,rgb){strip(D,a,b,0.006,rgb,0.12*I,3);strip(D,a,b,0.0022,rgb,0.45*I,4);strip(D,a,b,0.0008,"255,245,235",0.9*I,5)}
function draw(D){const L=LAS[st.laser],R=rays();
 // tarcza: biały krążek z naniesioną skalą kątową
 D.cyl(V(0,0,0),V(0,0,TD),RD,"#f4f2ea",{n:72,amb:0.62,spec:0.15,capCol:"#f7f5ee"});
 D.texQuadNow([V(-RD,-RD,TD+0.00005),V(RD,-RD,TD+0.00005),V(RD,RD,TD+0.00005),V(-RD,RD,TD+0.00005)],[0,1,1,1,1,0,0,0],"tarcza2",1024,(g,Sz)=>{g.clearRect(0,0,Sz,Sz);const c=Sz/2,r=Sz/2*0.985;g.strokeStyle="#222";g.fillStyle="#222";g.textAlign="center";g.textBaseline="middle";
  for(let d=0;d<360;d++){const t=d*Math.PI/180,l=d%10===0?0.07:d%5===0?0.045:0.025;g.lineWidth=d%10===0?2.4:1.3;g.beginPath();g.moveTo(c+r*Math.sin(t),c+r*Math.cos(t));g.lineTo(c+r*(1-l)*Math.sin(t),c+r*(1-l)*Math.cos(t));g.stroke();
   if(d%10===0){const lab=d<=90?d:d<=180?180-d:d<=270?d-180:360-d;g.save();g.translate(c+r*0.87*Math.sin(t),c+r*0.87*Math.cos(t));g.rotate(-t);g.font=`600 ${Math.round(Sz*0.022)}px system-ui,sans-serif`;g.fillText(String(lab),0,0);g.restore()}}
  g.lineWidth=1.6;g.setLineDash([10,8]);g.beginPath();g.moveTo(c,c-r*0.8);g.lineTo(c,c+r*0.8);g.stroke();g.beginPath();g.moveTo(c-r*0.8,c);g.lineTo(c+r*0.8,c);g.stroke()});
 // promienie (smuga lasera na tarczy)
 const Ls=add(O,mul(dirA(st.phi),0.155));
 const ray=(dir,I)=>{if(I<0.003)return;if(Math.sign(dir.y)===R.side){beam(D,O,add(O,mul(dir,RB)),I,L.rgb);beam(D,add(O,mul(dir,RB)),add(O,mul(dir,0.149)),I*0.96,L.rgb)}else beam(D,O,add(O,mul(dir,0.149)),I,L.rgb)};
 beam(D,Ls,O,1,L.rgb);ray(R.refl,R.f.R);if(R.out)ray(R.out,R.f.T);
 // półwalec z pleksi (przezroczysty): płaska ściana w y = 0, łuk po stronie side
 const n=40,col="rgba(205,232,240,.32)",z0=ZB,z1=ZB+HB,pt=(k,z)=>{const t=Math.PI*k/n;return V(RB*Math.cos(t),R.side*RB*Math.sin(t),z)};
 for(let k=0;k<n;k++)D.quadNow([pt(k,z0),pt(k+1,z0),pt(k+1,z1),pt(k,z1)],col);
 const top=[],bot=[];for(let k=0;k<=n;k++){top.push(pt(k,z1));bot.push(pt(k,z0))}D.quadNow(top,"rgba(215,238,244,.22)");D.quadNow([V(-RB,0,z0),V(RB,0,z0),V(RB,0,z1),V(-RB,0,z1)],"rgba(225,242,248,.28)");
 for(let k=0;k<n;k++)D.lineNow(pt(k,z1),pt(k+1,z1),0.0004,"rgba(120,160,170,.7)");D.lineNow(V(-RB,0,z1),V(RB,0,z1),0.0004,"rgba(120,160,170,.7)");
 // laser na wysięgniku za obrzeżem tarczy
 const d=dirA(st.phi),a=add(O,mul(d,0.16)),b=add(O,mul(d,0.27));D.cyl(V(a.x,a.y,ZB+0.0005),V(b.x,b.y,ZB+0.0005),0.0065,"#2b2f36",{n:16,metal:30,spec:0.6});
 D.cyl(V(a.x,a.y,ZB+0.0005),V(a.x-d.x*0.004,a.y-d.y*0.004,ZB+0.0005),0.003,`rgb(${L.rgb})`,{n:12,amb:1});const m=add(O,mul(d,0.215));
 D.box(V(m.x,m.y,0.0028),V(0.012,0,0),V(0,0.012,0),V(0,0,0.0028),"#3a3f47",{metal:20})}

// ---------- przewodnik 3D ----------
const F=(v,d)=>LAB.fmt(v,d),FM=(v,d)=>F(v,d).replace(",","{,}");
const r05=v=>Math.round(v*2)/2;                     // odczyt ze skali tarczy co 0,5°
let simT=0,job=null;
const ease=u=>u<0?0:u>1?1:u*u*(3-2*u);
function* wait(T){const t0=simT;while(simT-t0<T)yield}
function* rotTo(phi,T=0.7){const a=st.phi,t0=simT;while(simT-t0<T){st.phi=a+(phi-a)*ease((simT-t0)/T);yield}st.phi=phi}
const fitL=P2=>{const n=P2.length;if(n<2)return null;const mx=P2.reduce((s,p)=>s+p[0],0)/n,my=P2.reduce((s,p)=>s+p[1],0)/n;let a=0,b=0;for(const[x,y]of P2){a+=(x-mx)*(y-my);b+=(x-mx)**2}const k=a/b;return{a:k,b:my-k*mx}};
const sd=x=>Math.sin(x*Math.PI/180);
const TR={ph:"wstep",rs:[],gr:null,cur:null};
const AS=[10,20,30,40,50,60,70,80];
function readSnell(){const R=rays();if(R.beta==null)return null;return{a:Math.round(R.alpha*2)/2,b:r05(R.beta)}}
// pomiar kąta granicznego: laser po stronie łuku, kąt rośnie co 0,5°, aż promień załamany zniknie
function* jobGr(out){st.flip=false;const q={a:null,live:null};out&&out(q);yield*rotTo(-30,0.8);for(let a=30;a<=60;a+=0.5){st.phi=-a;q.live=a;yield*wait(0.12);if(rays().f.tir){q.a=a;break}}q.live=null;return q}
const camAll=()=>({t:V(0,0.0,0.0),yaw:Math.PI+0.5,pitch:0.62,dist:0.6});
const camTop=()=>({t:V(0,-0.03,0),yaw:Math.PI,pitch:1.565,dist:0.62});
const camMid=()=>({t:O,yaw:Math.PI,pitch:1.565,dist:0.22});
const TOURDEF={exit(){job=null},
 snap:()=>({st:{...st},TR:{ph:TR.ph,rs:TR.rs.slice(),gr:TR.gr}}),restore(o){job=null;Object.assign(st,o.st);Object.assign(TR,o.TR);TR.cur=null},
 table:{cols:()=>["$\\alpha$ (powietrze)","$\\beta$ (pleksi)","$\\sin\\alpha$","$\\sin\\beta$"],rows:()=>TR.rs.map(q=>[F(q.a,1)+"°",F(q.b,1)+"°",F(sd(q.a),3),F(sd(q.b),3)])},
 plot:()=>{const P2=TR.rs.map(q=>[sd(q.b),sd(q.a)]);return{pts:P2,fit:fitL(P2),xl:"sin β",yl:"sin α"}},
 steps:[
 {title:"Układ pomiarowy",cam:camAll,enter(){job=null;TR.ph="wstep";TR.rs=[];TR.gr=null;st.phi=0;st.flip=true;st.laser=0},
  pokaz(D,c,viz){viz.ring(c,D,add(O,V(0,0.03,0.01)),"półwalec z pleksi","#1f3d63",14);viz.ring(c,D,add(O,mul(dirA(st.phi),0.215)),"laser","#1f3d63",12);viz.ring(c,D,V(0.12,0.08,TD),"tarcza ze skalą","#1f3d63",12)},
  text:`<p>Na tarczy ze skalą kątową leży półwalec z pleksi: płaska ściana dokładnie na średnicy tarczy, środek ściany w środku tarczy. Laser przesuwamy po obwodzie — jego promień zawsze biegnie do środka.</p><p>Kąty odczytujemy na skali, od przerywanej linii prostopadłej do płaskiej ściany (normalnej).</p>`},
 {title:"Dlaczego łuk nie załamuje?",cam:camTop,enter(){job=null;st.flip=true},
  ruch:{label:"Obróć laser na 30°",start(){job=rotTo(-30,1)},tick:()=>!job},
  text:`<p>Promień, który wychodzi ze szkła przez łuk, biegnie wzdłuż promienia półwalca — pada na łuk prostopadle i się nie załamuje. Załamanie zachodzi więc tylko raz: na płaskiej ścianie w środku tarczy.</p><p class="twhy"><b>Po co półwalec, a nie płytka?</b> Dzięki temu oba kąty — padania i załamania — odczytujemy wprost na skali tarczy, bez rysowania promieni na kartce.</p>`},
 {title:"Prawo Snella: seria",cam:camTop,enter(){job=null;TR.ph="snell";st.flip=true;TR.cur=null},
  ruch:{label:"Zmierz dla 8 kątów",start(){TR.rs=[];job=(function*(){for(const a of AS){yield*rotTo(-a,0.6);yield*wait(0.35);const q=readSnell();TR.cur=q;if(q)TR.rs.push(q)}})()},tick:()=>!job},
  reka:"Laser po stronie płaskiej ściany (powietrze → pleksi). Ustawiaj go suwakiem na kolejne kąty α i odczytuj na skali kąt β promienia w pleksi.",
  zapis:[{label:"Zapisz pomiar",run(){const R=rays();if(R.fromGlass){LAB.flash("Do tej serii laser ma świecić z powietrza na płaską ścianę");return}const q=readSnell();if(q)TR.rs.push(q)}}],
  text:()=>{const q=TR.cur,f=fitL(TR.rs.map(q=>[sd(q.b),sd(q.a)]));return`<p>Światło pada z powietrza na płaską ścianę pod kątem $\\alpha$ i w pleksi biegnie pod mniejszym kątem $\\beta$. Odczytujemy oba kąty dla kilku położeń lasera.</p>${q?`<span class="tres">$\\alpha = ${FM(q.a,1)}^\\circ\\qquad \\beta = ${FM(q.b,1)}^\\circ$</span>`:""}<p>Prawo Snella $\\sin\\alpha = n\\,\\sin\\beta$: punkty $(\\sin\\beta,\\ \\sin\\alpha)$ leżą na prostej przez zero o nachyleniu $n$.</p>${f&&TR.rs.length>1?`<span class="tres">$n = ${FM(f.a,3)}$</span>`:""}`}},
 {title:"Kąt graniczny",cam:camMid,enter(){job=null;TR.ph="gr";st.flip=false;st.phi=-30},
  ruch:{label:"Zwiększaj kąt, aż promień zniknie",start(){TR.gr=null;job=jobGr(q=>{TR.gr=q})},tick:()=>!job},
  reka:"Obróć półwalec przełącznikiem (laser po stronie łuku: pleksi → powietrze). Zwiększaj kąt padania co pół stopnia i odczytaj, przy jakim kącie znika promień wychodzący do powietrza.",
  text:()=>{const q=TR.gr;return`<p>Teraz światło idzie z pleksi do powietrza: laser świeci przez łuk na płaską ścianę od środka. Zwiększamy kąt padania — promień w powietrzu odchyla się coraz bardziej i słabnie, a odbity jaśnieje.</p>${q?`<span class="tres">${q.a!=null?`promień znika przy $\\alpha_{gr} = ${FM(q.a,1)}^\\circ\\quad\\Rightarrow\\quad n = \\dfrac{1}{\\sin\\alpha_{gr}} = ${FM(1/sd(q.a),3)}$`:`$\\alpha = ${FM(q.live||0,1)}^\\circ$`}</span>`:""}<p class="twhy"><b>Całkowite wewnętrzne odbicie.</b> Z prawa Snella $n\\sin\\alpha = \\sin\\beta$. Gdy $n\\sin\\alpha$ dochodzi do 1, promień w powietrzu biegnie wzdłuż ściany ($\\beta = 90^\\circ$). Dla większych kątów nie ma już promienia załamanego — całe światło się odbija.</p>`}},
 {title:"Wyniki",cam:camTop,enter(){job=null;TR.ph="wyn";if(TR.rs.length<2){st.flip=true;TR.rs=AS.map(a=>{st.phi=-a;return readSnell()}).filter(Boolean)}if(!TR.gr||TR.gr.a==null){const g=jobGr();let r;do{simT+=0.13;r=g.next()}while(!r.done);TR.gr=r.value}},
  text:()=>{const f=fitL(TR.rs.map(q=>[sd(q.b),sd(q.a)]));if(!f||!TR.gr)return"<p>Potrzebne są oba pomiary.</p>";return`<p>Dwie metody, ten sam materiał:</p><span class="tres">z prostej Snella: $n = ${FM(f.a,3)}\\qquad$ z kąta granicznego: $n = ${FM(1/sd(TR.gr.a),3)}$</span><p>Kąt graniczny daje wynik z jednego odczytu, ale bardzo czuły: pół stopnia przy $\\alpha_{gr} \\approx 42^\\circ$ zmienia $n$ o ok. $0{,}01$. Prosta z wielu punktów uśrednia błędy odczytu.</p>`}}]};
LAB.defineTask({id:"lo-zalamanie",hasTimeScale:false,tour:TOURDEF,
 meta:{kicker:"Liceum · matura rozszerzona · X.18",title:"Załamanie światła i kąt graniczny",desc:"Laser, półwalec z pleksi i tarcza ze skalą kątową. Zbadaj prawo Snella i wyznacz współczynnik załamania z kąta granicznego."},
 task:{"sprzet": ["tarcza optyczna ze skalą kątową", "półwalec z pleksi (płaską ścianą na średnicy tarczy)", "laser"], "zadania": [["A)", "Zmierz kąty padania i załamania dla kilku położeń lasera i sprawdź prawo Snella."], ["B)", "Wyznacz kąt graniczny i z niego współczynnik załamania pleksi."]]},
 hints:["Promień biegnący wzdłuż promienia łuku przechodzi przez łuk bez załamania — załamuje się tylko na płaskiej ścianie w środku tarczy.", "Prawo Snella: $n_1\\sin\\alpha = n_2\\sin\\beta$. Wykres $\\sin\\beta$ od $\\sin\\alpha$ to prosta.", "Na granicy szkło–powietrze: $\\sin\\alpha_{gr} = 1/n$, więc $n = 1/\\sin\\alpha_{gr}$."],
 params:{n:{min:1.475,max:1.515}},
 scene:{table:TB,draw,light:V(0.3,-0.5,1)},
 views:[{label:"Cały układ",cam:camAll},{label:"Z góry",cam:camTop},{label:"Środek tarczy",cam:camMid}],
 // panel z boku: suwaki (Przemieszczanie) i przełączniki zamiast dolnego paska
 sliders:[{label:"Laser (po obwodzie tarczy)",min:-180,max:180,step:0.05,get:()=>st.phi,set:v=>{st.phi=v}}],
 movables:[{id:"laser",label:"Laser",hint:"przesuwaj po obwodzie tarczy",grab:()=>{const d=dirA(st.phi);return{p:add(O,mul(d,0.215)),r:0.02,axis:V(-d.y,d.x,0),onMove:ds=>{let v=st.phi+ds/0.215*180/Math.PI;if(v>180)v-=360;if(v<-180)v+=360;st.phi=v}}}}],
 actions:[{icon:"slide",label:()=>st.flip?"Półwalec: powietrze → szkło":"Półwalec: szkło → powietrze",tip:"Obróć półwalec o 180°",run:()=>{st.flip=!st.flip}},
  {icon:"pencil",label:()=>"Laser: "+LAS[st.laser].n,tip:"Zmień laser",run:()=>{st.laser=(st.laser+1)%2}},
  {icon:"hand",label:"Laser na 0°",tip:"Ustaw laser na normalnej",run:()=>{st.phi=0}}],
 learn(D,c,viz){const R=rays(),n=R.n,ag=Math.asin(1/n)*180/Math.PI;const be=R.beta,al=R.alpha;
  viz.panel(c,[["kąt padania α",LAB.fmt(al,1)+"°"],["kąt załamania β",be==null?"— (całkowite odbicie)":LAB.fmt(be,1)+"°"],["kierunek",R.fromGlass?"szkło → powietrze":"powietrze → szkło"],["n = sin(kąt w powietrzu) / sin(kąt w szkle)",be&&al>0.5?LAB.fmt(R.fromGlass?Math.sin(be*Math.PI/180)/Math.sin(al*Math.PI/180):Math.sin(al*Math.PI/180)/Math.sin(be*Math.PI/180),4):"—"],
   ["n pleksi (ukryte)",LAB.fmt(n,4)],["kąt graniczny (ukryte)",LAB.fmt(ag,2)+"°"],["odbite / załamane",Math.round(100*R.f.R)+"% / "+Math.round(100*R.f.T)+"%"]]);
  // normalna i kąty: padania (strona lasera), odbicia i załamania — łuki nad pleksi, żeby było je widać
  const Oz=V(0,0,ZB+HB+0.001);viz.line(c,D,add(Oz,V(0,-0.13,0)),add(Oz,V(0,0.13,0)),"rgba(0,0,0,.45)",true);
  const d=dirA(st.phi),ang=(dir,deg,r,lab,col)=>{if(deg<0.3)return;viz.arc(c,D,Oz,V(0,Math.sign(dir.y)||-1,0),V(Math.sign(dir.x)||1,0,0),deg*Math.PI/180,r,lab,col)};
  ang(d,al,0.06,"α = "+LAB.fmt(al,1)+"°","#c8372d");ang(R.refl,al,0.04,"α′","#8e44ad");
  if(R.out)ang(R.out,be,0.07,"β = "+LAB.fmt(be,1)+"°","#1f6fb2")}
 ,init(env){P=env.P;window.LOZ_TEST={st,P:()=>P,rays}},update(dt){simT+=dt;if(job&&job.next().done)job=null},status(){return""},
 getState:()=>({...st}),setState(o){Object.assign(st,o)}});
})();
