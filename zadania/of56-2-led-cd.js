/* LVI OF, II etap (2006/07) — Diody LED: krótkofalowa granica widma i stała Plancka.
   Płyta CD jako odbiciowa siatka dyfrakcyjna (d = 1,55 µm). Kolor każdego fragmentu płyty liczony z warunku siatki
   dla RZECZYWISTEGO położenia oka (kamery): u_out·g − u_in·g = mλ/d, u_out·t = u_in·t — więc obraz zmienia się, gdy się poruszasz.
   Elektryka: zasilacz → opornik 460 Ω → dioda (napięcie złącza + opór doprowadzeń), woltomierz na oporniku albo na diodzie. */
(()=>{const{V,add,sub,mul,dot,len,nrm,Z}=LAB;const S=LAB.sprzet;let P={},gauss=()=>0;
const TB={x0:-0.55,x1:0.55,y0:-0.38,y1:0.38},DTR=1.55e-6,RCD=0.06,RS=460;
const DIODY=[{n:"czerwona",kol:"#e3261c",lp:"lpR",sg:9,ug:"dugR",rs:22},{n:"zielona",kol:"#2fbf4a",lp:"lpG",sg:13,ug:"dugG",rs:30},{n:"niebieska",kol:"#2d6bff",lp:"lpB",sg:11,ug:"dugB",rs:38}];
const st={x:0.04,H:0.26,dioda:0,U:0,woltomierz:1,zak:3,odczyt:"",linX:0.006};let tD=0;
// linijka pionowa nie może przejść przez ramię łapy statywu (x = 0, promień 4 mm): stoi po prawej (x ≥ 6 mm) albo po lewej stronie ramienia
const LIN_P=0.006,LIN_L=-0.036,LIN_MIN=-0.24,LIN_MAX=0.3;   // LIN_MIN: dalej w lewo linijka weszłaby w zasilacz
function linOK(v,ds){v=Math.max(LIN_MIN,Math.min(LIN_MAX,v));if(v>LIN_L&&v<LIN_P)v=ds==null?(v<(LIN_L+LIN_P)/2?LIN_L:LIN_P):ds<0?LIN_L:LIN_P;return v}
// papier milimetrowy wzdłuż drogi płyty: zero (podpisane ołówkiem) w x = −15 cm, krawędź przy płycie w y = −6,2 cm
const PX0=-0.16,PX1=0.27,PY0=-0.112,PY1=-0.062,PCM=40;
// opornik na stole i miejsca krokodylków na jego nóżkach (a — od zasilacza, b — do diody)
const RA=V(-0.195,0.155,0.0014),RB=V(-0.145,0.155,0.0014),CL={a1:V(-0.19,0.155,0.0016),a2:V(-0.181,0.155,0.0016),b1:V(-0.15,0.155,0.0016),b2:V(-0.159,0.155,0.0016)};
const LED=()=>V(0,0,st.H);const cdC=()=>V(st.x+0.04,0,0);const marker=()=>V(st.x,0,0.0013);
// --- elektryka: U = I·(R + R_s) + U_j(I),  U_j = U_g + nV_T·ln(I/3 mA) (prawie stałe powyżej 3 mA) ---
// krótkofalowa granica widma: tam, gdzie natężenie spada do 10 % szczytu; napięcie złącza zgodne z eU_g = hc/λ_g (z małym odchyleniem diody)
const lamG=i=>{const d=DIODY[i];return P[d.lp]-2.146*d.sg};const ugOf=i=>1239.84/lamG(i)-P[DIODY[i].ug];
function diode(){const d=DIODY[st.dioda],Ug=ugOf(st.dioda),Rs=d.rs*P.rsf,nVt=0.045,Uj=I=>Ug+nVt*Math.log(Math.max(I,1e-12)/0.003);
 if(st.U<=0)return{I:0,UR:0,UD:0};const f=I=>I*(RS+Rs)+Uj(I)-st.U;let lo=1e-12,hi=st.U/RS;if(f(hi)<0)return{I:hi,UR:hi*RS,UD:st.U-hi*RS};
 for(let i=0;i<80;i++){const m=Math.sqrt(lo*hi);f(m)>0?hi=m:lo=m}const I=lo;return{I,UR:I*RS,UD:st.U-I*RS}}
function reading(){if(!st.zak||!st.woltomierz)return st.zak?"0.00":"";const e=diode(),v=(st.woltomierz===1?e.UD:e.UR)+gauss()*0.003,Z=[null,0.1999,1.999,19.99][st.zak];
 if(Math.abs(v)>Z)return"1.";return(st.zak===1?(v*1000).toFixed(1):st.zak===2?v.toFixed(3):v.toFixed(2)).replace(/^-(0\.0*)$/,"$1")}   // bez „−0.00”
// --- widmo diody i kolor fali ---
const spec=(lam,sgx)=>{const d=DIODY[st.dioda],lp=P[d.lp],s=Math.hypot(d.sg,sgx||0);return d.sg/s*Math.exp(-0.5*Math.pow((lam-lp)/s,2))};
function rgbOf(l){let r=0,g=0,b=0;if(l>=380&&l<440){r=-(l-440)/60;b=1}else if(l<490){g=(l-440)/50;b=1}else if(l<510){g=1;b=-(l-510)/20}else if(l<580){r=(l-510)/70;g=1}else if(l<645){r=1;g=-(l-645)/65}else if(l<=750){r=1}
 return[r,g,b].map(x=>Math.round(255*Math.pow(Math.max(0,x),0.8)))}
// jasność obrazu dyfrakcyjnego w punkcie płyty Pp widzianym z oka E
function glow(Pp,E,I,da){da=da||0.044;const c=cdC(),gv=sub(V(Pp.x,Pp.y,0),V(c.x,c.y,0)),rr=len(gv);if(rr<0.012||rr>RCD-0.002)return null;const g=mul(gv,1/rr),t=V(-g.y,g.x,0);
 const L=LED(),uin=nrm(sub(Pp,L)),uout=nrm(sub(E,Pp)),dl=len(sub(Pp,L)),de=len(sub(E,Pp));const eps=Math.max(0.0025/dl,0.0035/de);
 const dt=dot(uout,t)-dot(uin,t),dg=dot(uout,g)-dot(uin,g);const er=Math.hypot(eps,0.5*da*Math.abs(dg)+0.5*da*Math.abs(dot(uout,g)));const wt=Math.exp(-0.5*Math.pow(dt/er,2));if(wt<0.01)return null;
 let R=0,G=0,B=0,a=0;const amp=I/0.006*0.22/(dl*dl);
 const z0=Math.exp(-0.5*Math.pow(dg/eps,2))*0.6;if(z0>0.01){const lp=P[DIODY[st.dioda].lp],k=rgbOf(lp);R+=k[0]*z0;G+=k[1]*z0;B+=k[2]*z0;a+=z0}
 for(const m of[1,-1,2,-2]){const lam=DTR*dg/m*1e9;if(lam<380||lam>760)continue;const sgx=DTR*eps/Math.abs(m)*1e9,s=spec(lam,sgx)*(Math.abs(m)===1?1:0.35);if(s<0.004)continue;const k=rgbOf(lam);R+=k[0]*s;G+=k[1]*s;B+=k[2]*s;a+=s}
 a*=wt*amp;if(a<0.02)return null;const n=Math.max(R,G,B)||1;return{a,c:`rgba(${Math.round(R/n*255)},${Math.round(G/n*255)},${Math.round(B/n*255)},${Math.min(1,a).toFixed(3)})`}}
function draw(D){const e=diode(),d=DIODY[st.dioda],L=LED(),c=cdC();
 // statyw z łapą trzymającą diodę świecącą w dół
 D.box(V(0,0.17,0.005),V(0.06,0,0),V(0,0.05,0),V(0,0,0.005),"#30343a",{metal:15,spec:0.3});D.cyl(V(0,0.17,0.01),V(0,0.17,0.48),0.005,"#a9b0b8",{n:28,metal:40,spec:0.6});D.cyl(V(0,0.17,0.48),V(0,0.17,0.483),0.0055,"#30343a",{n:28});   // drąg statywu ma stałą długość — przesuwa się tylko łapa
 D.box(V(0,0.17,st.H+0.012),V(0.012,0,0),V(0,0.012,0),V(0,0,0.012),"#26292e",{metal:15});D.cyl(V(0,0.165,st.H+0.012),V(0,0.007,st.H+0.012),0.004,"#a9b0b8",{n:24,metal:40});
 // dioda przyklejona papierową taśmą do końca ramienia (taśma owinięta wokół korpusu i pręta)
 // pasek taśmy: owinięty o pół obwodu wokół korpusu diody (od strony −y), oba końce przyklejone po bokach pręta ramienia
 {const r=0.0032,z=st.H+0.012,P=[V(-0.0043,0.016,z),V(-0.0043,0.006,z),V(-r,0.0004,z)];for(let k=1;k<12;k++){const t=Math.PI*k/12;P.push(V(-r*Math.cos(t),-r*Math.sin(t),z))}P.push(V(r,0.0004,z),V(0.0043,0.006,z),V(0.0043,0.016,z));D.band(P,Z,0.005,"#e8e4d2",{amb:0.8})}
 // nóżki diody: z korpusu do góry, potem rozchylone na boki — anoda (−x) dłuższa; krokodylki łapią ich końce
 for(const[sx,top]of[[-1,0.042],[1,0.038]]){const p0=V(sx*0.00127,0,st.H+0.02),p1=V(sx*0.00127,0,st.H+0.026),p2=V(sx*0.006,0,st.H+0.03),p3=V(sx*0.006,0,st.H+top);for(const[a,b]of[[p0,p1],[p1,p2],[p2,p3]])D.cyl(a,b,0.00025,"#c9ced4",{n:5,metal:45,caps:false})}
 const lit=Math.min(1,e.I/0.006),o={n:16,amb:0.45+0.55*lit,spec:0.5,alpha:0.88};D.cyl(V(0,0,st.H+0.02),V(0,0,st.H+0.012),0.0029,d.kol,o);D.cyl(V(0,0,st.H+0.012),V(0,0,st.H+0.0045),0.0025,d.kol,o);D.cyl(V(0,0,st.H+0.0045),V(0,0,st.H+0.0027),0.0025,d.kol,{...o,r1:0.0008});
 if(lit>0.02)D.cyl(V(0,0,st.H+0.012),V(0,0,st.H-0.004),0.008*(0.6+0.6*lit),d.kol,{n:16,r1:0.002,alpha:0.18*lit,amb:1,shadow:false,caps:false});
 // płyta CD: srebrna, z otworem; pole obrazów dyfrakcyjnych liczone dla bieżącego położenia oka
 D.cyl(V(c.x,c.y,0),V(c.x,c.y,0.0012),RCD,"#cfd4da",{n:64,metal:80,spec:0.9,amb:0.4,capCol:"#d9dde2"});D.cyl(V(c.x,c.y,0.0012),V(c.x,c.y,0.00125),0.0075,"#e9ecef",{n:24,amb:0.8,shadow:false});
 D.cyl(V(c.x,c.y,0.00121),V(c.x,c.y,0.00123),0.0205,"#bfc5cc",{n:32,amb:0.6,shadow:false,caps:true,capCol:"#c3c9cf"});
 const E=D.camPos;if(e.I>1e-5){const NR=36,NA=150;for(let i=0;i<NR;i++){const r0=0.012+(RCD-0.014)*i/NR,r1=0.012+(RCD-0.014)*(i+1)/NR,rm=(r0+r1)/2;for(let j=0;j<NA;j++){const a0=2*Math.PI*j/NA,a1=2*Math.PI*(j+1)/NA,am=(a0+a1)/2;
   const Pp=V(c.x+rm*Math.cos(am),c.y+rm*Math.sin(am),0.0013);const gl=glow(Pp,E,e.I,2*Math.PI/NA);if(!gl)continue;const q=(r,a)=>V(c.x+r*Math.cos(a),c.y+r*Math.sin(a),0.0013);D.quadNow([q(r0,a0),q(r1,a0),q(r1,a1),q(r0,a1)],gl.c,4)}}}
 // taśma ze znacznikiem (kreska radialna)
 const m=marker();S.tasma({c:V(m.x-0.012,0,0.0012),n:Z,u:V(1,0,0),dl:0.02,szer:0.01});D.stripNow(V(m.x-0.02,0,0.0013),V(m.x,0,0.0013),0.0006,"#1d2a44",5);
 // papier milimetrowy przyklejony wzdłuż drogi płyty (uczeń podpisał ołówkiem co 1 cm) i jedyna linijka — postawiona pionowo do pomiaru H
 S.papierMm({x0:PX0,x1:PX1,y0:PY0,y1:PY1});S.tasma({c:V(PX0+0.012,(PY0+PY1)/2,0),u:V(0,1,0),dl:0.04,szer:0.02});S.tasma({c:V(PX1-0.012,(PY0+PY1)/2,0),u:V(0,1,0),dl:0.04,szer:0.02});
 for(let k=0;k<=PCM;k++){const x=-0.15+k*0.01,w=k>9?0.0042:0.0024,y=PY1-0.0075;S.napis([V(x-w/2,y+0.004,0.0004),V(x+w/2,y+0.004,0.0004),V(x+w/2,y,0.0004),V(x-w/2,y,0.0004)],String(k),"#5d5f63")}
 S.linijka({o:V(st.linX,0.07,0),d:Z,w:V(1,0,0),L:0.30,przezroczysta:true});
 // elektryka: zasilacz, płytka z opornikiem 460 Ω, multimetr
 // elektryka (jak w zestawie: przewody i zaciski, bez płytki stykowej): zasilacz, opornik 460 Ω leżący na stole, przewody z krokodylkami, multimetr jako woltomierz
 const zc=V(-0.36,0.18,0),mc=V(0.3,0.16,0);S.zasilacz({c:zc,U:st.U.toFixed(2),I:"",kU:st.U/12*5-2.5});const zz=S.zaciskiZasilacza(zc);
 S.opornik({a:RA,b:RB,h:0,paski:["#f2d21b","#3a7d44","#7a4a1f","#c9a64a"]});const kF=nrm(V(0,-1,0.5)),kT=nrm(V(0,1,0.5)),kL=nrm(V(0.25,-0.3,1)),kR=nrm(V(-0.25,-0.3,1));
 // przewody bez krzyżowania (widok z góry): czerwony + → opornik od lewej; żółty opornik → anoda (za statywem, w górę za prętem);
 // czarny katoda → −: z prawej strony pręta, przed podstawą statywu i przed opornikiem do zasilacza. Nad złączem ramienia przewody przechodzą górą.
 const T=0.002,H=st.H,X1=V(1,0,0),Y1=V(0,1,0);
 S.przewod({a:zz.plus,kA:V(0,-1,0),b:CL.a1,kB:mul(X1,-1),wtykB:"krokodyl",kolor:"#c0271d",przez:[V(zz.plus.x,0.02,T),V(-0.245,0.02,T),V(-0.245,0.155,T)]});
 // od pręta do diody: przewody przylegają do tylnej ściany złącza, przechodzą po jego górze i leżą na ramieniu, przy diodzie podnoszą się do krokodylków
 const overArm=dx=>{const t=Math.sign(dx)*0.0078;return[V(dx,0.1752,H-0.012),V(t,0.1836,H-0.004),V(t,0.1836,H+0.0005),V(t,0.1836,H+0.0236),V(t,0.1826,H+0.0256),V(t,0.1595,H+0.0256),V(t,0.1564,H+0.0236),V(dx,0.1564,H+0.021),V(dx,0.1564,H+0.0185),V(dx,0.1545,H+0.0172),V(dx,0.075,H+0.0172),V(dx,0.045,H+0.021),V(dx,0.026,H+0.031),V(dx*1.15,0.014,H+0.047),V(dx*1.3,0.007,H+0.065),V(dx*1.4,0.003,H+0.08)]}   // łagodny łuk w górę do krokodylków;   // na górze złącza obok pręta (nie przez niego)   // ciasne narożniki: przewód leży na złączu
 S.przewod({a:CL.b1,kA:Y1,b:V(-0.006,0.0,H+0.04),kB:Z,wtykA:"krokodyl",wtykB:"krokodyl",kolor:"#d4a017",
  przez:[V(-0.15,0.24,T),V(-0.004,0.24,T),V(-0.004,0.222,0.0115),V(-0.004,0.1752,0.0115),...overArm(-0.004)]});
 S.przewod({a:zz.minus,kA:V(0,-1,0),b:V(0.006,0.0,H+0.036),kB:Z,wtykB:"krokodyl",kolor:"#1b1d21",
  przez:[V(zz.minus.x,0.0,T),V(-0.225,0.0,T),V(-0.225,0.095,T),V(0.012,0.095,T),V(0.012,0.118,0.0115),V(0.012,0.168,0.0115),V(0.004,0.1752,0.0115),...overArm(0.004)]});
 S.multimetr({c:mc,odczyt:st.odczyt,pokretlo:(st.zak-2)*0.6});const gn=S.gniazdaMultimetru(mc);
  // przewody woltomierza: ten, który idzie dalej, obchodzi miernik z prawej i biegnie najdalej z tyłu (y = 0,34); drugi wychodzi w lewo i biegnie bliżej (y = 0,30)
 const outL=(g,yb)=>[V(g.x,0.095,0.05),V(0.235,0.095,T),V(0.235,yb,T)],outR=(g,yb)=>[V(g.x,0.122,0.06),V(0.356,0.122,0.04),V(0.356,0.122,T),V(0.356,yb,T)];
 if(st.woltomierz===1){S.przewod({a:gn.v,b:CL.b2,kB:Y1,wtykB:"krokodyl",kolor:"#c0271d",przez:[...outL(gn.v,0.3),V(-0.159,0.3,T)]});
  S.przewod({a:gn.com,b:add(zz.minus,V(0,-0.006,0.004)),kB:nrm(V(-1,-0.35,0.2)),wtykB:"krokodyl",kolor:"#1b1d21",przez:[...outR(gn.com,0.345),V(-0.5,0.345,T),V(-0.5,0.03,T),V(-0.36,0.03,T)]})}
 else if(st.woltomierz===2){S.przewod({a:gn.v,b:CL.a2,kB:Y1,wtykB:"krokodyl",kolor:"#c0271d",przez:[...outR(gn.v,0.34),V(-0.181,0.34,T)]});
  S.przewod({a:gn.com,b:CL.b2,kB:Y1,wtykB:"krokodyl",kolor:"#1b1d21",przez:[...outL(gn.com,0.3),V(-0.159,0.3,T)]})}}
// ---------- pokaz rozwiązania ----------
const F=(v,d)=>LAB.fmt(v,d),FM=(v,d)=>F(v,d).replace(",","{,}");let simT=0;   // FM: liczba do wzoru LaTeX (przecinek dziesiętny bez odstępu)
const TR={ph:"wstep",pts:[],res:[],seq:null,slide:null,follow:false};   // pts: (I, U_D) bieżącej diody; res: wyniki dla diod
function setI(I){let lo=0,hi=12;for(let k=0;k<50;k++){st.U=(lo+hi)/2;diode().I>I?hi=st.U:lo=st.U}st.U=(lo+hi)/2}
const xEdge=()=>{const l=lamG(st.dioda)*1e-9,sa=l/DTR;return st.H*sa/Math.sqrt(1-sa*sa)};
const camOko=()=>({t:marker(),yaw:0,pitch:1.563,dist:0.19});
const camLin=()=>({t:V(st.x*0.5-0.01,-0.06,0.01),yaw:0,pitch:0.82,dist:0.36});
const camH=()=>({t:V(st.linX*0.5,0.035,st.H*0.5+0.015),yaw:0.22,pitch:0.1,dist:Math.max(0.42,st.H*2.3)});
const camEl=()=>({t:V(-0.03,0.12,0.04),yaw:0,pitch:0.8,dist:0.95});
function slideTo(x,dur){TR.slide={x0:st.x,x1:x,t0:simT,d:dur}}
function slideStep(){const S=TR.slide;if(!S)return true;const u=Math.min(1,(simT-S.t0)/S.d);st.x=S.x0+(S.x1-S.x0)*u;if(TR.follow&&simT-S.t0>0.3&&LAB.camSet)LAB.camSet(camOko());if(u>=1){TR.slide=null;return true}return false}
function measUD(I){if(I!=null)setI(I);const e=diode();if(e.I<1e-4)return false;const UR=e.UR+gauss()*0.002,UD=e.UD+gauss()*0.003;TR.pts.push({I:UR/RS,UD,UR});return true}
const fit=P2=>{const n=P2.length;if(n<2)return null;const mx=P2.reduce((s,p)=>s+p[0],0)/n,my=P2.reduce((s,p)=>s+p[1],0)/n;let a=0,b=0;for(const[x,y]of P2){a+=(x-mx)*(y-my);b+=(x-mx)**2}const k=a/b;return{a:k,b:my-k*mx}};
// odczyty jak u ucznia: papier milimetrowy co 1 mm (wartości zaokrąglone do 0,1 cm), a dalsze rachunki tylko z tych zaokrąglonych liczb — wtedy każde równanie w opisie się zgadza
const r1=v=>Math.round(v*10)/10;
function recLam(){const a=r1(rd(0)),b=r1(rd(st.x)),xc=r1(b-a),Hc=r1(st.H*100),x=xc/100,H=Hc/100,lam=DTR*x/Math.hypot(x,H)*1e9;
 TR.res[st.dioda]=Object.assign(TR.res[st.dioda]||{},{n:DIODY[st.dioda].n,a,b,xc,Hc,x,H,lam})}
function recUg(){const f=fit(TR.pts.map(p=>[p.I,p.UD]));if(!f||!TR.res[st.dioda])return false;TR.res[st.dioda].Ug=f.b;TR.res[st.dioda].Rs=f.a;return true}
const IS=[0.003,0.005,0.007,0.0095];
const hFit=()=>{const R=TR.res.filter(r=>r&&r.Ug!=null);if(R.length<2)return null;return fit(R.map(r=>[1e9/r.lam,r.Ug]))};
// odczyt z papieru milimetrowego (zero w x = −15 cm); znacznik jest w y = 0, krawędź papieru w y = −6,2 cm
const rd=x=>(x+0.15)*100;const RY=-0.062;
function showZero(D,c,viz){viz.line(c,D,LED(),V(0,0,0.0013),"#c8372d",true);viz.ring(c,D,V(0,0,0.0013),"punkt pod diodą","#c8372d",9);
 viz.line(c,D,V(0,0,0.0015),V(0,RY,0.0025),"#1f3d63",true);viz.ring(c,D,V(0,RY,0.0025),"odczyt: "+F(rd(0),1)+" cm","#1f3d63",9)}
function showX(D,c,viz){const m=marker();showZero(D,c,viz);viz.line(c,D,V(m.x,0,0.0015),V(m.x,RY,0.0025),"#1f3d63",true);viz.ring(c,D,V(m.x,RY,0.0025),"odczyt: "+F(r1(rd(m.x)),1)+" cm","#1f3d63",9);
 viz.ring(c,D,m,"znacznik","#c8372d",8);viz.dim(c,D,V(0,-0.03,0.002),V(m.x,-0.03,0.002),"x = "+F(r1(r1(rd(m.x))-r1(rd(0))),1)+" cm","#c8372d")}
function showH(D,c,viz){viz.dim(c,D,V(-0.012,0,0.0013),V(-0.012,0,st.H),"H = "+F(st.H*100,1)+" cm","#c8372d");viz.ring(c,D,LED(),"czubek diody","#1f3d63",9);viz.ring(c,D,V(0,0,0.0013),"powierzchnia płyty","#1f3d63",9)}
function showMeters(D,c,viz){viz.ring(c,D,V(0.3,0.207,0.035),"woltomierz: "+(st.woltomierz===1?"U_D":st.woltomierz===2?"U_R":"odłączony"),"#1f3d63",18);viz.ring(c,D,V(-0.41,0.05,0.11),"U zasilacza","#1f3d63",18);viz.ring(c,D,V(-0.17,0.155,0.006),"opornik 460 Ω","#1f3d63",14)}
const TOURDEF={exit(){TR.slide=null;TR.follow=false},
 snap:()=>({st:{...st},TR:{ph:TR.ph,pts:TR.pts,res:TR.res,follow:TR.follow}}),restore(o){Object.assign(st,o.st);Object.assign(TR,o.TR);TR.slide=null;TR.res=TR.res.map(r=>r||undefined)},
 table:{cols:()=>TR.ph==="el"?["$I$ [mA]","$U_R$ [V]","$U_D$ [V]"]:["dioda","$x$ [cm]","$\\lambda_g$ [nm]","$U_g$ [V]"],
  rows:()=>TR.ph==="el"?TR.pts.map(p=>[F(p.I*1000,2),F(p.UR,3),F(p.UD,3)]):TR.res.filter(Boolean).map(r=>[r.n,F(r.xc,1),F(r.lam,0),r.Ug!=null?F(r.Ug,3):"—"])},
 plot:()=>{if(TR.ph==="el"){const P2=TR.pts.map(p=>[p.I*1000,p.UD]);return{pts:P2,fit:fit(P2),xl:"prąd I [mA]",yl:"napięcie diody U_D [V]"}}
  const R=TR.res.filter(r=>r&&r.Ug!=null);const P2=R.map(r=>[1e9/r.lam*1e-6,r.Ug]);return{pts:P2,fit:fit(P2),xl:"1/λ_g [1/µm]",yl:"napięcie progowe U_g [V]"}},
 steps:[
 {title:"Układ pomiarowy",cam:()=>({t:V(-0.05,0.08,0.1),yaw:0.55,pitch:0.42,dist:0.95}),enter(){TR.ph="wstep";TR.pts=[];TR.res=[];st.dioda=0;st.x=0.06;st.H=0.26;st.woltomierz=2;setI(0.005)},
  pokaz(D,c,viz){viz.ring(c,D,LED(),"dioda","#1f3d63",12);viz.ring(c,D,cdC(),"płyta CD","#1f3d63",20);viz.ring(c,D,V(-0.17,0.155,0.006),"opornik 460 Ω","#1f3d63",14)},
  text:`<p>Dioda LED jest przyklejona do statywu i świeci pionowo w dół na płytę CD. Ścieżki płyty są oddalone o $d=1{,}55\\ \\mu\\mathrm{m}$ — płyta działa jak odbiciowa siatka dyfrakcyjna.</p><p>Diodę zasila zasilacz przez opornik 460 Ω. Woltomierz przekładamy między opornikiem (z niego liczymy prąd) a diodą.</p>`},
 {title:"Punkt pod diodą",cam:camLin,pokaz:showZero,enter(){TR.follow=false},
  ruch:{label:"Przesuń znacznik pod diodę",start(){slideTo(0,1.5)},tick:slideStep},
  reka:"Złap płytę i przesuń ją tak, żeby w widoku Oko w znaczniku było widać zwykłe odbicie diody. Znacznik jest wtedy dokładnie pod diodą.",
  text:()=>`<p>Gdy znacznik jest dokładnie pod diodą, widać w nim zwykłe lustrzane odbicie diody (rząd zerowy). W tym położeniu odczytujemy na papierze milimetrowym, gdzie jest znacznik:</p><span class="tres">pod diodą: ${F(rd(0),1)} cm na papierze</span><p>Od tego miejsca będziemy liczyć przesunięcie $x$.</p>`},
 {title:"Wysokość diody H",cam:()=>({t:V(0.0,0.03,0.13),yaw:0.35,pitch:0.08,dist:0.55}),pokaz:showH,enter(){st.x=0},
  text:()=>`<p>Linijką postawioną pionowo mierzymy wysokość czubka diody nad powierzchnią płyty:</p><span class="tres">$H = ${FM(st.H*100,1)}\\ \\mathrm{cm}$</span><p>Im wyżej dioda, tym dalej trzeba przesunąć płytę — ale wynik λ się nie zmienia.</p>`},
 {title:"Szukamy granicy widma",cam:camOko,enter(){st.x=0;TR.follow=true},
  ruch:{label:"Przesuń płytę",start(){st.x=0;slideTo(xEdge(),6)},tick:slideStep},
  reka:"Patrząc w widoku Oko, przesuwaj płytę powoli od diody, aż w znaczniku pojawi się pierwsza barwa.",
  text:()=>{const x=st.x;return`<p>Przesuwamy płytę wzdłuż papieru milimetrowego. Do oka trafia światło ugięte pod kątem α, dla którego $d\\sin\\alpha=\\lambda$. Im dalej odsuniemy znacznik, tym dłuższa fala do nas dociera.</p><span class="tres">$x = ${FM(r1(x*100),1)}\\ \\mathrm{cm}\\qquad \\lambda = ${FM(DTR*r1(x*100)/100/Math.hypot(r1(x*100)/100,r1(st.H*100)/100)*1e9,0)}\\ \\mathrm{nm}$</span><p>Najkrótsze fale, które dioda w ogóle wysyła, pojawią się w znaczniku jako pierwsze — to szukana granica $\\lambda_g$.</p>`}},
 {title:"Odczyt $\\lambda_g$",cam:camLin,pokaz:showX,enter(){TR.follow=false;if(st.x<0.01)st.x=xEdge();recLam()},
  reka:"Jeśli ustawiłeś płytę sam, zapisz jej położenie.",zapis:[{label:"Zapisz $\\lambda_g$ z obecnego położenia",run(){recLam()}}],
  text:()=>{const r=TR.res[st.dioda];return`<p>Barwa pojawiła się w znaczniku. Odczytujemy położenie znacznika na linijce i odejmujemy położenie pod diodą:</p><span class="tres">$x = ${FM(r.b,1)}\\ \\mathrm{cm} - ${FM(r.a,1)}\\ \\mathrm{cm} = ${FM(r.xc,1)}\\ \\mathrm{cm}$</span><span class="tres">$H = ${FM(r.Hc,1)}\\ \\mathrm{cm}$</span><p>$$\\lambda_g=\\frac{d\\,x}{\\sqrt{x^2+H^2}}$$</p><span class="tres">$\\lambda_g = ${FM(r.lam,0)}\\ \\mathrm{nm}$</span>`}},
 {title:"Prąd i napięcie diody",cam:camEl,pokaz:showMeters,enter(){TR.ph="el";TR.pts=[];st.woltomierz=2},
  ruch:{label:"Zmierz 4 punkty",speed:2,start(){TR.pts=[];TR.seq={i:0,t:simT}},tick(){const S=TR.seq;if(S.i>=IS.length)return true;if(simT-S.t>1.2){measUD(IS[S.i]);st.woltomierz=1;S.i++;S.t=simT}return false}},
  reka:"Pokrętłem $U$ na zasilaczu ustaw prąd od 3 do 10 mA. Woltomierz na oporniku daje prąd: $I=U_R/(460\\,\\Omega)$. Potem przełóż woltomierz na diodę i odczytaj $U_D$. Zapisz co najmniej 3 punkty.",
  zapis:[{label:"Zapisz punkt $(I,\\,U_D)$",run(){if(!measUD())LAB.flash("Prąd jest za mały — zwiększ napięcie zasilacza")}}],
  text:()=>`<p>Ustawiamy kilka prądów od 3 do 10 mA. Prąd liczymy z napięcia na oporniku:</p>$$I=\\dfrac{U_R}{460\\,\\Omega}$$<p>Potem przekładamy woltomierz na diodę i odczytujemy $U_D$.</p><span class="tres">$U_\\text{zas} = ${FM(st.U,2)}\\ \\mathrm{V}\\qquad I = ${FM(diode().I*1000,2)}\\ \\mathrm{mA}$</span><p>Napięcie diody rośnie liniowo z prądem — to spadek na oporze doprowadzeń.</p>`},
 {title:"Napięcie progowe $U_g$",cam:camEl,enter(){if(TR.pts.length<2){for(const I of IS)measUD(I)}recUg()},
  text:()=>{const r=TR.res[st.dioda];if(!r||r.Ug==null)return`<p>Potrzebne są co najmniej dwa punkty (I, $U_D$) — wróć krok wcześniej.</p>`;return`<p>Według treści zadania napięcie na samym złączu jest powyżej 3 mA stałe. Prosta $U_D(I)$ przecina oś U w punkcie $I=0$ właśnie przy tym napięciu.</p><span class="tres">$U_g = ${FM(r.Ug,3)}\\ \\mathrm{V}\\qquad R_s \\approx ${FM(r.Rs,1)}\\ \\Omega$</span><p>Elektron przechodzący przez złącze zyskuje energię $eU_g$ — tyle może najwyżej oddać fotonowi.</p>`}},
 ...[1,2].flatMap(d=>{const nm=DIODY[d].n;return[
 {title:`Dioda ${nm}: granica widma`,cam:camOko,enter(){TR.ph="lam";st.dioda=d;st.x=0;setI(0.005);TR.follow=true},
  ruch:{label:"Przesuń płytę",start(){st.x=0;slideTo(xEdge(),5)},tick(){const k=slideStep();if(k){recLam();TR.follow=false}return k}},
  reka:"Przesuwaj płytę od diody, aż w znaczniku pojawi się pierwsza barwa, i zapisz położenie.",zapis:[{label:"Zapisz $\\lambda_g$",run(){recLam()}}],
  pokaz(D,c,viz){if(!TR.follow)showX(D,c,viz)},
  text:()=>{const r=TR.res[d];return`<p>Wymieniamy diodę na ${d===1?"zieloną":"niebieską"} i powtarzamy: przesuwamy płytę, aż w znaczniku pojawi się pierwsza barwa. ${d===1?"Fala jest krótsza niż dla czerwonej, więc obraz pojawi się bliżej — przy mniejszym x.":"To najkrótsza fala z trzech, więc x będzie najmniejsze."}</p><span class="tres">$x = ${r?FM(r.xc,1):FM(r1(st.x*100),1)}\\ \\mathrm{cm}${r?`\\qquad \\lambda_g = ${FM(r.lam,0)}\\ \\mathrm{nm}`:""}$</span>`}},
 {title:`Dioda ${nm}: napięcie progowe`,cam:camEl,pokaz:showMeters,enter(){TR.ph="el";TR.follow=false;TR.pts=[];if(!TR.res[d]){st.x=xEdge();recLam()}},
  ruch:{label:"Zmierz 4 punkty",speed:2,start(){TR.pts=[];TR.seq={i:0,t:simT}},tick(){const S=TR.seq;if(S.i>=IS.length){recUg();return true}if(simT-S.t>1.2){measUD(IS[S.i]);st.woltomierz=1;S.i++;S.t=simT}return false}},
  reka:"Ustaw kilka prądów od 3 do 10 mA, zapisz punkty $(I,\\,U_D)$ i policz $U_g$.",
  zapis:[{label:"Zapisz punkt $(I,\\,U_D)$",run(){measUD()}},{label:"Policz $U_g$",run(){if(!recUg())LAB.flash("Zapisz co najmniej dwa punkty (I, U_D)")}}],
  text:()=>{const r=TR.res[d];return`<p>Tak samo jak dla czerwonej: kilka prądów, prosta $U_D(I)$ i jej przecięcie z osią przy $I=0$.</p>${r&&r.Ug!=null?`<span class="tres">$U_g = ${FM(r.Ug,3)}\\ \\mathrm{V}$</span>`:""}`}}]}),
 {title:"Stała Plancka",cam:()=>({t:V(-0.05,0.08,0.1),yaw:0.55,pitch:0.42,dist:0.95}),enter(){TR.ph="h";TR.follow=false;const d0=st.dioda,x0=st.x;   // pominięte ruchy: pomiar wykonuje się tu w tle, żeby wynik był pełny
   for(let d=0;d<3;d++){const r=TR.res[d];if(r&&r.Ug!=null)continue;st.dioda=d;if(!r){st.x=xEdge();recLam()}TR.pts=[];for(const I of IS)measUD(I);recUg()}st.dioda=d0;st.x=x0},
  text:()=>{const f=hFit();if(!f)return"<p>Potrzebne są wyniki co najmniej dwóch diod.</p>";const h=f.a*1.602e-19/2.998e8;return`<p>Z warunku</p>$$eU_g=\\dfrac{hc}{\\lambda_g}$$<p>wynika, że $U_g$ jest proporcjonalne do $1/\\lambda_g$, a nachylenie prostej to $hc/e$.</p><span class="tres">$\\dfrac{hc}{e} = ${FM(f.a*1e6,3)}\\ \\mathrm{V\\,\\mu m}$</span><span class="tres">$h = ${FM(h*1e34,2)}\\cdot10^{-34}\\ \\mathrm{J\\,s}$</span><p>Wartość tablicowa: $6{,}63\\cdot10^{-34}\\ \\mathrm{J\\,s}$.</p>`}},
]};
LAB.defineTask({id:"of56-2-led-cd",hasTimeScale:false,tour:TOURDEF,
 meta:{kicker:"LVI OF · II etap · 2006/07",title:"Diody LED, płyta CD i stała Plancka",desc:"Trzy diody, płyta CD jako siatka dyfrakcyjna, zasilacz, opornik 460 Ω, woltomierz. Wyznacz granice widm diod i stałą Plancka."},
 task:{"sprzet": ["trzy diody LED: czerwona, zielona, niebieska", "płyta CD — odstęp ścieżek $d = 1{,}55 \\pm 0{,}05\\ \\mu\\mathrm{m}$", "zasilacz o regulowanym napięciu", "woltomierz", "opornik $460\\ \\Omega$", "przewody z zaciskami (krokodylkami)", "linijka", "statyw", "papierowa taśma klejąca", "papier milimetrowy"], "zadania": [["A)", "Wyznacz $\\lambda_g$ każdej diody dla kilku prądów z zakresu $3\\text{–}10\\ \\mathrm{mA}$."], ["B)", "Wyznacz stałą Plancka $h$."]], "dane": ["$c = 2{,}998\\cdot10^{8}\\ \\mathrm{m/s}$, $\\ e = 1{,}602\\cdot10^{-19}\\ \\mathrm{C}$", "Powyżej $3\\ \\mathrm{mA}$ napięcie na złączu jest stałe; wzrost napięcia na diodzie wynika ze stałego oporu doprowadzeń."]},
 hints:["Gdy znacznik jest pod diodą, widzisz jej lustrzane odbicie (rząd zerowy). Przesuwaj płytę — w odległości $x$ pojawi się barwny obraz pierwszego rzędu.", "Warunek siatki dla światła biegnącego pionowo do oka: $d\\sin\\alpha = \\lambda$, gdzie $\\sin\\alpha = \\dfrac{x}{\\sqrt{x^2+H^2}}$.", "Prąd: $I = U_R / 460\\ \\Omega$. Napięcie $U_g$ wyznacz z ekstrapolacji $U_D(I)$ do $I = 0$, potem wykreśl $U_g$ od $1/\\lambda_g$ — nachylenie prostej to $hc/e$."],
 params:{lpR:{min:628,max:640},lpG:{min:562,max:572},lpB:{min:462,max:474},dugR:{min:0.0,max:0.07},dugG:{min:0.0,max:0.07},dugB:{min:0.0,max:0.07},rsf:{min:0.85,max:1.15}},
 scene:{table:TB,draw,light:V(0.3,-0.5,1),shadowOn:[{area:[V(-0.06,0.12,0),V(0.06,0.12,0),V(0.06,0.22,0),V(-0.06,0.22,0)],z:0.01}]},   // wierzch podstawy statywu
 views:[   // skróty: cały układ + kluczowe miejsca pomiaru; widoki z track podążają za płytą
  {label:"Cały układ",tip:"Cały układ: statyw z diodą, płyta CD, papier milimetrowy, linijka, zasilacz i multimetr",cam:()=>({t:V(0.07,0.05,0.07),yaw:0.3,pitch:0.55,dist:1.15})},
  {label:"Oko",tip:"Patrzysz z góry na znacznik — tak jak w zadaniu",cam:camOko},
  {label:"Odczyt x",tip:"Papier milimetrowy przy znaczniku — odczyt położenia płyty. Widok podąża za płytą.",track:true,cam:camLin},
  {label:"Wysokość H",tip:"Linijka pionowa przy diodzie — odczyt wysokości H nad płytą",track:true,cam:camH},
  {label:"Multimetr",tip:"Wyświetlacz multimetru (napięcie na oporniku albo na diodzie)",cam:()=>({t:V(0.3,0.17,0.02),yaw:0,pitch:0.95,dist:0.3})},
  {label:"Zasilacz",tip:"Zasilacz z pokrętłem napięcia i opornik 460 Ω",cam:()=>({t:V(-0.27,0.13,0.03),yaw:-0.15,pitch:0.62,dist:0.5})}],
 // panel z boku: suwaki (Przemieszczanie) i przełączniki zamiast dolnego paska
 sliders:[{label:"Płyta CD",min:-0.05,max:0.3,step:0.0002,get:()=>st.x,set:v=>{st.x=v}},
  {label:"Wysokość diody",min:0.12,max:0.4,step:0.0005,get:()=>st.H,set:v=>{st.H=v}},
  {label:"Pokrętło U",min:0,max:12,step:0.01,get:()=>st.U,set:v=>{st.U=v}},
  {label:"Linijka",min:-0.24,max:0.3,step:0.0005,get:()=>st.linX,set:v=>{st.linX=linOK(v)}}],
 movables:[
  {id:"cd",label:"Płyta CD",hint:"przesuwaj wzdłuż znacznika",grab:()=>({p:add(cdC(),V(0.035,0.02,0.002)),r:0.02,axis:V(1,0,0),onMove:ds=>{st.x=Math.max(-0.3,Math.min(0.3,st.x+ds))}})},
  {id:"led",label:"Wysokość diody",hint:"przesuń łapę statywu",grab:()=>({p:V(0,0.17,st.H+0.03),r:0.015,axis:Z,onMove:ds=>{st.H=Math.max(0.12,Math.min(0.40,st.H+ds))}})},
  {id:"kU",label:"Pokrętło U",hint:"w prawo — więcej woltów",grab:()=>({p:S.pokretlaZasilacza(V(-0.36,0.18,0)).U,r:0.014,axis:V(1,0,0),onMove:ds=>{st.U=Math.max(0,Math.min(12,st.U+ds*20))}})},
  {id:"ruler",label:"Linijka",hint:"postawiona pionowo — do pomiaru H",grab:()=>({p:V(st.linX+0.015,0.07,0.15),r:0.015,axis:V(1,0,0),onMove:ds=>{st.linX=linOK(st.linX+ds,ds)}})}],
 actions:[
  {icon:"pencil",label:()=>"Dioda: "+DIODY[st.dioda].n,tip:"Wymień diodę w łapie statywu",run:()=>{st.dioda=(st.dioda+1)%3}},
  {icon:"thread",label:()=>"Woltomierz: "+["odłączony","na diodzie","na oporniku"][st.woltomierz],tip:"Przełóż przewody woltomierza",run:()=>{st.woltomierz=(st.woltomierz+1)%3;st.odczyt=reading()}},
  {icon:"slide",label:()=>"Zakres: "+["OFF","200 mV","2 V","20 V"][st.zak],tip:"Pokrętło multimetru",run:()=>{st.zak=(st.zak+1)%4;st.odczyt=reading()}}],
 learn(D,c,viz){const e=diode(),L=LED(),m=marker(),x=Math.abs(m.x),sa=x/Math.hypot(x,st.H),d=DIODY[st.dioda];
  viz.panel(c,[["I diody",LAB.fmt(e.I*1000,2)+" mA"],["U diody",LAB.fmt(e.UD,3)+" V"],["x, H",LAB.fmt(x*100,1)+" cm, "+LAB.fmt(st.H*100,1)+" cm"],["d·sinα (w znaczniku)",LAB.fmt(DTR*sa*1e9,0)+" nm"],
   ["szczyt widma (ukryte)",LAB.fmt(P[d.lp],0)+" nm"],["U<sub>g</sub> złącza (ukryte)",LAB.fmt(ugOf(st.dioda),2)+" V"]]);
  viz.line(c,D,L,m,"rgba(230,160,40,.9)");const E=D.camPos;viz.line(c,D,m,add(m,mul(nrm(sub(E,m)),0.08)),"rgba(30,90,168,.9)");
  viz.dim(c,D,V(0,-0.03,0),V(m.x,-0.03,0),"x = "+LAB.fmt(x*100,1)+" cm","#555");viz.dim(c,D,V(-0.03,0,0),V(-0.03,0,st.H),"H","#555")},
 init(env){P=env.P;gauss=env.gauss||gauss;window.OF56_TEST={st,P:()=>P,diode,glow,LED,marker,DTR,TR:()=>TR,recLam,xEdge}},
 update(dt){simT+=dt;const e=diode();if(e.I>0.03){st.U=Math.min(st.U,4);LAB.flash&&LAB.flash("Za duży prąd — dioda by się przepaliła! Zmniejsz napięcie.")}tD+=dt;if(tD>0.4){tD=0;st.odczyt=reading()}},
 status(){const e=diode();return e.I>0.0105?"prąd powyżej 10 mA — uważaj na diodę":""},
 getState:()=>({...st}),setState(o){Object.assign(st,o);st.linX=linOK(st.linX,0)}});
})();
