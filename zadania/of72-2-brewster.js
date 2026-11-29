/* LXXII OF, II etap (2022/23) — Kąt Brewstera dla krzemu.
   Pionowa płytka krzemowa (powierzchnia w płaszczyźnie y = 0) na rolce taśmy, dioda na baterii świeci poziomo, papier milimetrowy.
   Fizyka: zespolone wzory Fresnela (n + ik krzemu dla 660 i 460 nm), niespolaryzowane światło diody, polaryzator z ukrytym kątem osi.
   Odblask liczony dla RZECZYWISTEGO położenia oka (kamery); przez polaryzator — tylko gdy promień odblask→oko przechodzi przez folię. */
(()=>{const{V,add,sub,mul,dot,len,nrm,cross,Z}=LAB;const S=LAB.sprzet;let P={},gauss=()=>0;
const TB={x0:-0.5,x1:0.5,y0:-0.4,y1:0.3},H0=0.026,WH=0.015,DPOL=0.13;
const DIODY=[{n:"czerwona",kol:"#e3261c",nk:"nR",k:0.016,lam:660},{n:"niebieska",kol:"#2d6bff",nk:"nB",k:0.09,lam:460}];
const st={x:0.07,y:0.03,psi:0,dioda:0};   // tg α_B ≈ 4 dla krzemu: dioda blisko płytki (y do 4,5 cm), żeby wygaszenie x = n·y mieściło się na papierze
const LEDp=()=>V(-st.x,-st.y,H0);const C0=V(0,0,H0);
const eyeDir=()=>nrm(V(st.x,-st.y,0));                                   // kierunek odbicia od środka płytki
const polC=()=>add(C0,mul(eyeDir(),DPOL));
// --- liczby zespolone i Fresnel ---
const cx=(a,b)=>({a,b}),cadd=(p,q)=>cx(p.a+q.a,p.b+q.b),csub=(p,q)=>cx(p.a-q.a,p.b-q.b),cmul=(p,q)=>cx(p.a*q.a-p.b*q.b,p.a*q.b+p.b*q.a),
 cdiv=(p,q)=>{const d=q.a*q.a+q.b*q.b;return cx((p.a*q.a+p.b*q.b)/d,(p.b*q.a-p.a*q.b)/d)},cabs2=p=>p.a*p.a+p.b*p.b,
 csqrt=p=>{const r=Math.hypot(p.a,p.b),a=Math.sqrt((r+p.a)/2),b=Math.sign(p.b||1)*Math.sqrt(Math.max(0,(r-p.a)/2));return cx(a,b)};
function fresnel(ci){const d=DIODY[st.dioda],N=cx(P[d.nk],d.k),si2=1-ci*ci,N2=cmul(N,N),ct=csqrt(csub(cx(1,0),cdiv(cx(si2,0),N2))),Ci=cx(ci,0);
 const rs=cdiv(csub(Ci,cmul(N,ct)),cadd(Ci,cmul(N,ct))),rp=cdiv(csub(cmul(N,Ci),ct),cadd(cmul(N,Ci),ct));return{Rs:cabs2(rs),Rp:cabs2(rp)}}
// odblask widziany z punktu E
function glint(E){const L=LEDp(),M=V(L.x,-L.y,L.z),d=sub(E,M);if(Math.abs(d.y)<1e-9||M.y*E.y>0)return null;const t=-M.y/d.y,Pp=add(M,mul(d,t));
 if(Math.abs(Pp.x)>WH||Math.abs(Pp.z-H0)>WH||E.y>=0)return null;const uin=nrm(sub(Pp,L)),ci=Math.abs(uin.y),F=fresnel(ci);
 // czy promień odblask→oko przechodzi przez polaryzator (prostokąt 5×3 cm prostopadły do kierunku odbicia)
 const pc=polC(),pn=eyeDir(),rd=nrm(sub(E,Pp)),den=dot(rd,pn);let through=false,chi=0;
 if(den>1e-6){const s=dot(sub(pc,Pp),pn)/den;if(s>0&&s<len(sub(E,Pp))){const q=add(Pp,mul(rd,s)),h=nrm(cross(Z,pn)),r=sub(q,pc),u=dot(r,h),v=r.z;
   const c=Math.cos(st.psi),sn=Math.sin(st.psi),lu=u*c+v*sn,lv=-u*sn+v*c;if(Math.abs(lu)<0.025&&Math.abs(lv)<0.015)through=true}}
 const axis=st.psi+P.beta*Math.PI/180;chi=axis-Math.PI/2;                 // kąt osi przepuszczania od kierunku s (pionowego)
 const I=through?(F.Rs*Math.cos(chi)**2+F.Rp*Math.sin(chi)**2)/2*(1-P.leak)+P.leak*(F.Rs+F.Rp)/2:(F.Rs+F.Rp)/2;   // światło diody niespolaryzowane: po połowie drgań s i p
 return{Pp,I,F,through,ang:Math.acos(ci)}}
function draw(D){const d=DIODY[st.dioda],L=LEDp(),dir=nrm(sub(C0,L));
 S.papierMm({x0:-0.23,x1:0.23,y0:-0.22,y1:0.0});
 // rolka taśmy z płytką krzemową
 D.cyl(V(0,0.032,0),V(0,0.032,0.019),0.032,"#e9e3cf",{n:28,amb:0.6,spec:0.3,capCol:"#ece6d2"});D.cyl(V(0,0.032,0.0192),V(0,0.032,0.0194),0.019,"#b98f5e",{n:24,amb:0.6,shadow:false});
 D.box(V(0,-0.0005,H0),V(WH,0,0),V(0,0.0005,0),V(0,0,WH),"#2a3340",{metal:70,spec:0.95,amb:0.25,cols:["#9aa3ad","#9aa3ad","#9aa3ad","#3b4656","#9aa3ad","#9aa3ad"]});
 // dioda przyklejona do baterii, świeci poziomo w stronę płytki
 const bc=add(L,mul(dir,-0.035)),side=nrm(cross(Z,dir));D.box(V(bc.x,bc.y,0.011),mul(dir,0.031),mul(side,0.0325),V(0,0,0.011),"#d23a2a",{amb:0.5,spec:0.3,cols:["#d23a2a","#d23a2a","#d23a2a","#d23a2a","#c0392b","#d23a2a"]});
 S.tasma({c:V(bc.x+dir.x*0.02,bc.y+dir.y*0.02,0.0222),n:Z,u:dir,dl:0.03,szer:0.02});
 // bateria płaska: blaszki na wierzchu; plus → opornik zabezpieczający → nóżka diody, minus → przewód → druga nóżka
 const at=(f,sd,z)=>V(bc.x+dir.x*f+side.x*sd,bc.y+dir.y*f+side.y*sd,z),bl=[at(-0.022,0.012,0.0224),at(-0.022,-0.012,0.0224)];
 for(const q of bl)D.box(q,mul(dir,0.0035),mul(side,0.0045),V(0,0,0.0004),"#c9a64a",{metal:60,spec:0.7});
 const l1=add(add(L,mul(dir,-0.009)),mul(side,0.0013)),l2=add(add(L,mul(dir,-0.009)),mul(side,-0.0013)),z0=0.0226;
 for(const q of[l1,l2])D.cyl(q,V(q.x,q.y,z0),0.00035,"#c9ced4",{n:5,metal:40,caps:false});
 S.opornik({a:V(bl[0].x,bl[0].y,z0),b:at(-0.004,0.004,z0),h:0.003,paski:["#f2d21b","#7d3fbf","#7a4a1f","#c9a64a"]});
 D.cyl(at(-0.004,0.004,z0),V(l1.x,l1.y,z0),0.00035,"#c9ced4",{n:5,metal:40});
 D.cyl(V(bl[1].x,bl[1].y,z0),at(-0.006,-0.004,z0),0.0008,"#1b1d21",{n:6});D.cyl(at(-0.006,-0.004,z0),V(l2.x,l2.y,z0),0.0008,"#1b1d21",{n:6});
 const o={n:16,amb:1,spec:0.5,alpha:0.9};D.cyl(add(L,mul(dir,-0.009)),add(L,mul(dir,-0.0035)),0.0025,d.kol,o);D.cyl(add(L,mul(dir,-0.0035)),L,0.0025,d.kol,{...o,r1:0.0008});
 D.cyl(add(L,mul(dir,-0.006)),add(L,mul(dir,0.01)),0.007,d.kol,{n:16,r1:0.002,alpha:0.2,amb:1,shadow:false,caps:false});
 // odblask (dla bieżącego położenia oka)
 // polaryzator trzymany na linii odbicia
 const pc=polC(),pn=eyeDir(),h=nrm(cross(Z,pn)),c=Math.cos(st.psi),sn=Math.sin(st.psi),eu=add(mul(h,c),mul(Z,sn)),ev=add(mul(h,-sn),mul(Z,c));
 const pp=(u,v)=>add(pc,add(mul(eu,u),mul(ev,v)));D.quadNow([pp(-0.025,-0.015),pp(0.025,-0.015),pp(0.025,0.015),pp(-0.025,0.015)],"rgba(55,58,64,.5)");
 for(const[a,b]of[[[-0.025,-0.015],[0.025,-0.015]],[[0.025,-0.015],[0.025,0.015]],[[0.025,0.015],[-0.025,0.015]],[[-0.025,0.015],[-0.025,-0.015]]])D.lineNow(pp(...a),pp(...b),0.0005,"#2a2d33");
 // (rysowany po polaryzatorze: przyciemnienie przez folię jest już w liczonej jasności I)
 // odblask: mała, jasna plamka na płytce z miękką poświatą (kilka nakładających się półprzezroczystych kół — jasny środek, łagodne brzegi).
 // Jasność rysujemy w skali logarytmicznej (jak widzi oko) względem odblasku bez polaryzatora — cały zakres od 100% do wygaszenia jest rozróżnialny.
 const g=glint(D.camPos);if(g){const cam=D.camPos,f=nrm(sub(cam,g.Pp)),h=nrm(cross(Z,f)),v=cross(f,h),rel=g.I/((g.F.Rs+g.F.Rp)/2),vis=Math.max(0,Math.min(1,(Math.log10(Math.max(rel,1e-5))+2.4)/2.4));   // względem odblasku bez polaryzatora: 100% → 1, 10% → 0,58, 1% → 0,17, 0,4% → 0
  if(vis>0.01){const red=d.kol==="#e3261c",N=12;let Rm=0.0065,c0=add(g.Pp,mul(f,0.0006));
   // patrząc przez polaryzator: plamkę rysujemy tuż przed folią na tym samym promieniu (wygląda identycznie), żeby folia nie przyciemniała jej drugi raz
   if(g.through){const pn=eyeDir(),dd=dot(sub(cam,g.Pp),pn);if(Math.abs(dd)>1e-6){const t=dot(sub(polC(),g.Pp),pn)/dd,L0=len(sub(cam,g.Pp)),q=add(g.Pp,mul(sub(cam,g.Pp),t)),q2=add(q,mul(f,0.002)),k2=len(sub(cam,q2))/L0;if(t>0&&t<1){c0=q2;Rm*=k2}}}
   for(let k=N;k>=1;k--){const r=Rm*(k/N)**1.6,w=(1-k/N)*vis,col=red?[255,Math.round(60+180*w),Math.round(45+170*w)]:[Math.round(70+170*w),Math.round(130+110*w),255],pts=[];
    for(let i2=0;i2<18;i2++){const t=i2/18*2*Math.PI;pts.push(add(c0,add(mul(h,r*Math.cos(t)),mul(v,r*Math.sin(t)))))}D.quadNow(pts,`rgba(${col.join(",")},${(vis*vis*0.3+vis*0.06).toFixed(3)})`)}}}
 // kartka papieru milimetrowego obok polaryzatora (w jego płaszczyźnie) — odniesienie poziomu/pionu do pomiaru kąta krawędzi
 // kartka papieru milimetrowego obok polaryzatora: zagięta w literę L, stoi na stole (odniesienie poziomu i pionu do pomiaru nachylenia krawędzi)
 const bb=V(pc.x+h.x*0.06,pc.y+h.y*0.06,0),W2=0.022,HH=0.05;
 const T2=0.00025,FT=0.015,pk={amb:0.75,spec:0.05};
 D.box(add(bb,V(0,0,HH/2)),mul(h,W2),mul(pn,T2),V(0,0,HH/2),"#fdfcf6",pk);D.box(add(bb,add(mul(pn,-FT/2),V(0,0,T2))),mul(h,W2),mul(pn,FT/2+T2),V(0,0,T2),"#fdfcf6",pk);
 S.papierMmNa([add(bb,add(mul(h,-W2),V(0,0,HH))),add(bb,add(mul(h,W2),V(0,0,HH))),add(bb,add(mul(h,W2),V(0,0,0))),add(bb,add(mul(h,-W2),V(0,0,0)))].map(q=>add(q,mul(pn,T2+0.0001))),0.044,0.05,2);
 S.papierMmNa([add(bb,add(mul(h,-W2),V(0,0,2*T2+0.0001))),add(bb,add(mul(h,W2),V(0,0,2*T2+0.0001))),add(add(bb,mul(pn,-FT)),add(mul(h,W2),V(0,0,2*T2+0.0001))),add(add(bb,mul(pn,-FT)),add(mul(h,-W2),V(0,0,2*T2+0.0001)))],0.044,FT,2)}
// ---------- przewodnik 3D ----------
const F=(v,d)=>LAB.fmt(v,d),FM=(v,d)=>F(v,d).replace(",","{,}");let simT=0;
const r1=v=>Math.round(v*10)/10;   // odczyt z papieru milimetrowego co 1 mm (w cm z jednym miejscem po przecinku); dalsze rachunki tylko z tych liczb
const camAll=()=>({t:V(-0.04,-0.06,0.015),yaw:-0.3,pitch:0.6,dist:0.55});
const EYE=0.24,eyePos=()=>add(C0,mul(eyeDir(),EYE));
const camOko=()=>{const u=eyeDir();return{t:C0,yaw:Math.atan2(u.x,-u.y),pitch:0.0,dist:EYE}};
const camTop=()=>({t:V(-st.x/2,-st.y/2-0.015,0),yaw:0,pitch:1.56,dist:Math.max(0.26,st.x*1.9+0.1)});
const camPol=()=>{const u=eyeDir(),h=nrm(cross(Z,u));return{t:add(add(polC(),mul(h,0.03)),V(0,0,-0.002)),yaw:Math.atan2(u.x,-u.y)+0.12,pitch:0.12,dist:0.13}};
// jasność odblasku widziana przez polaryzator, w % jasności bez polaryzatora (dla oka na linii odbicia)
function jasnosc(){const g=glint(eyePos());if(!g)return null;return 100*g.I/((g.F.Rs+g.F.Rp)/2)}
// kąt najmniejszego odbicia fali p (dla krzemu n + ik minimum Rp leży tuż przy arctg n)
function alfaB(){let lo=1.2,hi=1.5608;for(let k=0;k<60;k++){const a=(lo+hi)/2,e=1e-5,f=x=>fresnel(Math.cos(x)).Rp;f(a+e)<f(a-e)?lo=a:hi=a}return(lo+hi)/2}
const X0=()=>xB(0.03)*0.7;   // położenie startowe kroków 4–5: wyraźnie przed kątem Brewstera
const psiB=()=>-P.beta*Math.PI/180;   // polaryzator wygasza odblask, gdy jego oś jest pozioma, czyli dłuższa krawędź nachylona o β
let lastPos="";const TR={ph:"wstep",d:0,pts:[[],[]],n:[null,null],ab:null,anim:null};
function animTo(o,dur){TR.anim={t0:simT,d:dur,a:{x:st.x,y:st.y,psi:st.psi},b:{...{x:st.x,y:st.y,psi:st.psi},...o}}}
function animStep(){const A=TR.anim;if(!A)return true;if(TR.follow&&LAB.camSet)LAB.camSet(TR.follow());const u=Math.min(1,(simT-A.t0)/A.d),e=u<0.5?2*u*u:1-2*(1-u)**2;for(const k of["x","y","psi"])st[k]=A.a[k]+(A.b[k]-A.a[k])*e;if(u>=1){TR.anim=null;return true}return false}
// położenie wygaszenia, jakie znajduje uczeń: prawdziwe x z dokładnością ~1,5 mm (trudno trafić środek płytki)
const xB=y=>y*Math.tan(alfaB());
function rec(){const xc=r1(st.x*100),yc=r1(st.y*100);const row={xc,yc,n:xc/yc};TR.pts[st.dioda].push(row);return row}
const fit=P2=>{const n=P2.length;if(n<2)return null;const mx=P2.reduce((s,p)=>s+p[0],0)/n,my=P2.reduce((s,p)=>s+p[1],0)/n;let a=0,b=0;for(const[x,y]of P2){a+=(x-mx)*(y-my);b+=(x-mx)**2}const k=a/b;return{a:k,b:my-k*mx}};
const nFit=d=>{const f=fit(TR.pts[d].map(r=>[r.yc,r.xc]));return f?f.a:null};
const YS=[0.015,0.02,0.025,0.03,0.035,0.04];
// seria: dla każdej odległości y od płytki (1) ustawiamy diodę bliżej płytki niż trzeba, (2) przesuwamy ją wzdłuż płytki, aż odblask przez polaryzator zgaśnie, (3) odczytujemy x i y
function seria(){return{start(){TR.pts[st.dioda]=[];TR.seq={i:0,t:simT-1,ph:0}},tick(){const S=TR.seq;if(S.i>=YS.length){TR.n[st.dioda]=nFit(st.dioda);TR.seq=null;return true}
 if(S.ph===0&&simT-S.t>0.5){animTo({y:YS[S.i],x:xB(YS[S.i])*0.72},0.8);S.ph=1}
 else if(S.ph===1&&animStep()){animTo({x:xB(YS[S.i])+gauss()*0.0015},1.8);S.ph=2}
 else if(S.ph===2&&animStep()){rec();S.i++;S.ph=0;S.t=simT}return false}}}
const seriaTxt=()=>{const S=TR.seq;if(!S)return"";const i=Math.min(S.i+1,YS.length);return`<span class="tres">pomiar ${i} z ${YS.length}: ${S.ph===1?"nowa odległość od płytki":S.ph===2?"szukam wygaszenia — "+jasTxt():"odczyt x i y"}</span>`};
function showXY(D,c,viz){const L=LEDp(),q=V(L.x,L.y,0);viz.line(c,D,V(-0.03,0,0.0008),V(0.03,0,0.0008),"#1f3d63");viz.ring(c,D,V(0,0,0.0008),"środek płytki","#1f3d63",8);
 viz.dim(c,D,V(L.x,0.003,0.001),V(0,0.003,0.001),"x = "+F(r1(st.x*100),1)+" cm","#c8372d");viz.dim(c,D,V(L.x-0.004,L.y,0.001),V(L.x-0.004,0,0.001),"y = "+F(r1(st.y*100),1)+" cm","#c8372d");viz.ring(c,D,q,"dioda","#c8372d",8)}
function showRays(D,c,viz){const L=LEDp(),Rf=add(C0,mul(eyeDir(),0.12)),a=Math.atan2(st.x,st.y);viz.line(c,D,L,C0,"rgba(230,120,40,.95)");viz.line(c,D,C0,Rf,"rgba(230,120,40,.95)");
 viz.line(c,D,C0,add(C0,V(0,-0.075,0)),"#555",true);viz.ring(c,D,add(C0,V(0,-0.075,0)),"normalna","#555",3);
 viz.arc(c,D,C0,V(0,-1,0),V(-1,0,0),a,0.022,"α","#c8372d");viz.arc(c,D,C0,V(0,-1,0),V(1,0,0),a,0.018,"α","#c8372d");
 const q=V(L.x,L.y,H0);viz.dim(c,D,V(L.x,-0.004,H0),V(0,-0.004,H0),"x","#1f3d63");viz.dim(c,D,q,V(L.x,0,H0),"y","#1f3d63");viz.ring(c,D,polC(),"polaryzator","#1f3d63",14)}
function showPol(D,c,viz){const pc=polC(),pn=eyeDir(),h=nrm(cross(Z,pn)),cs=Math.cos(st.psi),sn=Math.sin(st.psi),eu=add(mul(h,cs),mul(Z,sn)),ev=add(mul(h,-sn),mul(Z,cs)),pp=(u,v)=>add(add(pc,mul(pn,0.002)),add(mul(eu,u),mul(ev,v)));
 const A=pp(-0.025,-0.015),B=pp(0.025,-0.015),C=V(B.x,B.y,A.z),ab=TR.ab;viz.line(c,D,A,B,"#c8372d");viz.dim(c,D,A,C,"a"+(ab?" = "+ab.a+" mm":""),"#1f3d63");viz.dim(c,D,C,B,"b"+(ab?" = "+ab.b+" mm":""),"#1f3d63")}
function recAB(){const L=50,a=Math.round(L*Math.cos(st.psi)),b=Math.round(L*Math.abs(Math.sin(st.psi)));TR.ab={a,b,beta:Math.atan(b/a)*180/Math.PI};return TR.ab}
const jasTxt=()=>{const j=jasnosc();return j==null?"odblask poza płytką":`jasność odblasku: ${F(j,j<10?1:0)}% jasności bez polaryzatora`};
const TOURDEF={exit(){TR.anim=null;TR.follow=null},
 snap:()=>({st:{...st},TR:{ph:TR.ph,pts:TR.pts.map(a=>a.slice()),n:TR.n.slice(),ab:TR.ab}}),restore(o){Object.assign(st,o.st);Object.assign(TR,o.TR);TR.anim=null;TR.seq=null;TR.follow=null},
 table:{cols:()=>TR.ph==="beta"||TR.ph==="wyn"?["","czerwona","niebieska"]:["$y$ [cm]","$x$ [cm]","$x/y$"],
  rows:()=>TR.ph==="beta"||TR.ph==="wyn"?[["$n$",TR.n[0]!=null?F(TR.n[0],2):"—",TR.n[1]!=null?F(TR.n[1],2):"—"],["pomiarów",String(TR.pts[0].length),String(TR.pts[1].length)]]:TR.pts[st.dioda].map(r=>[F(r.yc,1),F(r.xc,1),F(r.n,2)])},
 plot:()=>{if(TR.ph==="beta"||TR.ph==="wyn")return null;const P2=TR.pts[st.dioda].map(r=>[r.yc,r.xc]);return{pts:P2,fit:fit(P2),xl:"odległość od płytki y [cm]",yl:"odległość wzdłuż płytki x [cm]"}},
 steps:[
 {title:"Układ pomiarowy",cam:camAll,enter(){TR.follow=null;TR.ph="wstep";TR.pts=[[],[]];TR.n=[null,null];TR.ab=null;st.dioda=0;st.y=0.03;st.x=0.09;st.psi=0},
  pokaz(D,c,viz){viz.ring(c,D,C0,"płytka krzemowa","#1f3d63",12);viz.ring(c,D,LEDp(),"dioda na baterii","#1f3d63",12);viz.ring(c,D,polC(),"polaryzator","#1f3d63",14);viz.ring(c,D,V(-0.15,-0.14,0),"papier milimetrowy","#1f3d63",10)},
  text:`<p>Płytka krzemowa jest przyklejona do rolki taśmy, więc stoi pionowo. Dioda przyklejona do baterii świeci poziomo na płytkę, na tej samej wysokości.</p><p>Patrzymy nisko nad stołem na odblask diody w płytce — przez polaryzator.</p>`},
 {title:"Płytka równolegle do linii papieru",cam:()=>({t:V(0,-0.03,0),yaw:0,pitch:1.56,dist:0.2}),
  pokaz(D,c,viz){viz.line(c,D,V(-0.05,0,0.0008),V(0.05,0,0.0008),"#c8372d");viz.ring(c,D,V(0,0,0.0008),"środek płytki: tu x = 0","#1f3d63",8)},
  text:`<p>Powierzchnię płytki ustawiamy wzdłuż linii papieru milimetrowego. Sprawdzamy to w odbiciu: linie papieru widziane w płytce muszą być równoległe do linii widzianych bezpośrednio.</p><p>Wtedy odległości $x$ (wzdłuż płytki, od jej środka) i $y$ (od płytki) odczytamy wprost z kratki.</p>`},
 {title:"Kąt Brewstera",cam:()=>({t:V(-0.04,-0.025,0.01),yaw:0,pitch:1.35,dist:0.36}),pokaz:showRays,
  text:()=>`<p>Pod kątem Brewstera promień odbity i załamany są prostopadłe: $\\alpha+\\beta=90^\\circ$. Z prawa Snella $\\sin\\alpha=n\\sin\\beta=n\\cos\\alpha$, więc</p>$$n=\\operatorname{tg}\\alpha=\\frac{x}{y}$$<p>Światło odbite pod tym kątem drga tylko równolegle do płytki, czyli pionowo. Polaryzator z poziomą osią całkowicie je wygasi.</p>`},
 {title:"Obracamy polaryzator",cam:camOko,enter(){TR.follow=camOko;TR.ph="czer";st.dioda=0;st.y=0.03;st.x=X0();st.psi=0},
  ruch:{label:"Obróć polaryzator",start(){st.psi=0;animTo({psi:psiB()},4)},tick:animStep},
  reka:"W widoku Oko obracaj polaryzator suwakiem „Obrót polaryzatora” (albo chwytając jego róg), aż odblask będzie najsłabszy.",
  text:()=>`<p>Dioda stoi w pobliżu kąta Brewstera, ale jeszcze nie dokładnie pod nim. Obracamy polaryzator i patrzymy na odblask w płytce: przy jednym ustawieniu wyraźnie słabnie. Całkiem zgaśnie dopiero w następnym kroku, gdy trafimy diodą w kąt Brewstera.</p><span class="tres">nachylenie krawędzi: ${F(Math.abs(st.psi)*180/Math.PI,0)}° · ${jasTxt()}</span><p>Oś polaryzatora jest wtedy pozioma. To ustawienie zostawiamy do końca pomiarów.</p><p class="twhy"><b>Dlaczego gaśnie?</b> Światło diody drga we wszystkich kierunkach. Krzem odbija jednak głównie drgania pionowe (równoległe do płytki) — pozioma składowa prawie się nie odbija, bo dioda stoi blisko kąta Brewstera. Polaryzator z poziomą osią zatrzymuje drgania pionowe, więc z odblasku zostaje niewiele.</p>`},
 {title:"Szukamy wygaszenia",cam:camOko,enter(){TR.follow=camOko;st.psi=psiB();st.y=0.03;st.x=X0()},
  ruch:{label:"Przesuń diodę",start(){st.x=X0();animTo({x:xB(0.03)+gauss()*0.0015},5)},tick:animStep},
  reka:"W widoku Oko przesuwaj suwak „Dioda wzdłuż płytki” (lewy dolny róg), aż odblask zgaśnie najmocniej. Oko i polaryzator jadą razem z diodą.",
  text:()=>`<p>Teraz przesuwamy diodę wzdłuż płytki. Głowę z polaryzatorem przesuwamy razem z nią, tak żeby odblask był stale na środku płytki. Kąt padania się zmienia, a odblask słabnie i znów się wzmacnia. Zostawiamy diodę tam, gdzie jest najciemniej — odblask ma przy tym leżeć na środku płytki.</p><span class="tres">${jasTxt()}</span><p class="twhy"><b>Dlaczego jasność się zmienia?</b> Polaryzator przepuszcza teraz tylko drgania poziome. Ile z nich krzem odbije, zależy od kąta padania: dokładnie pod kątem Brewstera — nic, a im dalej od niego (w jedną albo drugą stronę), tym więcej. Przesuwając diodę wzdłuż płytki, zmieniamy kąt padania — dlatego odblask najpierw słabnie, w jednym miejscu gaśnie, a potem znów się pojawia.</p>`},
 {title:"Odczyt $x$ i $y$",cam:camTop,pokaz:showXY,enter(){TR.follow=null;if(!TR.pts[0].length)rec()},
  reka:"Ustaw diodę sam i zapisz jej położenie.",zapis:[{label:"Zapisz $(x,\\,y)$",run(){rec()}}],
  text:()=>{const r=TR.pts[st.dioda].at(-1);return`<p>Patrzymy z góry i odczytujemy na kratce położenie czubka diody:</p><span class="tres">$x = ${FM(r.xc,1)}\\ \\mathrm{cm}\\qquad y = ${FM(r.yc,1)}\\ \\mathrm{cm}$</span>$$n=\\frac{x}{y}=\\frac{${FM(r.xc,1)}}{${FM(r.yc,1)}}=${FM(r.n,2)}$$<p>Jeden pomiar to za mało: $y$ znamy z dokładnością do 1 mm, a $x$ — do około 2 mm, bo trudno trafić odblaskiem w sam środek płytki.</p><p class="twhy"><b>Dlaczego $x/y$?</b> Kąt padania mierzymy od normalnej do płytki. Na papierze normalna biegnie wzdłuż $y$, więc w trójkącie dioda–środek płytki $\\operatorname{tg}\\alpha = x/y$.</p>`}},
 {title:"Seria: dioda czerwona",cam:camTop,pokaz:showXY,enter(){TR.follow=camTop;TR.ph="czer";st.dioda=0;st.psi=psiB()},
  ruch:{label:"Zmierz 6 położeń",...seria()},
  reka:"Zmieniaj odległość diody od płytki y, za każdym razem znajdź wygaszenie i zapisz $(x,\\,y)$. Zrób co najmniej 5 pomiarów.",
  zapis:[{label:"Zapisz $(x,\\,y)$",run(){rec();TR.n[0]=nFit(0)}}],
  text:()=>{const n=nFit(0);return`<p>Jeden punkt to za mało, więc powtarzamy pomiar dla sześciu odległości $y$ diody od płytki. Polaryzatora już nie ruszamy — jego oś zostaje pozioma.</p><p>Za każdym razem: ustawiamy diodę w nowej odległości $y$, przesuwamy ją wzdłuż płytki, aż odblask przez polaryzator zgaśnie, i odczytujemy z kratki $x$ i $y$.</p>${seriaTxt()}<p>Punkty $(y,\\,x)$ powinny leżeć na prostej przechodzącej przez zero:</p>$$x=n\\,y$$<p class="twhy"><b>Dlaczego prosta?</b> Kąt Brewstera zależy tylko od materiału i barwy światła, a nie od odległości diody. Każde wygaszenie leży więc na tej samej półprostej z punktu odbicia — im dalej od płytki ($y$), tym dalej wzdłuż niej ($x$), zawsze w tym samym stosunku $n$.</p>${n!=null&&!TR.seq?`<span class="tres">$n_\\text{czerw} = ${FM(n,2)}$</span><p>To nachylenie prostej dopasowanej do wszystkich punktów — dokładniejsze niż pojedynczy iloraz.</p>`:""}`}},
 {title:"Seria: dioda niebieska",cam:camTop,enter(){TR.follow=camTop;TR.ph="nieb";st.dioda=1;st.psi=psiB();st.y=0.03;st.x=xB(0.03)},
  ruch:{label:"Zmierz 6 położeń",...seria()},
  reka:"Zamień diodę na niebieską i powtórz serię pomiarów.",
  zapis:[{label:"Zapisz $(x,\\,y)$",run(){rec();TR.n[1]=nFit(1)}}],
  pokaz(D,c,viz){if(!TR.seq||TR.seq.i>=YS.length)showXY(D,c,viz)},
  text:()=>{const n=nFit(1);return`<p>Zamieniamy diodę na niebieską i powtarzamy całą serię. Dla krótszej fali krzem ma większy współczynnik załamania, więc kąt Brewstera jest większy — wygaszenie wypada dalej wzdłuż płytki.</p>${seriaTxt()}${n!=null&&!TR.seq?`<span class="tres">$n_\\text{nieb} = ${FM(n,2)}$</span>`:""}`}},
 {title:"Oś polaryzatora",cam:camPol,pokaz:showPol,enter(){TR.follow=null;TR.ph="beta";st.psi=psiB();recAB()},
  zapis:[{label:"Zapisz $a$ i $b$",run(){recAB()}}],reka:"Przy najmocniejszym wygaszeniu odczytaj na kratce, jak bardzo dłuższa krawędź polaryzatora jest nachylona do poziomu.",
  text:()=>{const r=TR.ab;return`<p>Przy wygaszeniu oś polaryzatora jest pozioma. Wystarczy więc zmierzyć nachylenie jego dłuższej krawędzi: na kawałku papieru milimetrowego odczytujemy przyprostokątne $a$ (poziomo) i $b$ (pionowo).</p><span class="tres">$a = ${r.a}\\ \\mathrm{mm}\\qquad b = ${r.b}\\ \\mathrm{mm}$</span>$$\\operatorname{tg}\\beta=\\frac{b}{a}=\\frac{${r.b}}{${r.a}}\\quad\\Rightarrow\\quad\\beta=${FM(r.beta,1)}^\\circ$$<p class="twhy"><b>Skąd wiemy, że oś jest pozioma?</b> Pod kątem Brewstera odbite światło drga tylko pionowo. Polaryzator wygasza je całkowicie wtedy, gdy jego oś jest do tych drgań prostopadła — czyli pozioma. Kąt między osią a dłuższą krawędzią to więc dokładnie nachylenie tej krawędzi.</p>`}},
 {title:"Wyniki",cam:camAll,enter(){TR.follow=null;TR.ph="wyn";for(const d of[0,1]){if(TR.pts[d].length<2){const s0=st.dioda;st.dioda=d;TR.pts[d]=[];for(const y of YS){st.y=y;st.x=xB(y)+gauss()*0.0015;rec()}st.dioda=s0}TR.n[d]=nFit(d)}if(!TR.ab){st.psi=psiB();recAB()}},
  text:()=>`<span class="tres">$n_\\text{czerw} = ${FM(TR.n[0],2)}\\qquad n_\\text{nieb} = ${FM(TR.n[1],2)}$</span><span class="tres">$\\beta = ${FM(TR.ab.beta,1)}^\\circ$</span><p>Dla światła niebieskiego krzem ma wyraźnie większy współczynnik załamania niż dla czerwonego — to dyspersja. Wartości z tablic: około 3,84 dla 660 nm i 4,58 dla 460 nm.</p><p>Niepewność $n$ oszacujesz z nachyleń skrajnych prostych, które jeszcze przechodzą przez większość punktów.</p>`}]};
LAB.defineTask({id:"of72-2-brewster",hasTimeScale:false,tour:TOURDEF,
 // suwaki: diodę i polaryzator ustawia się bez chwytania w scenie — w widoku Oko kamera i polaryzator jadą razem z linią odbicia, odblask zostaje na środku kadru (bez liczb: odległości odczytuje się z papieru)
 sliders:[{label:"Dioda wzdłuż płytki",min:0.01,max:0.21,step:0.0002,get:()=>st.x,set:v=>{st.x=v}},
  {label:"Dioda od płytki",min:0.01,max:0.045,step:0.0001,get:()=>st.y,set:v=>{st.y=v}},
  {label:"Obrót polaryzatora",min:-Math.PI/2,max:Math.PI/2,step:0.002,get:()=>Math.atan2(Math.sin(2*st.psi),Math.cos(2*st.psi))/2,set:v=>{st.psi=v}}],
 meta:{kicker:"LXXII OF · II etap · 2022/23",title:"Kąt Brewstera dla krzemu",desc:"Płytka krzemowa, polaryzator, diody czerwona i niebieska, papier milimetrowy. Wyznacz n krzemu i oś polaryzatora."},
 task:{"wstep": "Gdy światło pada pod kątem Brewstera $\\alpha_B$, wiązka odbita drga tylko w jednej płaszczyźnie — równolegle do powierzchni płytki — a kierunki wiązki odbitej i załamanej tworzą kąt prosty.", "wzor": "\\operatorname{tg}\\alpha_B = n", "sprzet": ["płytka krzemowa o płaskiej powierzchni (przyklejona do rolki taśmy)", "polaryzator liniowy", "czerwona i niebieska dioda LED z opornikami zabezpieczającymi", "bateria i przewody połączeniowe", "papier milimetrowy", "rolka taśmy klejącej", "nożyczki"], "zadania": [["A)", "Ustal, pod jakim kątem do dłuższego boku polaryzatora leży jego oś polaryzacji."], ["B)", "Zmierz współczynnik załamania krzemu osobno dla czerwonej i dla niebieskiej diody."]]},
 hints:["Pod kątem Brewstera $n = \\operatorname{tg}\\alpha$.", "Płytka stoi równolegle do linii papieru, więc $\\operatorname{tg}\\alpha = x/y$: $x$ — odległość diody wzdłuż płytki od punktu odbicia, $y$ — odległość od płytki. Zrób kilka par $(x, y)$ i dopasuj prostą $x = n\\,y$.", "Gdy odblask zgaśnie, światło odbite jest spolaryzowane pionowo, więc oś polaryzatora jest pozioma. Zmierz nachylenie jego dłuższej krawędzi do poziomu."],
 params:{nR:{min:3.78,max:3.90},nB:{min:4.45,max:4.70},beta:{min:25,max:31},leak:{min:0.002,max:0.006}},
 scene:{table:TB,draw,light:V(0.3,-0.55,1)},
 views:[   // skróty: cały układ + kluczowe miejsca; Oko, Papier i Polaryzator podążają za diodą (polaryzator i oko są zawsze na linii odbicia)
  {label:"Cały układ",tip:"Płytka krzemowa na rolce taśmy, dioda na baterii, polaryzator i papier milimetrowy",cam:camAll},
  {label:"Oko",tip:"Patrzysz przez polaryzator na odblask diody w płytce — tak jak w zadaniu. Widok podąża za linią odbicia.",track:"full",cam:camOko},
  {label:"Papier (x, y)",tip:"Widok z góry: odczyt położenia diody x i y na papierze milimetrowym. Widok podąża za diodą.",track:true,cam:camTop},
  {label:"Polaryzator",tip:"Zbliżenie polaryzatora i kartki z kratką — do odczytu nachylenia jego dłuższej krawędzi (część A zadania)",track:"full",cam:camPol}],
 movables:[
  {id:"dx",label:"Dioda wzdłuż płytki",hint:"zmienia x",grab:()=>({p:add(LEDp(),V(0,0,0.012)),r:0.012,axis:V(-1,0,0),onMove:ds=>{st.x=Math.max(0.01,Math.min(0.21,st.x+ds))}})},
  {id:"dy",label:"Dioda od płytki",hint:"zmienia y",grab:()=>({p:add(LEDp(),V(0,-0.03,0.0)),r:0.012,axis:V(0,-1,0),onMove:ds=>{st.y=Math.max(0.01,Math.min(0.045,st.y+ds))}})},
  // polaryzator obraca się „po okręgu” wokół swojego środka (przeciągnij róg dookoła) — bez ograniczenia kąta
  {id:"pol",label:"Obrót polaryzatora",hint:"przeciągnij dookoła",grab:()=>{const pc=polC(),pn=eyeDir(),h=nrm(cross(Z,pn)),c=Math.cos(st.psi),sn=Math.sin(st.psi),eu=add(mul(h,c),mul(Z,sn)),ev=add(mul(h,-sn),mul(Z,c));
   return{p:add(pc,add(mul(eu,0.025),mul(ev,0.015))),r:0.012,axis:add(mul(eu,-0.5),ev),rot:{c:pc,n:pn},onMove:d=>{st.psi=Math.atan2(Math.sin(st.psi+d),Math.cos(st.psi+d))}}}}],
 actions:[{icon:"pencil",label:()=>"Dioda: "+DIODY[st.dioda].n,tip:"Zamień diodę",run:()=>{st.dioda=(st.dioda+1)%2}}],
 learn(D,c,viz){const g=glint(D.camPos),L=LEDp(),d=DIODY[st.dioda],nB=P[d.nk],aB=Math.atan(nB);
  viz.panel(c,[["tg α = x/y",LAB.fmt(st.x/st.y,3)],["α",LAB.fmt(Math.atan2(st.x,st.y)*180/Math.PI,1)+"°"],["kąt Brewstera (ukryte)",LAB.fmt(aB*180/Math.PI,1)+"°  (n = "+LAB.fmt(nB,2)+")"],
   ["R<sub>s</sub>, R<sub>p</sub>",g?LAB.fmt(g.F.Rs,3)+", "+LAB.fmt(g.F.Rp,4):"—"],["oś polaryzatora od krawędzi (ukryte)",LAB.fmt(P.beta,1)+"°"],["odblask widoczny",g?(g.through?"przez polaryzator":"bez polaryzatora"):"nie"]]);
  const R=add(C0,mul(eyeDir(),0.11));viz.line(c,D,L,C0,"rgba(230,120,40,.9)");viz.line(c,D,C0,R,"rgba(230,120,40,.9)");viz.line(c,D,C0,add(C0,V(0,-0.06,0)),"#777",true);
  if(g){const s=0.012*Math.sqrt(g.F.Rs),p=0.012*Math.sqrt(g.F.Rp)*4,m=add(C0,mul(eyeDir(),0.06)),h=nrm(cross(Z,eyeDir()));viz.arrow(c,D,m,V(0,0,s),"#8e44ad","E_s");viz.arrow(c,D,m,mul(h,p),"#16a085","E_p ×4")}
  viz.dim(c,D,V(-st.x,-0.002,0),V(0,-0.002,0),"x","#555");viz.dim(c,D,V(-st.x,-st.y,0),V(-st.x,0,0),"y","#555")},
 init(env){P=env.P;gauss=env.gauss||gauss;window.OF72_TEST={st,P:()=>P,glint,fresnel,eyeDir,C0,polC,TR:()=>TR,rec,nFit,recAB,xB,alfaB,jasnosc,psiB}},
 update(dt){simT+=dt;
  // w przewodniku: gdy uczeń sam przesuwa diodę (suwak lub chwyt), oko z polaryzatorem jedzie razem z nią — kamera podąża tylko przy zmianie położenia, więc można też obracać widok
  const k=st.x.toFixed(5)+","+st.y.toFixed(5);if(k!==lastPos){if(TR.follow&&!TR.anim&&lastPos&&LAB.camSet)LAB.camSet(TR.follow());lastPos=k}},status(){return""},getState:()=>({...st}),setState(o){Object.assign(st,o)}});
})();
