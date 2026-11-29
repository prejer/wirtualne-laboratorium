/* LXXV OF, zawody II stopnia, część doświadczalna (15.02.2026) — tarcie wstążki o rurkę.
   Układ wzorcowy wg rozwiązania Komitetu: wahadło (wstążka + nakrętka) przywiązane do poprzeczki statywu,
   odchylone o y przez rurkę zamocowaną ściskami przy krawędzi stołu. Wahadło kołysze się wzdłuż rurki (x).
   Sterowanie w scenie: przeciągnij nakrętkę (wychylenie x) i węzeł na poprzeczce (y). */
(()=>{
const{V,add,sub,mul,dot,cross,len,nrm,Z,fmt,num}=LAB;
const G=9.81,MNUT=0.090,RT=0.010,LT=0.50,WRIB=0.006,BARL=0.68,POLEY=-0.30,FLOOR=-0.75,TAPE0=-0.69,TUBEY=0.001,TUBEZ=0.0099;let tubeX=0.04,tapeOnBar=false;
let MUS,MUK,scratches,dirtPh,gauss;
let dirty=true,turns=0;
const VIEW0=()=>({t:V(0.03,-0.05,0.2),yaw:Math.PI-0.6,pitch:0.22,dist:1.45});
const st={H:0.60,ya:-0.034,Lr:0.66};
let rib={on:false,s:0,v:0,stuck:true,held:false,muNow:0.2};
let knotHeld=false,liftZ=0,job=null,relA=0;   // relA: wychylenie, z którego ostatnio puszczono nakrętkę [m]   // job: czynność rozłożona w czasie (generator), wykonywana w update

function muFactor(s){let f=1;for(const c of scratches){const d=(s-c.s)/c.w;f*=1+(c.f-1)*Math.exp(-d*d)}
 if(dirty)f*=1+0.25*Math.sin(s*37+dirtPh[0])+0.12*Math.sin(s*91+dirtPh[1]);return f}
const frame=()=>({C:V(tubeX,TUBEY,TUBEZ),u:V(1,0,0),n0:V(0,-1,0),v:V(0,0,1)});
const SIG=-1; // wstążka po zewnętrznej stronie rurki (+y)
const anchor=()=>V(0,st.ya,st.H);
function geom(s){const F=frame(),A=anchor();const Cs=add(F.C,mul(F.u,s));const n=mul(F.n0,SIG);const D=add(Cs,mul(n,RT));
 const a=sub(A,Cs);const an=dot(a,n),av=dot(a,F.v),d=Math.hypot(an,av);if(d<=RT*1.0001)return null;
 const base=Math.atan2(av,an),off=Math.acos(RT/d);let best=null;
 for(const th of[base+off,base-off]){const tp=[RT*Math.cos(th),RT*Math.sin(th)];const dir=[tp[0]-an,tp[1]-av];const L=Math.hypot(dir[0],dir[1]);const tg=[Math.sin(th),-Math.cos(th)];
  if((dir[0]*tg[0]+dir[1]*tg[1])/L>0.999){let w=th;while(w<0)w+=2*Math.PI;while(w>=2*Math.PI)w-=2*Math.PI;best={th,w}}}
 if(!best)return null;const alpha=best.w;if(alpha>1.5*Math.PI||alpha<1e-5)return null;
 const Q=add(Cs,add(mul(n,RT*Math.cos(best.th)),mul(F.v,RT*Math.sin(best.th))));const AQ=len(sub(A,Q));const hang=st.Lr-AQ-RT*alpha;
 return{F,Cs,n,D,Q,alpha,AQ,hang,nut:add(D,mul(Z,-hang)),e1:nrm(sub(A,Q)),th:best.th}}
const seq=()=>-tubeX; // położenie równowagi: pod zaczepem (x = 0)
function nutPos(){if(rib.on){const g=geom(rib.s);if(g)return g.nut}const A=anchor();return V(A.x,A.y,A.z-st.Lr)}
function lean(){const s=seq();if(geom(s)){rib={on:true,s,v:0,stuck:true,held:false,muNow:MUS*muFactor(s)};return true}return false}
// długość wstążki jest stała: dobrana raz tak, że przy y ≈ 0 nakrętka wisi 5 cm pod rurką
function autoLen(){st.Lr=st.H-TUBEZ+0.05}
// przesunięcie węzła: wstążka się nie wydłuża — przy dużym y nakrętka podjeżdża w górę; dalej, niż do 1,2 cm pod rurkę, węzła nie przesuniemy
function setYa(v){v=Math.max(-0.25,Math.min(0.035,v));const old=st.ya;st.ya=v;const g=geom(seq());if(g&&g.hang<0.012)st.ya=old}
function U(s){const g=geom(s);return g?MNUT*G*g.nut.z:null}
function step(dt){if(!rib.on){lean();return}
 if(Math.abs(rib.s)>LT/2-0.003){rib.on=false;return}
 const g=geom(rib.s);if(!g){rib.on=false;return}
 if(rib.held||knotHeld){rib.v=0;return}
 const h=1e-5,u1=U(rib.s+h),u0=U(rib.s-h);if(u1===null||u0===null){rib.on=false;return}
 const Q=-(u1-u0)/(2*h),T=MNUT*G;const Rv=add(mul(g.e1,T),mul(Z,-T));const N=len(sub(Rv,mul(g.F.u,dot(Rv,g.F.u))));
 const g1=geom(rib.s+h),g0=geom(rib.s-h);const dn=mul(sub(g1.nut,g0.nut),1/(2*h));const meff=MNUT*Math.max(0.3,dot(dn,dn));const mf=muFactor(rib.s);
 if(rib.stuck){if(Math.abs(Q)>rib.muNow*N){rib.stuck=false;rib.v=0}else return}
 const fk=MUK*mf*N,sv=rib.v!==0?Math.sign(rib.v):Math.sign(Q);const acc=(Q-sv*fk)/meff-0.008*rib.v;const vn=rib.v+acc*dt;
 if(rib.v!==0&&Math.sign(vn)!==Math.sign(rib.v)){rib.v=0;rib.stuck=true;rib.muNow=MUS*mf*(1+0.025*gauss());turns++;return}
 rib.s+=0.5*(rib.v+vn)*dt;rib.v=vn}
function release(){if(!rib.on)return;relA=Math.abs(rib.s-seq());turns=0;rib.held=false;rib.stuck=true;rib.v=0;rib.muNow=MUS*muFactor(rib.s)*(1+0.025*gauss())}
const tapeOf=x=>(x-TAPE0)*100;

// ---------- rysowanie ----------
const TX0=-0.7,TX1=0.8,TY0=-0.8,TTH=0.028;
const X=V(1,0,0),Y=V(0,1,0);
const S=LAB.sprzet;
function draw(D){const F=frame(),A=anchor(),cp=D.camPos;
 // stół z podłogą rysuje silnik (scene.table); tu tylko sprzęt z biblioteki + to, co specyficzne dla zadania
 if(!tapeOnBar)S.miarka({o:V(TAPE0,-0.019,0),d:X,w:Y,L:1.47,W:0.016,m0:0.008,m1:0.004});   // mieści się na blacie, zero 1 cm od krawędzi
 else S.miarka({o:V(0.008,BAR0,st.H+0.0122),d:mul(Y,-1),w:mul(X,-1),L:BARL-0.014,W:0.016,m0:0.008,m1:0.004,flip:true});   // zero na końcu poprzeczki od strony węzła
 S.statyw({baza:V(0,POLEY,0),H:st.H,belka:BARL});
 for(const s of[-0.19,0.19])S.scisk({x:0.04+s,zGora:TUBEZ+RT,th:TTH,sy:TUBEY});   // docisk nad osią rurki
 // rurka aluminiowa z rysami i zabrudzeniem (specyficzne dla zadania)
 const e1=add(F.C,mul(F.u,-LT/2)),e2=add(F.C,mul(F.u,LT/2));
 D.cyl(e1,e2,RT,dirty?"#b3ab9c":"#ccd3da",{n:20,seg:0.025,metal:dirty?12:45,spec:dirty?0.25:0.7,capCol:"#6f757c"});
 const vis=s0=>{const p=add(F.C,mul(F.u,s0));let d=sub(cp,p);d=nrm(sub(d,mul(F.u,dot(d,F.u))));return{p,d}};
 for(const sc of scratches)for(let j=-3;j<=3;j++){const{p,d}=vis(sc.s+j*sc.w/3);const q=add(p,mul(d,RT*1.02)),w=nrm(cross(F.u,d));D.line(add(q,add(mul(w,0.004),mul(F.u,-0.002))),add(q,add(mul(w,-0.004),mul(F.u,0.002))),0.0005,"rgba(40,40,40,.55)")}
 if(dirty)for(let j=0;j<16;j++){const s0=-0.23+j*0.031+0.006*Math.sin(j*2.3+dirtPh[0]);const{p,d}=vis(s0);const w=nrm(cross(F.u,d)),q=add(p,add(mul(d,RT*1.02),mul(w,0.003*Math.sin(j*1.9))));D.line(add(q,mul(F.u,-0.004)),add(q,mul(F.u,0.004)),0.004,"rgba(110,85,50,.30)")}
 // wstążka (szerokość wzdłuż osi rurki) i węzeł na poprzeczce
 const col="#ef7417",np=add(nutPos(),V(0,0,liftZ));
 const loop=[];for(let i=0;i<=16;i++){const th=i/16*2*Math.PI;loop.push(add(A,V(0.0132*Math.sin(th),0,0.0132*Math.cos(th))))}
 D.band(loop.map(p=>add(p,V(0,0,0))),Y,WRIB,col,{amb:0.5});
 D.box(add(A,V(0,0,-0.016)),mul(X,0.005),mul(Y,0.0045),mul(Z,0.005),knotHeld?"#ffd23f":"#d8630f");
 // wstążka jednym pasem: węzeł → styczna do rurki → łuk owinięcia → pionowo do pętli przez otwór nakrętki
 const A0=add(A,V(0,0,-0.016)),ZT=0.0187,top=add(np,V(0,0,ZT));let path=[A0];
 if(rib.on){const g=geom(rib.s);if(g){const R=RT+0.0006;for(let i=0;i<=10;i++){const th=g.th*(1-i/10);path.push(add(g.Cs,add(mul(g.n,R*Math.cos(th)),mul(F.v,R*Math.sin(th)))))}}}
 path.push(top);D.band(path,X,WRIB,col,{amb:0.5});
 // pętla przez otwór: obejmuje górną część pierścienia nakrętki (oś nakrętki wzdłuż y)
 const lp=[[0,ZT],[0.0108,ZT],[0.0112,ZT-0.0012],[0.0112,0.0122],[0.0104,0.0113],[-0.0104,0.0113],[-0.0112,0.0122],[-0.0112,ZT-0.0012],[-0.0108,ZT],[0,ZT]].map(([y,z])=>add(np,V(0,y,z)));
 D.band(lp,X,WRIB,col,{amb:0.5});
 S.nakretka(np,Y,{trzymana:rib.held});
 S.chusteczki({c:V(0.5,-0.55,0)});
}
// podpisy uchwytów w widoku głównym


// ---------- odczyty jak u ucznia: miarka krawiecka co 1 mm ----------
const F=(v,d)=>LAB.fmt(v,d),FM=(v,d)=>F(v,d).replace(",","{,}");let simT=0;
const r1=v=>Math.round(v*10)/10;                                  // cm z dokładnością do 1 mm
const BAR0=POLEY+BARL/2-0.009;                                           // zero miarki na poprzeczce: koniec poprzeczki od strony węzła (y świata)
const barRead=()=>r1((BAR0-st.ya)*100);                            // położenie węzła na miarce [cm]
const tabRead=()=>r1(tapeOf(nutPos().x));                          // położenie nakrętki nad miarką na stole [cm]
// węzeł, przy którym wstążka dopiero dotyka rurki (y = 0) — z geometrii rurki
const YT=TUBEY+RT+0.0004,k0Read=()=>r1((BAR0-YT)*100);
const yRead=()=>r1(barRead()-k0Read());
const yOfYa=ya=>YT-ya;
function settle(T){const n=Math.ceil(T/0.0008);for(let i=0;i<n;i++)step(0.0008)}
// próba „czy stoi”: odchyl o x (wzdłuż rurki) i puść; stoi, jeśli po 0,4 s nie przesunęła się o więcej niż 0,5 mm
function holds(x){rib.s=seq()+x;rib.v=0;rib.held=false;release();const s0=rib.s;settle(0.4);return Math.abs(rib.s-s0)<0.0005}
// największe x (co 1 mm), przy którym nakrętka stoi — w jedną stronę
function xMax(sg){let last=0;for(let k=1;k<=120;k++){const x=sg*k*0.001;if(!holds(x))break;last=k*0.1}rib.s=seq()+sg*last/100;release();return last}
// wahnięcia: puść z A1, licz półokresy do zatrzymania
function swings(A1){rib.s=seq()+A1;rib.v=0;rib.held=false;release();turns=0;let still=0;for(let i=0;i<60000&&still<1500;i++){step(0.0008);still=rib.stuck?still+1:0}return turns}
const fitL=P2=>{const n=P2.length;if(n<2)return null;const mx=P2.reduce((s,p)=>s+p[0],0)/n,my=P2.reduce((s,p)=>s+p[1],0)/n;let a=0,b=0;for(const[x,y]of P2){a+=(x-mx)*(y-my);b+=(x-mx)**2}const k=a/b;return{a:k,b:my-k*mx}};

// ---------- czynności rozłożone w czasie (generatory; jeden krok na klatkę, czas symulacji simT) ----------
const ease=u=>u<0?0:u>1?1:u*u*(3-2*u);
function* wait(T){const t0=simT;while(simT-t0<T)yield}
function* moveNut(x,T=0.35){if(!rib.on)lean();rib.held=true;rib.v=0;const s0=rib.s,s1=seq()+x,t0=simT;while(simT-t0<T){rib.s=s0+(s1-s0)*ease((simT-t0)/T);yield}rib.s=s1}
function* letGo(){rib.held=false;release();yield}
// unieś i opuść: nakrętka idzie w górę i nad położenie równowagi, potem opada i staje
function* liftDrop(){if(!rib.on)lean();rib.held=true;rib.v=0;const s0=rib.s,s1=seq()+0.0004*gauss(),t0=simT,T=0.5;
 while(simT-t0<T){const u=(simT-t0)/T;liftZ=0.018*Math.sin(Math.PI*u);rib.s=s0+(s1-s0)*ease(u*1.4);yield}liftZ=0;rib.s=s1;rib.held=false;rib.stuck=true;rib.v=0;rib.muNow=MUS*muFactor(rib.s);yield}
function* moveKnot(ycm,T=0.6){knotHeld=true;const a=st.ya,b=YT-ycm/100,t0=simT;while(simT-t0<T){setYa(a+(b-a)*ease((simT-t0)/T));yield}setYa(b);knotHeld=false;if(!rib.on)lean();yield*liftDrop()}
// szukanie największego x w jedną stronę: najpierw co 5 mm, potem od ostatniego „stoi” co 1 mm — jak uczeń
function* searchSide(sg,live){let ok=0;const tryX=function*(x){yield*moveNut(sg*x/100,0.25);yield*letGo();const s0=rib.s;yield*wait(0.45);const st0=Math.abs(rib.s-s0)<0.0005&&rib.stuck;if(live)live(x,st0);return st0};
 for(let x=0.5;x<=12;x+=0.5){x=r1(x);if(yield*tryX(x))ok=x;else break}
 for(let x=r1(ok+0.1);x<=12;x=r1(x+0.1)){if(yield*tryX(x))ok=x;else break}
 yield*moveNut(sg*ok/100,0.25);yield*letGo();return ok}
function* jobStat(ycm,out){if(ycm!=null)yield*moveKnot(ycm);else yield*liftDrop();const q={y:yRead(),xp:null,xm:null,x:null,live:null};out(q);
 const live=(x,ok)=>{q.live={x,ok}};q.xp=yield*searchSide(1,live);q.xm=yield*searchSide(-1,live);q.x=(q.xp+q.xm)/2;q.live=null;yield*liftDrop();return q}
function* jobKin(ycm,out){if(ycm!=null)yield*moveKnot(ycm);else yield*liftDrop();const q={y:yRead(),n:0,dA:null};out(q);
 yield*moveNut(TR.A1/100,0.5);yield*letGo();let still=0;while(still<0.6){const t=simT;yield;still=rib.stuck?still+(simT-t):0;q.n=turns}q.dA=TR.A1/Math.max(1,q.n);return q}
const TR={ph:"wstep",rs:[],rk:[],A1:5};
const YS=[3,6,9,12,15,18],YK=[1,1.5,2,2.5,3,4];                      // y [cm] w seriach
function setY(ycm){setYa(YT-ycm/100);lean();rib.held=false;release()}
// rurka ustawiona tak, by pod wstążką nie było rys (najmniejsze odchyłki tarcia na odcinku ±6 cm)
function bestTube(){let best=tubeX,bv=1e9;for(const nx of[0.04,0.085,-0.005]){let v=0;for(let x=-0.06;x<=0.06;x+=0.004){const f=1;let m=1;for(const c of scratches){const d=(-nx+x-c.s)/c.w;m*=1+(c.f-1)*Math.exp(-d*d)}v+=Math.abs(m-f)}if(v<bv){bv=v;best=nx}}
 if(rib.on)rib.s+=tubeX-best;tubeX=best;release()}
function pomiarS(ycm){setY(ycm);const kz=barRead(),k0=k0Read(),y=r1(kz-k0);const x0=r1(tabRead());const xp=xMax(1),xm=xMax(-1);rib.s=seq()+xp/100;release();return{y,kz,xp,xm,x:(xp+xm)/2,x0}}
function pomiarK(ycm){setY(ycm);const kz=barRead(),y=r1(kz-k0Read());const n=swings(TR.A1/100);return{y,kz,n,dA:TR.A1/Math.max(1,n)}}
const camAll=VIEW0;
const camFront=()=>({t:V(0.0,-0.005,0.0),yaw:Math.PI,pitch:1.0,dist:0.36});   // z góry, od strony nakrętki: nakrętka na tle miarki
const camSide=()=>({t:V(0,-0.02,0.3),yaw:-Math.PI/2,pitch:0.06,dist:0.95});
const camKnot=()=>({t:anchor(),yaw:Math.PI-0.35,pitch:0.35,dist:0.3});
const camSeries=()=>({t:V(0.0,-0.1,0.3),yaw:Math.PI-0.5,pitch:0.22,dist:1.35});   // węzeł na poprzeczce i nakrętka w jednym kadrze
const camTube=()=>({t:V(tubeX,0,0.01),yaw:Math.PI-0.25,pitch:0.45,dist:0.5});
function showX(D,c,viz){const np=nutPos(),z=np.z-0.03;viz.dim(c,D,V(0,np.y+0.02,z),V(np.x,np.y+0.02,z),"x","#c8372d");viz.line(c,D,V(0,np.y,0.0),V(0,np.y,z-0.01),"rgba(0,0,0,.45)",true)}
function showY(D,c,viz){const A=anchor(),q=V(A.x,YT,A.z);viz.dim(c,D,add(A,V(0,0,0.03)),add(q,V(0,0,0.03)),"y = "+F(yRead(),1)+" cm","#c8372d");viz.line(c,D,q,V(q.x,q.y,TUBEZ+RT),"rgba(0,0,0,.45)",true)}
const TOURDEF={exit(){},
 snap:()=>({ya:st.ya,s:rib.s,dirty,tubeX,tapeOnBar,TR:{ph:TR.ph,rs:TR.rs.slice(),rk:TR.rk.slice(),A1:TR.A1}}),
 restore(o){st.ya=o.ya;dirty=o.dirty;tubeX=o.tubeX;tapeOnBar=o.tapeOnBar;Object.assign(TR,o.TR);TR.seq=null;lean();rib.s=o.s;release()},
 table:{cols:()=>TR.ph==="kin"||TR.ph==="wyn"&&TR.rk.length?["$y$ [cm]","$n$","$\\Delta A=A_1/n$ [cm]"]:["$y$ [cm]","$x_{gr}$ w prawo [cm]","w lewo [cm]","$x_{gr}$ [cm]"],
  rows:()=>TR.ph==="kin"||TR.ph==="wyn"&&TR.rk.length?TR.rk.map(q=>[F(q.y,1),String(q.n),F(q.dA,2)]):TR.rs.map(q=>[F(q.y,1),F(q.xp,1),F(q.xm,1),F(q.x,2)])},
 plot:()=>{if(TR.ph==="kin"||TR.ph==="wyn"&&TR.rk.length){const P2=TR.rk.map(q=>[q.y,q.dA]);return{pts:P2,fit:fitL(P2),xl:"y [cm]",yl:"ΔA [cm]"}}const P2=TR.rs.map(q=>[q.y,q.x]);return{pts:P2,fit:fitL(P2),xl:"y [cm]",yl:"x_gr [cm]"}},
 steps:[
 {title:"Układ pomiarowy",cam:camAll,enter(){TR.ph="wstep";TR.rs=[];TR.rk=[];tapeOnBar=false;setY(4.8)},
  pokaz(D,c,viz){viz.ring(c,D,add(anchor(),V(0,0,0.02)),"węzeł na poprzeczce","#1f3d63",10);viz.ring(c,D,V(tubeX+0.15,TUBEY,TUBEZ),"rurka w ściskach","#1f3d63",12);viz.ring(c,D,nutPos(),"nakrętka","#1f3d63",12);viz.ring(c,D,V(0.3,-0.019,0),"miarka","#1f3d63",10)},
  text:`<p>Wstążka z nakrętką na końcu to wahadło przywiązane do poprzeczki statywu. Rurkę mocujemy ściskami przy krawędzi stołu tak, żeby wstążka opierała się o nią tuż nad nakrętką — rurka odchyla wahadło w bok o $y$.</p><p>Wychylamy nakrętkę wzdłuż rurki o $x$: wstążka trze wtedy o rurkę. Z tego, przy jakim $x$ nakrętka jeszcze stoi i jak szybko gasną wahnięcia, wyznaczymy oba współczynniki tarcia.</p>`},
 {title:"Czysta rurka bez rys",cam:camTube,enter(){dirty=true},
  ruch:{label:"Przetrzyj i przesuń rurkę",start(){dirty=false;bestTube()},tick:()=>true},
  reka:"Kliknij „Przetrzyj rurkę”. Jeśli wstążka trafia na rysy, użyj „Przesuń rurkę w ściskach”.",
  text:()=>`<p>Przecieramy rurkę chusteczką i ustawiamy ją w ściskach tak, żeby wstążka ocierała się o fragment bez rys.</p><p class="twhy"><b>Dlaczego?</b> Brud i rysy zmieniają tarcie z miejsca na miejsce — wynik zależałby od tego, gdzie akurat trze wstążka, a nie od samej pary materiałów.</p>`},
 {title:"Odchylenie $y$",cam:camKnot,pokaz:showY,enter(){tapeOnBar=true;dirty=false},
  reka:"Przełącznikiem „Miarka na poprzeczkę” przyklej miarkę do poprzeczki. Przesuń węzeł tak, żeby wstążka ledwo dotykała rurki — to zero. Potem odsuń węzeł i odczytaj różnicę.",
  text:()=>`<p>Miarkę przyklejamy wzdłuż poprzeczki. Najpierw przesuwamy węzeł tak, żeby swobodnie wisząca wstążka ledwo dotykała rurki — odczyt $k_0$. Potem odsuwamy węzeł do odczytu $k$: o tyle rurka odchyla wahadło.</p><span class="tres">$k_0 = ${FM(k0Read(),1)}\\ \\mathrm{cm}\\qquad k = ${FM(barRead(),1)}\\ \\mathrm{cm}\\qquad y = k-k_0 = ${FM(yRead(),1)}\\ \\mathrm{cm}$</span>`},
 {title:"Położenie równowagi",cam:camFront,pokaz:showX,enter(){tapeOnBar=false;job=null;rib.s=seq();rib.v=0;release()},
  ruch:{label:"Unieś i opuść nakrętkę",start(){job=liftDrop()},tick:()=>!job},
  reka:"Kliknij „Unieś i opuść nakrętkę” (miarka na stole) i odczytaj, nad którą kreską miarki wisi nakrętka.",
  text:()=>`<p>Miarka leży na stole wzdłuż rurki, tuż przy nakrętce. Unosimy nakrętkę i ostrożnie opuszczamy — staje w najniższym położeniu. Odczytujemy, nad którą kreską wisi:</p><span class="tres">$x_0 = ${FM(tabRead(),1)}\\ \\mathrm{cm}$</span><p>Wychylenie $x$ to różnica odczytu i $x_0$.</p><p class="twhy"><b>Po co unosić?</b> Tarcie statyczne może zatrzymać nakrętkę w dowolnym miejscu w pasie $\\pm x_{gr}$ wokół najniższego położenia — puszczona po wahnięciu stoi zwykle obok niego. Gdy nakrętkę unosimy, wstążka luzuje i przestaje naciskać na rurkę, więc tarcia nie ma. Opuszczona powoli zjeżdża w sam dołek: to jest prawdziwe zero dla $x$.</p>`},
 {title:"Tarcie statyczne",cam:camFront,pokaz:showX,enter(){TR.ph="stat";TR.cur=null;job=null},
  ruch:{label:"Szukaj największego x",speed:2,start(){job=jobStat(null,q=>{TR.cur=q})},tick:()=>!job},
  reka:"Suwakiem „Nakrętka” odchyl nakrętkę o kilka milimetrów i puść. Jeśli stoi — odchyl dalej. Zanotuj ostatnie x, przy którym stoi, w prawo i w lewo.",
  text:()=>{const q=TR.cur,L=q&&q.live;return`<p>Odchylamy nakrętkę coraz dalej i za każdym razem puszczamy bez popychania. Dopóki tarcie statyczne utrzymuje wstążkę, nakrętka stoi. Najpierw idziemy co $5\\ \\mathrm{mm}$, a gdy ruszy — wracamy i dochodzimy co milimetr. Tak samo w drugą stronę, potem średnia.</p>${L?`<span class="tres">próba: $x = ${FM(L.x,1)}\\ \\mathrm{cm}$ — ${L.ok?"stoi":"rusza"}</span>`:""}${q&&q.xp!=null?`<span class="tres">$x_{\\to} = ${FM(q.xp,1)}\\ \\mathrm{cm}$${q.xm!=null?`$\\quad x_{\\leftarrow} = ${FM(q.xm,1)}\\ \\mathrm{cm}\\quad x_{gr} = ${FM(q.x,2)}\\ \\mathrm{cm}$`:""}</span>`:""}<p class="twhy"><b>Dlaczego $x_{gr} = f_s\\,y$?</b> Wzdłuż rurki ciągnie wstążkę składowa naciągu $N\\,x/L$. Nacisk na rurkę to suma wektorowa naciągów po obu stronach, w przybliżeniu $N\\,y/L$. Nakrętka stoi, póki $N\\,x/L \\le f_s\\,N\\,y/L$, czyli $x \\le f_s\\,y$ — ani masa, ani długość wahadła nie są potrzebne.</p>`}},
 {title:"Seria: $x_{gr}$ od $y$",cam:camSeries,enter(){TR.ph="stat";job=null},
  ruch:{label:"Zmierz 6 wartości y",speed:5,start(){TR.rs=[];TR.cur=null;job=(function*(){for(const y of YS){let q;const r=yield*jobStat(y,v=>{q=v;TR.cur=v});TR.rs.push(r)}TR.cur=null})()},tick:()=>!job},
  reka:"Dla kilku położeń węzła zmierz y, odchyl nakrętkę na granicę i zapisz pomiar (zapisuje się aktualne y i wychylenie nakrętki).",
  zapis:[{label:"Zapisz pomiar",run(){const x=Math.abs(r1(tabRead()-r1(tapeOf(seq()+tubeX))));TR.rs.push({y:yRead(),xp:x,xm:x,x})}}],
  text:()=>{const f=fitL(TR.rs.map(q=>[q.y,q.x])),q=TR.cur;return`<p>Przesuwamy węzeł wzdłuż poprzeczki i dla każdego $y$ szukamy $x_{gr}$ w obie strony.</p>${q?`<span class="tres">$y = ${FM(q.y,1)}\\ \\mathrm{cm}$${q.live?`: próba $x = ${FM(q.live.x,1)}\\ \\mathrm{cm}$ — ${q.live.ok?"stoi":"rusza"}`:""}</span>`:""}<p>Punkty $(y,\\ x_{gr})$ leżą na prostej, której nachylenie to $f_s$.</p>${f&&TR.rs.length>1?`<span class="tres">$f_s = ${FM(f.a,3)}$</span>`:""}`}},
 {title:"Tarcie kinetyczne",cam:camFront,pokaz:showX,enter(){TR.ph="kin";TR.curk=null;job=null;setY(4)},
  ruch:{label:"Puść z A₁ = 5 cm",start(){job=jobKin(null,q=>{TR.curk=q})},tick:()=>!job},
  reka:"Odchyl nakrętkę suwakiem o A₁ = 5 cm i puść. Licz, ile razy zawróci, zanim stanie — to liczba półokresów n.",
  text:()=>{const q=TR.curk;return`<p>Odchylamy nakrętkę o $A_1 = ${TR.A1}\\ \\mathrm{cm}$ i puszczamy. Tarcie kinetyczne zabiera przy każdym wahnięciu tyle samo amplitudy, więc wahadło staje po kilku półokresach. Liczymy je:</p>${q?`<span class="tres">$n = ${q.n}$${q.dA?`$\\qquad \\Delta A = \\dfrac{A_1}{n} = ${FM(q.dA,2)}\\ \\mathrm{cm}$`:""}</span>`:""}<p class="twhy"><b>Skąd $\\Delta A = 2f_k\\,y$?</b> Energia wahadła przy wychyleniu $A$ to $mgA^2/2L$, a siła tarcia $f_k\\,mg\\,y/L$ działa na drodze $A_1+A_2$. Bilans: $\\tfrac{mg}{2L}(A_1^2-A_2^2) = f_k\\,\\tfrac{mg\\,y}{L}(A_1+A_2)$, stąd $A_1-A_2 = 2f_k\\,y$.</p>`}},
 {title:"Seria: $\\Delta A$ od $y$",cam:camSeries,enter(){TR.ph="kin";job=null},
  ruch:{label:"Zmierz 6 wartości y",speed:3,start(){TR.rk=[];TR.curk=null;job=(function*(){for(const y of YK){const r=yield*jobKin(y,v=>{TR.curk=v});TR.rk.push(r)}TR.curk=null})()},tick:()=>!job},
  reka:"Dla kilku y puszczaj nakrętkę zawsze z tego samego A₁ i licz półokresy. „Zapisz pomiar” zapisuje y, wychylenie, z którego puściłeś, i liczbę zawróceń.",
  zapis:[{label:"Zapisz pomiar",run(){const A=r1(relA*100),n=turns;if(!n){LAB.flash("Najpierw odchyl i puść nakrętkę");return}TR.rk.push({y:yRead(),n,dA:A/n})}}],
  text:()=>{const f=fitL(TR.rk.map(q=>[q.y,q.dA])),q=TR.curk;return`<p>Dla każdego $y$ odchylamy nakrętkę o to samo $A_1 = ${TR.A1}\\ \\mathrm{cm}$, puszczamy i liczymy półokresy do zatrzymania.</p>${q?`<span class="tres">$y = ${FM(q.y,1)}\\ \\mathrm{cm}\\qquad n = ${q.n}$</span>`:""}<p>Punkty $(y,\\ \\Delta A)$ leżą na prostej o nachyleniu $2f_k$.</p>${f&&TR.rk.length>1?`<span class="tres">$2f_k = ${FM(f.a,3)}\\quad\\Rightarrow\\quad f_k = ${FM(f.a/2,3)}$</span>`:""}<p class="twhy"><b>Dlaczego małe $y$ daje dużo wahnięć?</b> Przy małym $y$ wstążka słabo naciska na rurkę, więc tarcie zabiera mało amplitudy na półokres.</p>`}},
 {title:"Wyniki",cam:camAll,enter(){TR.ph="wyn";job=null;if(TR.rs.length<2)TR.rs=YS.map(pomiarS);if(TR.rk.length<2)TR.rk=YK.map(pomiarK)},
  text:()=>{const a=fitL(TR.rs.map(q=>[q.y,q.x])),b=fitL(TR.rk.map(q=>[q.y,q.dA]));if(!a||!b)return"<p>Potrzebne są obie serie.</p>";return`<p>Z nachyleń obu prostych:</p><span class="tres">$f_s = ${FM(a.a,3)}\\qquad f_k = ${FM(b.a/2,3)}$</span><p>Tarcie kinetyczne wychodzi mniejsze od statycznego, jak być powinno. Największą niepewność ma $x_{gr}$: najmniejsze drgnięcie stołu zamienia spoczynek w ruch — dlatego mierzymy w obie strony i uśredniamy.</p>`}}]};
LAB.defineTask({id:"of75-2-tarcie",hasTimeScale:true,tour:TOURDEF,
 meta:{kicker:"LXXV Olimpiada Fizyczna · zawody II stopnia · część doświadczalna · 15.02.2026",title:"Tarcie wstążki o rurkę",
  desc:"Wyznacz współczynniki tarcia statycznego i kinetycznego między aluminiową rurką a wstążką, mając statyw, ściski, rurkę, wstążkę, nakrętkę i miarkę krawiecką.",start:"Wejdź do laboratorium"},
 task:{"sprzet": ["statyw z poprzeczką", "dwa ściski stolarskie", "rurka aluminiowa: $50\\ \\mathrm{cm}$, średnica $2\\ \\mathrm{cm}$", "wstążka: ok. $1\\ \\mathrm{m}$, szerokość $6\\ \\mathrm{mm}$", "stalowa nakrętka M24 ($90\\ \\mathrm{g}$)", "miarka krawiecka ($150\\ \\mathrm{cm}$)", "chusteczki"], "zadania": [["", "Zmierz oba współczynniki tarcia wstążki o aluminiową rurkę: statyczny i kinetyczny."]], "dane": ["Gdy wstążka obejmuje walec pod małym kątem $\\alpha$, siłę nacisku na walec możesz przybliżyć sumą wektorową obu sił naciągu.", "Dla $|x| \\ll 1$: $\\ (1+x)^a \\approx 1+ax$, $\\ \\sin x \\approx x$, $\\ \\cos x \\approx 1$, $\\ \\operatorname{tg} x \\approx x$."]},
 hints:["Zrób wahadło ze wstążki i nakrętki, a rurkę ustaw tak, żeby wstążka się o nią opierała. Przy wychyleniu wzdłuż rurki wstążka trze wtedy o rurkę.", "Przy małym kącie owinięcia nacisk wstążki na rurkę to w przybliżeniu $N\\,y/L$: $y$ — o ile rurka odchyla wahadło, $L$ — odległość od zaczepu do rurki.", "Statyczne: szukaj największego wychylenia, przy którym puszczona nakrętka jeszcze stoi. Kinetyczne: z bilansu energii policz, o ile maleje amplituda w każdym półokresie."],
 // ukryte parametry — losowane z numeru zestawu
 params:{fs:{min:0.16,max:0.32},kRatio:{min:0.72,max:0.90}},
 scene:{table:{x0:TX0,x1:TX1,y0:TY0,y1:0,th:TTH,floor:FLOOR},draw},
 views:[{label:"Cały układ",cam:camAll},{label:"Nakrętka i miarka",cam:camFront},{label:"Z boku (y)",cam:camSide},{label:"Węzeł",cam:camKnot},{label:"Rurka",cam:camTube}],
 // panel z boku: suwaki (Przemieszczanie) i przełączniki zamiast dolnego paska
 sliders:[{label:"Nakrętka (odchyl i puść)",min:-LT/2+0.02,max:LT/2-0.02,step:0.0005,get:()=>rib.s,onStart:()=>{if(rib.on){rib.held=true;rib.v=0}},set:v=>{if(rib.on){rib.held=true;rib.v=0;rib.s=v}},onEnd:release},
  {label:"Węzeł na poprzeczce",min:-0.25,max:0.035,step:0.0005,get:()=>st.ya,onStart:()=>{knotHeld=true},set:v=>setYa(v),onEnd:()=>{knotHeld=false;release()}}],
 movables:[
  {id:"nut",label:"Nakrętka",hint:"odchyl wzdłuż rurki i puść",grab:()=>rib.on?{p:nutPos(),r:0.019,axis:V(1,0,0),onStart:()=>{rib.held=true;rib.v=0;0},onMove:ds=>{rib.s=Math.max(-LT/2+0.02,Math.min(LT/2-0.02,rib.s+ds))},onEnd:release}:null},
  {id:"knot",label:"Węzeł na poprzeczce",hint:"przesuwaj wzdłuż poprzeczki",grab:()=>({p:anchor(),r:0.02,axis:V(0,1,0),onStart:()=>{knotHeld=true;0},onMove:ds=>setYa(st.ya+ds),onEnd:()=>{knotHeld=false;release()}})}],
 actions:[
  {icon:"tape",label:()=>tapeOnBar?"Miarka na stół":"Miarka na poprzeczkę",tip:"Jedna miarka krawiecka: na stole (odczyt x pod nakrętką) albo przyklejona do poprzeczki (odczyt położenia węzła)",run:()=>{tapeOnBar=!tapeOnBar}},
  {icon:"lift",label:"Unieś i opuść nakrętkę",tip:"Tarcie trzyma nakrętkę w dowolnym miejscu w pobliżu dołka. Uniesiona luzuje wstążkę, która przestaje trzeć; opuszczona powoli staje dokładnie w najniższym położeniu — od niego liczy się x",run:()=>{job=liftDrop()}},
  {icon:"stop",label:"Zatrzymaj ręką",tip:"Łapiesz nakrętkę w miejscu i puszczasz",run:()=>{if(!rib.on)return;rib.v=0;release()}},
  {icon:"wipe",label:"Przetrzyj rurkę",tip:"Chusteczką",run:()=>{dirty=false;LAB.flash("Przetarte.")}},
  {icon:"slide",label:"Przesuń rurkę w ściskach",tip:"Luzujesz ściski i przesuwasz rurkę — wstążka trafia na inny fragment",run:()=>{const opts=[0.04,0.085,-0.005];const i=(opts.indexOf(tubeX)+1)%opts.length,nx=opts[i];if(rib.on)rib.s+=tubeX-nx;tubeX=nx;release()}}],
 init(env){gauss=env.gauss;MUS=env.P.fs;MUK=MUS*env.P.kRatio;const R0=env.rng(env.seed);
  // rysy: większość z dala od środka; jedna blisko miejsca kołysania (trzeba ją ominąć)
  scratches=[-0.2,-0.075,0.15,0.21].map(s0=>({s:s0+(R0()-0.5)*0.03,w:0.008+R0()*0.008,f:1.3+R0()*0.35}));dirtPh=[R0()*6,R0()*6];autoLen();lean()},
 getState:()=>({ya:st.ya,H:st.H,s:rib.s,dirty,tubeX,tapeOnBar}),
 setState(o){if(isFinite(o.tubeX))tubeX=o.tubeX;tapeOnBar=!!o.tapeOnBar;if(isFinite(o.ya))st.ya=o.ya;if(isFinite(o.H))st.H=o.H;dirty=!!o.dirty;lean();if(isFinite(o.s))rib.s=o.s;release()},
 update(dt){simT+=dt;const n=Math.ceil(dt/0.0008);for(let i=0;i<n;i++)step(dt/n);if(job&&job.next().done)job=null},
 status(){return""},
 learn(D,c,viz){if(!rib.on)return;const g=geom(rib.s);if(!g)return;const np=nutPos(),A=anchor(),T=MNUT*G,F=g.F;
  const Rv=add(mul(g.e1,T),mul(Z,-T)),Nv=sub(Rv,mul(F.u,dot(Rv,F.u))),N=len(Nv);
  const h=1e-5,Q=-(U(rib.s+h)-U(rib.s-h))/(2*h);const fr=rib.stuck||rib.held?-Q:-Math.sign(rib.v)*MUK*muFactor(rib.s)*N;
  const Sw=0.07,Sc=0.35,cp=add(g.Cs,mul(nrm(Nv),RT+0.004));
  viz.arrow(c,D,np,V(0,0,-T*Sw),"#1d4ed8","mg");viz.arrow(c,D,add(np,V(0,0,0.02)),V(0,0,T*Sw),"#7c3aed","F_n");
  viz.arrow(c,D,cp,mul(nrm(Nv),-N*Sc),"#059669","N (×5)");if(Math.abs(fr)>1e-4)viz.arrow(c,D,cp,mul(F.u,fr*Sc),"#dc2626","T (×5)");
  viz.line(c,D,A,V(A.x,A.y,np.z),"rgba(0,0,0,.4)",true);viz.dim(c,D,V(np.x,A.y,np.z-0.03),V(np.x,np.y,np.z-0.03),"y","#333");
  if(Math.abs(np.x)>0.003)viz.dim(c,D,V(0,np.y+0.03,np.z),V(np.x,np.y+0.03,np.z),"x","#333");
  const lim=rib.muNow*N;
  viz.panel(c,[["y (odchylenie przez rurkę)",fmt(Math.abs(np.y-A.y)*100,1)+" cm"],["x (wychylenie wzdłuż rurki)",fmt(np.x*100,1)+" cm"],["kąt owinięcia α",fmt(g.alpha*180/Math.PI,1)+"°"],
   ["nacisk N",fmt(N*1000,0)+" mN"],["siła zwrotna wzdłuż rurki",fmt(Math.abs(Q)*1000,1)+" mN","#dc2626"],["max tarcie statyczne f<sub>s</sub>·N",fmt(lim*1000,1)+" mN"],
   ["f<sub>s</sub>, f<sub>k</sub> (w tym miejscu)",fmt(MUS*muFactor(rib.s),3)+", "+fmt(MUK*muFactor(rib.s),3)],["stan",rib.held?"trzymasz":rib.stuck?"spoczynek":"ruch"]])},
});
window.OF75_TEST={pomiarS,pomiarK,TR,bestTube,k0Read,barRead,setY,get tubeX(){return tubeX},st,get rib(){return rib},geom,seq,step,muFactor,autoLen,get MUS(){return MUS},get MUK(){return MUK},setDirty:v=>{dirty=v},release};
})();
