/* LXV OF, II etap (2015/16) — Tarcie toczne kulki.
   Kulka stacza się po desce z gumą ustawionej na pudle, spada ze stołu na papier milimetrowy z kalką.
   Fizyka: a = g(sinα − (k/r)cosα)/(1+I/mr²) na równi, rzut ukośny po zjeździe, odbicie i toczenie po stole.
   Uczeń sam mierzy: l (start → koniec deski), h (koniec deski → stół), d (ślad), tgα (wysokość podkładki / długość). */
(()=>{const{V,add,sub,mul,dot,len,nrm,Z}=LAB;const S=LAB.sprzet;let P={},gauss=()=>0;
const g=9.81,HB=0.25,BX0=-0.46,BX1=0,BY=0.11;             // pudło sięga za plastelinę (x = −0,40 m), więc podpórka stoi na nim             // pudło: x∈[BX0,BX1], wysokość HB
const PW=0.297,PH=0.21,X0=0.015;   // kartka A4 wzdłuż lotu; jej brzeg (zero) przyklejony 1,5 cm od ściany pudła, dokładnie pod końcem deski
const LB=0.46,TH=0.012,RUB=0.002,BW=0.05,SUP=0.40; // deska: długość, grubość, guma, szerokość, wysunięcie za krawędź, rozstaw podparć
const TB={x0:-0.55,x1:0.85,y0:-0.4,y1:0.4};
const st={dz:0.03,s:0.33,obw:false,linD:false,cm:false,papX:X0,kalka:true,ball:"rest",marks:[]};let B=null,fly=null,msg="";
// geometria deski: krawędź pudła (x=0, z=HB) jest punktem podparcia, drugi koniec na plastelinie o wysokości dz w x=−SUP
function geo(){const al=Math.atan2(st.dz,SUP),u=V(-Math.cos(al),0,Math.sin(al)),n=V(Math.sin(al),0,Math.cos(al));   // u: w górę deski, n: normalna
 // deska oparta o krawędź pudła (x=0) i wysunięta tak, że górna krawędź jej końca jest zawsze nad zerem kartki (x=X0)
 const OV=(X0-(TH+RUB)*Math.sin(al))/Math.cos(al),piv=V(0,0,HB),endB=add(piv,mul(u,-OV)),topEnd=add(endB,mul(n,TH+RUB));return{al,u,n,piv,endB,topEnd}}
const r=()=>P.r;
function ballOnBoard(s){const G=geo();return add(add(G.topEnd,mul(G.u,s)),mul(G.n,r()))}   // s: odległość punktu styku od końca deski (wzdłuż)
function release(){if(B)return;const G=geo();const kk=P.k*(1+0.08*gauss()),v0=Math.max(0,0.004*gauss());
 const a=g*(Math.sin(G.al)-(kk/r())*Math.cos(G.al))/(1+P.beta);
 if(a<=0){msg="Za mały kąt — kulka nie rusza (tarcie toczne)";LAB.flash&&LAB.flash(msg);return}
 B={ph:"ramp",s:st.s,v:v0,a,kk};st.ball="ramp"}
function step(dt){if(!B)return;const G=geo();
 if(B.ph==="ramp"){B.v+=B.a*dt;B.s-=B.v*dt;if(B.s<=0){const p=ballOnBoard(0),v=mul(G.u,-B.v);B={ph:"fly",p,v,t:0};}st.ball=B.ph;return}
 if(B.ph==="fly"){B.v=add(B.v,V(0,0,-g*dt));B.p=add(B.p,mul(B.v,dt));
  if(B.p.z<=r()){const f=(r()-B.p.z)/Math.max(1e-6,-B.v.z);const hit=add(B.p,mul(B.v,-f));B.p=V(hit.x,hit.y,r());
   if(st.kalka&&hit.x>st.papX&&hit.x<st.papX+PW)st.marks.push({u:hit.x-st.papX,y:hit.y});B.v=V(B.v.x*0.75,0,-B.v.z*0.3);B.ph="bounce";B.n=0}st.ball=B.ph;return}
 if(B.ph==="bounce"){B.v=add(B.v,V(0,0,-g*dt));B.p=add(B.p,mul(B.v,dt));if(B.p.z<=r()){B.p=V(B.p.x,B.p.y,r());B.v=V(B.v.x,0,-B.v.z*0.3);if(++B.n>3||Math.abs(B.v.z)<0.05)B.ph="roll"}}
 else if(B.ph==="roll"){const vx=Math.max(0,B.v.x-0.25*dt);B.v=V(vx,0,0);B.p=add(B.p,mul(B.v,dt));if(vx<=0)B.ph="stop"}
 if(B.p.x>TB.x1-0.04){B.p=V(TB.x1-0.04,B.p.y,r());B.v=V(0,0,0);B.ph="stop"}
 st.ball=B.ph}
function ballPos(){return B?(B.ph==="ramp"?ballOnBoard(B.s):B.p):ballOnBoard(st.s)}
function draw(D){const G=geo();
 S.karton({c:V((BX0+BX1)/2,0,0),hx:(BX1-BX0)/2,hy:BY,hz:HB/2});
 // podkładka z plasteliny pod górnym końcem deski
 const sp=V(-SUP,0,HB);D.cyl(sp,add(sp,V(0,0,Math.max(0.002,st.dz+0.0015))),0.014,"#3f8f4f",{n:16,r1:0.011,amb:0.5,spec:0.15});
 // deska z gumą
 const c0=add(G.endB,mul(G.u,LB/2)),c=add(c0,mul(G.n,TH/2));D.box(c,mul(G.u,LB/2),V(0,BW/2,0),mul(G.n,TH/2),"#c9a06a",{amb:0.55,cols:["#b58c58","#b58c58","#c9a06a","#c9a06a","#c9a06a","#a8834f"]});
 const rc=add(c0,mul(G.n,TH+RUB/2));D.box(rc,mul(G.u,LB/2),V(0,BW/2-0.003,0),mul(G.n,RUB/2),"#2b2d31",{amb:0.45,spec:0.1});
 // papier milimetrowy z kalką na stole
 const px=st.papX;S.papierMm({x0:px,x1:px+PW,y0:-PH/2,y1:PH/2});
 for(const m of st.marks)if(!st.kalka){const x=px+m.u;D.stripNow(V(x-0.0007,m.y,0),V(x+0.0007,m.y,0),0.0016,"rgba(25,25,60,.85)",3)}
 if(st.kalka)S.kartka({x0:px+0.004,x1:px+PW-0.004,y0:-PH/2+0.006,y1:PH/2-0.006,kolor:"#1d2333",warstwa:3});
 else S.kartka({x0:px+0.012,x1:px+PW-0.004+0.008,y0:PH/2+0.015,y1:1.5*PH+0.003,kolor:"#1d2333",warstwa:1}); // podniesiona kalka odłożona obok kartki, z odstępem ok. 1,5 cm
 // w zestawie nie ma linijki — odległości mierzy się paskami papieru milimetrowego (jak w rozwiązaniu Komitetu); co 1 cm dopisane ołówkiem
 // pasek pionowy przyklejony do ściany pudła pod końcem deski, obok taśmy pakowej kartonu — odczyt h
 const yv=-0.052,xv=0.0006,X=V(1,0,0);const HS=HB+0.025;D.box(V(xv-0.0004,yv,HB+0.0125),V(0.0004,0,0),V(0,0.01,0),V(0,0,0.0125),"#fdfcf6",{amb:0.8,spec:0});   // część paska nad pudłem: nieprzezroczysta
 S.papierMmNa([V(xv,yv-0.01,HS),V(xv,yv+0.01,HS),V(xv,yv+0.01,0),V(xv,yv-0.01,0)],0.02,HS,2);S.tasma({c:V(xv+0.0002,yv,HB-0.016),n:X,u:Z,dl:0.022,szer:0.026});
 if(st.cm&&D.camPos.x>xv)for(let k=1;k<HS*100;k++){const z=k*0.01,w=k>9?0.0042:0.0024,y0=yv+0.0095-w;S.napis([V(xv+0.0003,y0,z+0.0045),V(xv+0.0003,y0+w,z+0.0045),V(xv+0.0003,y0+w,z+0.0005),V(xv+0.0003,y0,z+0.0005)],String(k),"#55575c")}
 // numery centymetrów wzdłuż bliższego brzegu kartki (kartka przyłożona do ściany pudła, zero przy ścianie)
 if(st.cm&&!st.kalka)for(let k=1;k<PW*100;k++){const x=X0+k*0.01,w=k>9?0.0042:0.0024,y=-PH/2+0.0015;S.napis([V(x-0.0005-w,y+0.004,0.0004),V(x-0.0005,y+0.004,0.0004),V(x-0.0005,y,0.0004),V(x-0.0005-w,y,0.0004)],String(k),"#55575c")}
 // na pudle (przykładane przełącznikiem razem z paskiem na desce): wąski pasek wzdłuż deski zerem przy krawędzi pudła (rozstaw 400 mm)
 // i krótki pionowy pasek przy plastelinie, przyklejony u dołu taśmą (wysokość spodu deski nad pudłem)
 if(st.linD){const yb=-0.033;S.papierMm({x0:-0.41,x1:0,y0:yb-0.006,y1:yb+0.006,z:HB,warstwa:2});
  if(st.cm)for(const k of[5,10,15,20,25,30,35,40]){const x=-k*0.01,w=0.0042,y=yb-0.0055;S.napis([V(x+0.0005,y+0.0035,HB+0.0004),V(x+0.0005+w,y+0.0035,HB+0.0004),V(x+0.0005+w,y,HB+0.0004),V(x+0.0005,y,HB+0.0004)],String(k),"#55575c")}
  const yp=-0.03,x0=-SUP-0.006,hp=0.10,zt=HB+hp;   // 10 cm: wystaje ponad deskę nawet przy największym nachyleniu   // środek paska dokładnie nad 40 cm, przed plastelinąD.box(V(x0+0.006,yp+0.0005,HB+hp/2),V(0.006,0,0),V(0,0.0004,0),V(0,0,hp/2),"#fdfcf6",{amb:0.8,spec:0});   // nieprzezroczysty pasek pod nadrukiem siatki
  S.papierMmNa([V(x0,yp,HB),V(x0+0.012,yp,HB),V(x0+0.012,yp,zt),V(x0,yp,zt)],0.012,hp,2);
  S.tasma({c:V(x0+0.006,yp-0.0004,HB+0.006),n:V(0,-1,0),u:Z,dl:0.01,szer:0.016});
  if(st.cm&&D.camPos.y<yp)for(let k=1;k<hp*100-0.4;k++){const z=HB+k*0.01,x=x0+0.012-0.0028;S.napis([V(x,yp-0.0003,z+0.004),V(x+0.0024,yp-0.0003,z+0.004),V(x+0.0024,yp-0.0003,z+0.0005),V(x,yp-0.0003,z+0.0005)],String(k),"#55575c")}}
 // pasek na desce przy jej brzegu, zerem przy dolnym końcu — odczyt l (przykładany przełącznikiem)
 if(st.linD){const o=add(add(G.topEnd,V(0,-BW/2+0.001,0)),mul(G.n,0.0002)),e=mul(G.u,0.42),w=V(0,0.016,0);S.papierMmNa([o,add(o,e),add(add(o,e),w),add(o,w)],0.42,0.016,2);
  if(st.cm)for(let k=1;k<=41;k++){const wd=k>9?0.0042:0.0024,p=add(add(o,mul(G.u,k*0.01-0.0005)),V(0,0.0155,0.0003));S.napis([p,add(p,mul(G.u,-wd)),add(add(p,mul(G.u,-wd)),V(0,-0.004,0)),add(p,V(0,-0.004,0))],String(k),"#55575c")}}
 // kulka stalowa
 D.sphere(ballPos(),r(),"#c7ccd2",{metal:70,spec:0.9,amb:0.35});
}
// ---------- przewodnik 3D ----------
const F=(v,d)=>LAB.fmt(v,d),FM=(v,d)=>F(v,d).replace(",","{,}");let simT=0;
const r05=v=>Math.round(v*2)/2;   // odczyt z papieru milimetrowego co 0,5 mm
// przewidywane miejsce upadku (do ustawienia kartki z kalką tam, gdzie spadnie kulka)
function landX(){const G=geo(),ac=g*(Math.sin(G.al)-(P.k/r())*Math.cos(G.al))/(1+P.beta);if(ac<=0)return null;const v=Math.sqrt(2*ac*st.s),p0=ballOnBoard(0),vv=mul(G.u,-v);
 const a=g/2,b=-vv.z,c=-(p0.z-r()),t=(-b+Math.sqrt(b*b-4*a*c))/(2*a);return p0.x+vv.x*t}
const TR={ph:"wstep",rows:[],cur:null,rr:null};
// odczyty jak u ucznia (mm): różnica wysokości końców deski na odcinku 400 mm, l, h, d — wszystkie dalsze rachunki z tych zaokrąglonych liczb
// ślady zapisane względem kartki (u od jej lewego brzegu) — przesuwają się razem z papierem
const lastX=()=>{const m=st.marks[st.marks.length-1];return m?st.papX+m.u:null};
function readings(){const G=geo(),mx=lastX();if(mx==null)return null;
 const dz=r05(st.dz*1000),tg=dz/(SUP*1000),c=1/Math.sqrt(1+tg*tg),l=Math.round(st.s*1000),h=Math.round(G.topEnd.z*1000),d=r05((mx-X0)*1000);
 const v2=g*(d/1000)**2/(2*c*c*(h/1000-(d/1000)*tg)),y=v2/(2*g*(l/1000)*c);return{dz,tg,c,l,h,d,v2,y}}
const fit=P2=>{const n=P2.length;if(n<2)return null;const mx=P2.reduce((s,p)=>s+p[0],0)/n,my=P2.reduce((s,p)=>s+p[1],0)/n;let a=0,b=0;for(const[x,y]of P2){a+=(x-mx)*(y-my);b+=(x-mx)**2}const k=a/b;return{a:k,b:my-k*mx}};
const lineFit=()=>{const f=fit(TR.rows.map(q=>[q.tg,q.y]));if(!f)return null;const p=f.a,q=-f.b/f.a;return{p,q,beta:1/p-1}};
const obwod=()=>r05(2*Math.PI*r()*1000);   // obwód kulki zmierzony paskiem papieru milimetrowego
function throwStart(){B=null;st.ball="rest";st.marks=[];st.kalka=true;release()}
const thrown=()=>B&&(B.ph==="roll"||B.ph==="stop");
const TGS=[0.035,0.05,0.065,0.08,0.1,0.12,0.14];
const camAll=()=>({t:V(-0.08,0,0.13),yaw:0.55,pitch:0.32,dist:1.05});
const camSide=()=>({t:V(-0.03,0,0.14),yaw:0,pitch:0.08,dist:0.85});
const camEnd=()=>({t:add(geo().topEnd,V(0.04,0,-0.11)),yaw:0.02,pitch:0.08,dist:0.42});
const camHD=()=>{const m=lastX(),x1=m!=null?m:geo().topEnd.x+0.12;return{t:V((geo().topEnd.x+x1)/2+0.02,0,0.11),yaw:0.55,pitch:0.32,dist:0.62}};
const camKalka=()=>({t:V(0.12,0,0),yaw:0,pitch:1.45,dist:0.34});
const camPlast=()=>({t:V(-SUP+0.02,0,HB+0.02),yaw:0.15,pitch:0.2,dist:0.22});
function showTg(D,c,viz){const G=geo(),a=V(-SUP,-0.03,HB),b=V(-SUP,-0.03,HB+st.dz);viz.dim(c,D,a,b,"Δz = "+F(r05(st.dz*1000),1)+" mm","#c8372d");viz.dim(c,D,V(-SUP,-0.06,HB),V(0,-0.06,HB),"400 mm","#1f3d63");viz.ring(c,D,G.piv,"krawędź pudła","#1f3d63",8)}
function showL(D,c,viz){const G=geo(),a=add(ballOnBoard(st.s),mul(G.n,-r())),b=G.topEnd;viz.dim(c,D,add(a,V(0,-0.03,0)),add(b,V(0,-0.03,0)),"l = "+Math.round(st.s*1000)+" mm","#c8372d")}
function showHD(D,c,viz){const G=geo(),m0=st.marks[st.marks.length-1],m=m0&&{x:st.papX+m0.u,y:m0.y},e=V(X0,0,0);viz.dim(c,D,V(G.topEnd.x,0.03,0),V(G.topEnd.x,0.03,G.topEnd.z),"h = "+Math.round(G.topEnd.z*1000)+" mm","#1f3d63");
 if(m){viz.dim(c,D,V(e.x,m.y,0.001),V(m.x,m.y,0.001),"d = "+F(r05((m.x-X0)*1000),1)+" mm","#c8372d");viz.ring(c,D,V(m.x,m.y,0),"ślad kulki","#c8372d",7)}}
const TOURDEF={exit(){},
 snap:()=>({st:{...st,marks:st.marks.slice()},TR:{ph:TR.ph,rows:TR.rows.slice(),cur:TR.cur,rr:TR.rr}}),restore(o){Object.assign(st,o.st);Object.assign(TR,o.TR);B=null;TR.seq=null},
 table:{cols:()=>["$\\operatorname{tg}\\alpha$","$d$ [mm]","$v^2$ [m²/s²]","$y$"],rows:()=>TR.rows.map(q=>[F(q.tg,4),F(q.d,1),F(q.v2,3),F(q.y,4)])},
 plot:()=>{const P2=TR.rows.map(q=>[q.tg,q.y]);return{pts:P2,fit:fit(P2),xl:"tg α",yl:"y"}},
 steps:[
 {title:"Układ pomiarowy",cam:camAll,enter(){st.linD=false;st.cm=false;TR.ph="wstep";TR.rows=[];TR.cur=null;TR.rr=null;B=null;st.ball="rest";st.s=0.33;st.dz=0.024;st.marks=[];st.kalka=true},
  pokaz(D,c,viz){const G=geo();viz.ring(c,D,add(G.piv,mul(G.u,0.2)),"deska z gumą","#1f3d63",14);viz.ring(c,D,V(-SUP,0,HB+st.dz/2),"plastelina","#1f3d63",10);viz.ring(c,D,V(-0.2,-BY,HB/2),"pudło","#1f3d63",14);viz.ring(c,D,V(0.2,0,0),"papier z kalką","#1f3d63",14)},
  text:`<p>Deska pokryta gumą leży na kartonowym pudle. Jednym końcem opiera się o krawędź pudła, drugi podpieramy plasteliną — tak ustawiamy niewielkie nachylenie.</p><p>Kulka stacza się po gumie, spada z końca deski i uderza w stół. Na stole, brzegiem dokładnie pod końcem deski, leży papier milimetrowy przykryty kalką: kulka zostawia na nim ślad.</p>`},
 {title:"Nachylenie deski",cam:camPlast,pokaz:showTg,enter(){B=null;st.ball="rest";st.cm=true;st.linD=true},
  text:()=>`<p>Na pudle przyklejamy pasek papieru milimetrowego wzdłuż deski, zerem na krawędzi pudła, i stawiamy plastelinę $400\ \mathrm{mm}$ od krawędzi. Przy plastelinie ustawiamy pionowo krótki pasek i odczytujemy, na jakiej wysokości nad pudłem jest spód deski. Na krawędzi pudła spód deski leży na samym pudle, więc ten odczyt to od razu różnica wysokości $\Delta z$:</p><span class="tres">$\\Delta z = ${FM(r05(st.dz*1000),1)}\\ \\mathrm{mm}$ na $400\\ \\mathrm{mm}$</span>$$\\operatorname{tg}\\alpha=\\frac{${FM(r05(st.dz*1000),1)}}{400}=${FM(r05(st.dz*1000)/400,4)}$$<p>Nachylenie zmieniamy, dociskając plastelinę albo ją dokładając.</p>`},
 {title:"Długość drogi l",cam:()=>({t:add(geo().topEnd,add(mul(geo().u,st.s/2),V(-0.09,0,0))),yaw:0.0,pitch:0.85,dist:0.62}),pokaz(D,c,viz){if(st.linD)showL(D,c,viz)},enter(){B=null;st.ball="rest";st.linD=false;st.cm=true},
  ruch:{label:"Przyłóż pasek papieru",start(){st.linD=true},tick:()=>true},
  reka:"Przełącznikiem „Paski papieru: przyłóż” połóż pasek papieru milimetrowego na desce zerem przy jej dolnym końcu i odczytaj, gdzie leży kulka.",
  text:()=>`<p>W zestawie nie ma linijki — odległości mierzymy paskami papieru milimetrowego. Pasek kładziemy na desce przy jej brzegu, zerem przy dolnym końcu, i odczytujemy, gdzie leży kulka — to droga $l$, którą przetoczy się po desce.</p>${st.linD?`<span class="tres">$l = ${Math.round(st.s*1000)}\\ \\mathrm{mm}$</span>`:""}<p>Kulkę kładziemy zawsze w tym samym miejscu, więc $l$ jest stałe w całej serii.</p>`},
 {title:"Puszczamy kulkę",cam:camSide,enter(){B=null;st.ball="rest";st.marks=[];st.kalka=true;st.linD=false},
  ruch:{label:"Puść kulkę",start(){throwStart()},tick:thrown},
  reka:"Suwakiem „Kulka” ustaw start na desce, potem kliknij „Puść kulkę”. Kartkę z kalką przesuń tam, gdzie spada kulka.",
  text:()=>`<p>Puszczamy kulkę bez popychania. Stacza się po gumie, spada z końca deski i uderza w kalkę.</p><p class="twhy"><b>Dlaczego kulka przyspiesza wolniej niż ciało zsuwające się bez tarcia?</b> Część energii idzie na obracanie kulki (stąd $I/mr^2$ w mianowniku), a guma przy toczeniu trochę hamuje — to tarcie toczne:</p>$$a=\\frac{g\\left(\\sin\\alpha-\\frac{k}{r}\\cos\\alpha\\right)}{1+\\frac{I}{mr^2}}$$`},
 {title:"Ślad na kalce: h i d",cam:camHD,pokaz:showHD,enter(){if(!st.marks.length){throwStart();for(let i=0;i<4000&&!thrown();i++)step(0.0005)}st.kalka=false;st.cm=true;TR.cur=readings()},
  reka:"Podnieś kalkę (przełącznik) i odczytaj na papierze, jak daleko od brzegu kartki jest ślad — brzeg kartki leży dokładnie pod końcem deski. Wysokość końca deski nad stołem odczytaj z pionowego paska papieru na ściance pudła.",
  text:()=>{const q=TR.cur;if(!q)return"<p>Brak śladu — puść kulkę jeszcze raz (krok wcześniej).</p>";return`<p>Podnosimy kalkę — na papierze jest ciemny ślad uderzenia. Brzeg kartki przyklejamy dokładnie pod końcem deski (sprawdzamy pionowo z góry), więc odległość $d$ od pionu pod końcem deski do śladu czytamy wprost z kratek i wysokość $h$ końca deski nad stołem:</p><span class="tres">$h = ${q.h}\\ \\mathrm{mm}\\qquad d = ${FM(q.d,1)}\\ \\mathrm{mm}$</span>`}},
 {title:"Prędkość z rzutu ukośnego",cam:camHD,pokaz:showHD,enter(){TR.cur=TR.cur||readings()},
  text:()=>{const q=TR.cur;if(!q)return"<p>Brak pomiaru — wróć krok wcześniej.</p>";return`<p>Po zjechaniu z deski kulka leci rzutem ukośnym: prędkość $v$ skierowana w dół pod kątem $\\alpha$. Z równań ruchu ($h = vt\\sin\\alpha+\\tfrac{gt^2}{2}$, $d = vt\\cos\\alpha$) wychodzi</p>$$v^2=\\frac{g\\,d^2}{2\\cos^2\\alpha\\,(h-d\\operatorname{tg}\\alpha)}$$<span class="tres">$v^2 = ${FM(q.v2,3)}\\ \\mathrm{m^2/s^2}$</span><p class="twhy"><b>Po co to?</b> Prędkości nie zmierzymy stoperem — kulka jest za szybka. Zasięg rzutu mierzymy za to dokładnie: kalka zostawia wyraźny ślad.</p>`}},
 {title:"Seria dla różnych nachyleń",cam:camAll,enter(){TR.ph="seria";st.kalka=true},
  ruch:{label:"Zmierz 7 nachyleń",speed:3,start(){TR.rows=[];TR.seq={i:0,ph:"set",t:simT}},tick(){const S=TR.seq;if(!S||S.i>=TGS.length){TR.seq=null;return true}
   if(S.ph==="set"){st.dz=TGS[S.i]*SUP;throwStart();S.ph="wait"}
   else if(S.ph==="wait"&&thrown()){const q=readings();if(q)TR.rows.push(q);S.i++;S.ph="set"}return false}},
  reka:"Dla kilku nachyleń: zmień wysokość plasteliny, puść kulkę z tego samego $l$, odczytaj $d$ i zapisz pomiar. Zrób co najmniej 4 nachylenia.",
  zapis:[{label:"Zapisz pomiar",run(){const q=readings();if(q)TR.rows.push(q);else LAB.flash("Najpierw puść kulkę, żeby zostawiła ślad na kalce")}}],
  text:()=>`<p>Powtarzamy pomiar dla kilku nachyleń, zawsze z tego samego $l$. Z równania na przyspieszenie i $v^2 = 2al$:</p>$$y=\\frac{v^2}{2gl\\cos\\alpha}=\\frac{1}{1+I/mr^2}\\left(\\operatorname{tg}\\alpha-\\frac{k}{r}\\right)$$<p>Punkty $(\\operatorname{tg}\\alpha,\\ y)$ leżą więc na prostej $y = p\\,(x - q)$.</p><p class="twhy"><b>Dlaczego prosta nie przechodzi przez zero?</b> Przy bardzo małym nachyleniu kulka w ogóle nie ruszy — opór toczenia jest większy niż składowa ciężaru. Przesunięcie prostej $q = k/r$ to właśnie miara tarcia tocznego.</p>`},
 {title:"Promień kulki",cam:()=>({t:ballOnBoard(st.s),yaw:0.35,pitch:0.45,dist:0.12}),enter(){B=null;st.ball="rest";TR.rr={o:obwod(),r:obwod()/(2*Math.PI)}},
  pokaz(D,c,viz){viz.ring(c,D,ballOnBoard(st.s),"kulka","#1f3d63",12)},
  text:()=>`<p>Do wyznaczenia $k$ potrzebny jest promień kulki. Owijamy ją paskiem papieru milimetrowego i odczytujemy obwód:</p><span class="tres">$2\\pi r = ${FM(TR.rr.o,1)}\\ \\mathrm{mm}\\quad\\Rightarrow\\quad r = ${FM(TR.rr.r,2)}\\ \\mathrm{mm}$</span>`},
 {title:"Wyniki",cam:camAll,enter(){TR.ph="wyn";if(TR.rows.length<2){TR.rows=[];const s0=st.dz;for(const t of TGS){st.dz=t*SUP;throwStart();for(let i=0;i<6000&&!thrown();i++)step(0.0005);const q=readings();if(q)TR.rows.push(q)}st.dz=s0;B=null;st.ball="rest"}if(!TR.rr)TR.rr={o:obwod(),r:obwod()/(2*Math.PI)}},
  text:()=>{const f=lineFit();if(!f)return"<p>Potrzebne są co najmniej dwa pomiary.</p>";const k=f.q*TR.rr.r/1000;return`<p>Z dopasowanej prostej:</p><span class="tres">$p = ${FM(f.p,3)}\\qquad q = ${FM(f.q,4)}$</span>$$\\frac{I}{mr^2}=\\frac{1}{p}-1=${FM(f.beta,2)}\\qquad k=q\\,r=${FM(k*1e5,1)}\\cdot10^{-5}\\ \\mathrm{m}$$<p>Dla jednorodnej kuli $I/(mr^2) = 2/5 = 0{,}4$ — zgodność potwierdza pomiar. Tarcie toczne stali o gumę jest bardzo małe: $k$ to setne części milimetra.</p>`}}]};
LAB.defineTask({id:"of65-2-kulka",hasTimeScale:true,tour:TOURDEF,
 meta:{kicker:"LXV OF · II etap · 2015/16",title:"Tarcie toczne kulki",desc:"Deska z gumą na pudle, stalowa kulka, papier milimetrowy, kalka, plastelina."},
 task:{"sprzet": ["stalowa kulka", "deska pokryta gumą", "kartonowe pudło", "papier milimetrowy i kalka", "plastelina", "taśma klejąca, nożyczki"], "zadania": [["A)", "Wyznacz współczynnik tarcia tocznego $k$ kulki o gumę."], ["B)", "Wyznacz stosunek $I/(mr^2)$."]], "dane": ["Opór toczenia: $F_T = \\dfrac{R\\,k}{r}$, gdzie $R$ — siła reakcji podłoża, $r$ — promień kulki, $k$ — współczynnik tarcia tocznego."]},
 hints:["Prędkość kulki na końcu deski wyznaczysz z zasięgu rzutu: $v^2 = \\dfrac{g\\,d^2}{2\\cos^2\\alpha\\,(h - d\\operatorname{tg}\\alpha)}$.", "Na równi: $a = \\dfrac{g\\left(\\sin\\alpha - \\frac{k}{r}\\cos\\alpha\\right)}{1 + I/mr^2}$, a $v^2 = 2al$. Wykreśl $\\dfrac{v^2}{2gl\\cos\\alpha}$ od $\\operatorname{tg}\\alpha$ — to prosta $y = p\\,(x - q)$.", "Z prostej: $I/(mr^2) = 1/p - 1$, $\\ k = q\\,r$. Promień kulki: zmierz średnicę linijką albo obwód paskiem papieru."],
 params:{k:{min:7e-5,max:1.3e-4},beta:{min:0.395,max:0.405},r:{min:0.0066,max:0.0069}},
 scene:{table:TB,draw,light:V(0.3,-0.55,1)},
 views:[{label:"Cały układ",cam:camAll},{label:"Z boku",cam:camSide},{label:"Start",cam:()=>({t:ballOnBoard(st.s),yaw:0.35,pitch:0.45,dist:0.2})},
  {label:"Plastelina",cam:camPlast},{label:"Koniec deski",cam:camEnd},{label:"Kalka",cam:camKalka}],
 // panel z boku: suwaki (Przemieszczanie) i przełączniki zamiast dolnego paska
 sliders:[{label:"Kulka (start na desce)",min:0.02,max:0.40,step:0.0005,get:()=>st.s,onStart:()=>{B=null;st.ball="rest"},set:v=>{B=null;st.ball="rest";st.s=v}},
  {label:"Plastelina (nachylenie)",min:0.004,max:0.07,step:0.0002,get:()=>st.dz,set:v=>{st.dz=v;if(!B)st.ball="rest"}},
],
 movables:[
  {id:"ball",label:"Kulka",hint:"ustaw miejsce startu na desce",grab:()=>({p:ballOnBoard(st.s),r:0.014,axis:geo().u,onStart:()=>{B=null;st.ball="rest"},onMove:ds=>{st.s=Math.max(0.02,Math.min(0.40,st.s+ds))}})},
  {id:"plast",label:"Plastelina",hint:"dociśnij lub dołóż — zmienia nachylenie",grab:()=>({p:V(-SUP,-0.014,HB+st.dz/2),r:0.015,axis:Z,onMove:ds=>{st.dz=Math.max(0.004,Math.min(0.07,st.dz+ds));if(!B)st.ball="rest"}})}],
 actions:[
  {icon:"release",label:"Puść kulkę",tip:"Puść kulkę z bieżącego miejsca na desce",run:()=>{B=null;release()}},
  {icon:"hand",label:"Połóż kulkę na desce",tip:"Kulka wraca na miejsce startu na desce",run:()=>{B=null;st.ball="rest"}},
  {icon:"paper",label:()=>st.kalka?"Podnieś kalkę":"Połóż kalkę",tip:"Pod kalką są ślady uderzeń",run:()=>{st.kalka=!st.kalka}},
  {icon:"slide",label:()=>st.linD?"Paski papieru: zdejmij":"Paski papieru: przyłóż",tip:"Paski papieru milimetrowego: na desce (droga l), na pudle wzdłuż deski i pionowo przy plastelinie (nachylenie)",run:()=>{st.linD=!st.linD}},
  {icon:"pencil",label:()=>st.cm?"Ukryj podpisy cm":"Pokaż podpisy cm",tip:"Centymetry dopisane ołówkiem na paskach papieru milimetrowego",run:()=>{st.cm=!st.cm}},
  {icon:"wipe",label:"Nowa kartka",tip:"Wymień papier milimetrowy (usuwa ślady)",run:()=>{st.marks=[]}}],
 learn(D,c,viz){const G=geo(),R=r();viz.panel(c,[["α",LAB.fmt(G.al*180/Math.PI,2)+"°"],["tg α",LAB.fmt(Math.tan(G.al),4)],["k/r (ukryte)",LAB.fmt(P.k/R,4)],["I/(mr²) (ukryte)",LAB.fmt(P.beta,3)],
   ["a na równi",LAB.fmt(g*(Math.sin(G.al)-(P.k/R)*Math.cos(G.al))/(1+P.beta),3)+" m/s²"],["h końca deski",LAB.fmt(G.topEnd.z*1000,1)+" mm"]]);
  const p=ballPos();
  if(!B||B.ph==="ramp"){const mg=V(0,0,-0.06),Np=mul(G.n,0.06*Math.cos(G.al)),Ft=mul(G.u,0.06*(P.k/R)*Math.cos(G.al)*25);viz.arrow(c,D,p,mg,"#c0392b","mg");viz.arrow(c,D,p,Np,"#2471a3","N");viz.arrow(c,D,add(p,mul(G.n,-R)),Ft,"#8e44ad","F_T ×25")}
  // przewidywany tor lotu
  const ac=g*(Math.sin(G.al)-(P.k/R)*Math.cos(G.al))/(1+P.beta);if(ac>0){const v=Math.sqrt(2*ac*st.s),p0=ballOnBoard(0),vv=mul(G.u,-v);let q=p0,pts=[];for(let i=0;i<80&&q.z>R;i++){const t=i*0.005;q=add(add(p0,mul(vv,t)),V(0,0,-g*t*t/2));pts.push(q)}
   for(let i=0;i<pts.length-1;i+=2)viz.line(c,D,pts[i],pts[i+1],"rgba(30,90,168,.8)")}}
 ,init(env){P=env.P;gauss=env.gauss||gauss;window.OF65_TEST={TR:()=>TR,throwStart,thrown,readings,lineFit,obwod,SUP,take:()=>{B=null},st,P:()=>P,release,step,geo,ballOnBoard,B:()=>B,r}},
 update(dt){simT+=dt;const n=Math.ceil(dt/0.0005);for(let i=0;i<n;i++)step(dt/n)},
 status(){return""},
 getState:()=>({...st,bp:B?[B.ph,ballPos().x,ballPos().z]:0}),setState(o){Object.assign(st,o);st.papX=X0;st.marks=(st.marks||[]).filter(m=>m.u!=null);delete st.bp;B=null}});
})();
