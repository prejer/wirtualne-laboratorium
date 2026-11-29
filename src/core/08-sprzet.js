// ---------- biblioteka sprzętu: jeden wygląd każdego przedmiotu dla wszystkich zadań ----------
// Użycie w zadaniu: const S=LAB.sprzet; S.linijka({...}); S.karton({...}) … (rysuje w bieżącym widoku).
// Jednostki: metry. Kierunki: d — wzdłuż przedmiotu, w — w poprzek, n — „do góry” (normalna). Szczegóły: docs/BIBLIOTEKA.md.
const SX=V(1,0,0),SY=V(0,1,0);
const sprzet={
 // Linijka z podziałką mm. o: punkt „0 cm” na krawędzi z podziałką (na powierzchni, na której leży), d: wzdłuż, w: w głąb linijki.
 // n=cross(w,d) to strona z podziałką. przezroczysta: plastik do oglądania przez nią (np. pionowa przy ołówku).
 // Linijka ma margines 6 mm za końcem skali, więc napisy 0 i L są całe. Ustawiona pionowo (d ≈ Z) stoi na końcu: zero jest przy samym końcu (bez napisu „0”) i nic nie wchodzi w stół.
 linijka({o,d=SX,w=V(0,-1,0),L=0.3,W=0.03,h=0.002,przezroczysta=false,kolor,flip=false}={}){const n=nrm(cross(w,d)),pion=Math.abs(d.z)>0.9,start=pion?0:-0.006,end=L+0.006,tm={m0:-start,m1:end-L,no0:pion,flip};
  const c=add(o,add(mul(d,(start+end)/2),add(mul(w,W/2),mul(n,h/2))));const col=kolor||(przezroczysta?"rgba(235,240,236,.42)":"#e9e7df");
  if(przezroczysta){tapeNow(add(o,mul(n,h)),d,w,L,W,{color:"rgba(250,250,244,.72)",labelUp:pion?"d":undefined,...tm})}
  else{box(c,mul(d,(end-start)/2),mul(w,W/2),mul(n,h/2),col,{amb:0.55});tapeNow(add(o,mul(n,h)),d,w,L,W,{color:"#f7f6f0",...tm})}},
 // Taśma miernicza / krawiecka (miękka, cienka). Parametry jak w linijce.
 miarka({o,d=SX,w=SY,L=1.5,W=0.016,m0=0,m1,flip=false,no0=false}={}){tapeNow(o,d,w,L,W,{m0,m1,flip,no0})},   // m0: kawałek taśmy przed zerem (cały napis „0”)
 // Tekturowy karton. c: środek podstawy (na stole), hx/hy/hz: połowy wymiarów; taśma pakowa na górze i zjazdy na ściany.
 karton({c,hx=0.15,hy=0.18,hz=0.225,kolor="#c4955f"}={}){const m=add(c,V(0,0,hz));
  box(m,mul(SX,hx),mul(SY,hy),mul(Z,hz),kolor,{amb:0.62,cols:["#c09366",kolor,kolor,kolor,"#c99c6c",kolor]});
  const t="#d2a872",o={amb:0.62,shadow:false};const z1=c.z+2*hz+0.0006,tw=0.03;
  face([V(m.x-hx-0.0006,m.y-tw,z1),V(m.x+hx+0.0006,m.y-tw,z1),V(m.x+hx+0.0006,m.y+tw,z1),V(m.x-hx-0.0006,m.y+tw,z1)],Z,"#c9a36f",o);
  for(const s of[-1,1]){const x=m.x+s*(hx+0.0006);face([V(x,m.y-tw,c.z+2*hz),V(x,m.y+tw,c.z+2*hz),V(x,m.y+tw,c.z+2*hz-0.06),V(x,m.y-tw,c.z+2*hz-0.06)].reverse(),mul(SX,s),t,o)}},
 // Kawałek taśmy klejącej przyklejony do powierzchni: c środek, n normalna powierzchni, u kierunek długości.
 tasma({c,n=Z,u=SX,dl=0.04,szer=0.026}={}){const v=nrm(cross(n,u)),p=add(c,mul(n,0.0007)),a=mul(u,dl/2),b=mul(v,szer/2);
  quadNow([sub(sub(p,a),b),sub(add(p,a),b),add(add(p,a),b),add(sub(p,a),b)],"rgba(232,230,214,.93)",4)},   // warstwa nad papierem i kartką — taśma zawsze na wierzchu, bez migotania
 // Nić: łamana przez punkty.
 nic(pts,{grubosc=0.0007,kolor="#2b2b2b"}={}){for(let i=0;i<pts.length-1;i++)line(pts[i],pts[i+1],grubosc,kolor)},
 // Ołówek sześciokątny: P koniec (z pętelką nici), tip grafit.
 olowek(P,tip,{petla=true}={}){const L=len(sub(tip,P)),u=mul(sub(tip,P),1/L);const c1=add(P,mul(u,L-0.022)),c2=add(P,mul(u,L-0.0045));
  cyl(P,c1,0.0040,"#f0bd22",{n:6,rot:0.5,seg:0.03,metal:30,spec:0.35,amb:0.5,capCol:"#e8cfa0"});
  cyl(c1,c2,0.0035,"#e6c493",{n:12,r1:0.0011,caps:false,amb:0.55});cyl(c2,tip,0.0011,"#333",{n:8,r1:0.0002,caps:false,metal:20,spec:0.4});
  if(petla){const w=nrm(cross(u,Z));const lp=[];for(let k=0;k<=10;k++){const t=k/10*2*Math.PI;lp.push(add(add(P,mul(u,0.004)),add(mul(w,0.0046*Math.cos(t)),mul(nrm(cross(u,w)),0.0046*Math.sin(t)))))}for(let k=0;k<10;k++)line(lp[k],lp[k+1],0.0007,"#2b2b2b")}},
 // Kartka (biała), leżąca poziomo: prostokąt [x0,x1]×[y0,y1] na wysokości z.
 kartka({x0,x1,y0,y1,z=0,kolor="#fbfbf7",warstwa=1}={}){quadNow([V(x0,y0,z),V(x1,y0,z),V(x1,y1,z),V(x0,y1,z)],kolor,warstwa);stripNow(V(x0,y0,z),V(x1,y0,z),0.0006,"rgba(0,0,0,.10)",warstwa+1)},
 // Papier milimetrowy: siatka 1 mm / 5 mm / 10 mm, tekstura powtarzana co 1 cm. Leży płasko na wysokości z (warstwa jak kartka).
 // Podpisy centymetrów dopisane ołówkiem na papierze milimetrowym: o — punkt zera, d — kierunek osi, r/u — prawo/góra tekstu (w płaszczyźnie kartki),
 // n — normalna kartki (strona, z której się czyta), od..do — numery (co 1 cm), sh — przesunięcie napisu od kreski (wzdłuż u)
 podpisyCm({o,d,r,u,n,od=1,do:dd,sh=0.0035}={}){for(let k=od;k<=dd;k++){const p=add(add(add(o,mul(d,k*0.01)),mul(u,sh)),mul(n,0.0003)),w=String(k).length*0.0011,h=0.0019;
  sprzet.napis([add(add(p,mul(r,-w)),mul(u,h)),add(add(p,mul(r,w)),mul(u,h)),add(add(p,mul(r,w)),mul(u,-h)),add(add(p,mul(r,-w)),mul(u,-h))],String(k),"#5d5f63")}},
 // podpisy wzdłuż dolnej i lewej krawędzi kartki leżącej na stole (czytanej od strony −y)
 papierMmPodpisy({x0,x1,y0,y1,z=0}={}){const X=V(1,0,0),Y=V(0,1,0),o=V(x0,y0,z);
  sprzet.podpisyCm({o:add(o,V(-0.0012,0.0035,0)),d:X,r:X,u:Y,n:Z,do:Math.floor((x1-x0)*100-0.3),sh:0});
  sprzet.podpisyCm({o:add(o,V(0.0045,-0.0012,0)),d:Y,r:X,u:Y,n:Z,do:Math.floor((y1-y0)*100-0.3),sh:0})},
 papierMm({x0,x1,y0,y1,z=0,warstwa=1}={}){sprzet.papierMmNa([V(x0,y0,z),V(x1,y0,z),V(x1,y1,z),V(x0,y1,z)],x1-x0,y1-y0,warstwa)},
 // Papier milimetrowy na dowolnym czworokącie (np. pasek przyklejony do deski): pts w kolejności obwodu, szer/wys w metrach.
 papierMmNa(pts,szer,wys,warstwa=1){quadNow(pts,"#fdfcf6",warstwa);texQuadNow(pts,[0,0,szer/0.01,0,szer/0.01,wys/0.01,0,wys/0.01],"papierMm",512,(g,S)=>{
   g.clearRect(0,0,S,S);const pm=S/10;for(let i=0;i<10;i++){g.fillStyle=i===0?"rgba(214,120,60,.85)":i===5?"rgba(214,120,60,.6)":"rgba(214,120,60,.32)";const w=i===0?4:i===5?2.5:1.5;
    g.fillRect(i*pm-w/2,0,w,S);g.fillRect(0,i*pm-w/2,S,w)}g.fillRect(S-2,0,2,S);g.fillRect(0,S-2,S,2)})},
 // Plastelina: spłaszczona bryłka.
 plastelina({c,r=0.012,kolor="#3f8f4f"}={}){const H=r*0.8;for(let k=0;k<4;k++){const z0=c.z+H*k/4,z1=c.z+H*(k+1)/4;const r0=r*Math.sqrt(1-Math.pow((k/4)*0.9,2)),r1=r*Math.sqrt(1-Math.pow(((k+1)/4)*0.9,2));
  cyl(V(c.x,c.y,z0),V(c.x,c.y,z1),r0,kolor,{r1,n:16,caps:k===3,amb:0.5})}},
 // Nakrętka stalowa M24 (klucz 36 mm, grubość 19 mm, otwór Ø24). c: środek, ax: oś otworu.
 nakretka(c,ax,{trzymana=false}={}){const Rc=0.0208,h=0.019,rh=0.0122;const e1=Z,e2=nrm(cross(ax,Z));const col=trzymana?"#c8b46a":"#8d949c",o={metal:28,spec:0.55,amb:0.35};
  const cor=(i,sg)=>add(c,add(mul(ax,sg*h/2),add(mul(e1,Rc*Math.cos(i*Math.PI/3+Math.PI/6)),mul(e2,Rc*Math.sin(i*Math.PI/3+Math.PI/6)))));
  const hol=(t,sg)=>add(c,add(mul(ax,sg*h/2),add(mul(e1,rh*Math.cos(t)),mul(e2,rh*Math.sin(t)))));
  for(let i=0;i<6;i++){const a0=i*Math.PI/3+Math.PI/6,a1=a0+Math.PI/3,am=(a0+a1)/2;face([cor(i,-1),cor(i+1,-1),cor(i+1,1),cor(i,1)],add(mul(e1,Math.cos(am)),mul(e2,Math.sin(am))),col,o);
   for(const sg of[-1,1]){const pts=[cor(i,sg),cor(i+1,sg),hol(a1,sg),hol(am,sg),hol(a0,sg)];face(sg>0?pts:pts.reverse(),mul(ax,sg),"#a3aab2",o)}
   for(let k=0;k<2;k++){const t0=a0+k*Math.PI/6,t1=t0+Math.PI/6,tm=(t0+t1)/2;face([hol(t0,-1),hol(t1,-1),hol(t1,1),hol(t0,1)],mul(add(mul(e1,Math.cos(tm)),mul(e2,Math.sin(tm))),-1),"#5d636a",{amb:0.5,shadow:false})}}},
 // Statyw oświetleniowy: trójnóg, kolumna teleskopowa z pokrętłem, złącze i poprzeczka wzdłuż osi Y.
 statyw({baza,H=0.6,belka=0.68,belkaY}={}){const by=belkaY??baza.y,blk="#26292e",sm={metal:14,spec:0.35},x=baza.x,y=baza.y;const hub=V(x,y,0.13);
  for(const a of[Math.PI/2,Math.PI*7/6,Math.PI*11/6]){const ft=V(x+0.22*Math.cos(a),y+0.22*Math.sin(a),0.006);   // stopy w wierzchołkach trójkąta równobocznego
  cyl(hub,ft,0.0065,blk,{n:24,...sm,caps:false});cyl(V(ft.x,ft.y,0),V(ft.x,ft.y,0.011),0.0105,"#15171a",{n:32,r1:0.0085});   // noga kończy się wewnątrz stopki
   const mid=add(hub,mul(sub(ft,hub),0.55));cyl(V(x,y,0.06),mid,0.0035,blk,{n:6,caps:false})}
  cyl(V(x,y,0.05),V(x,y,0.14),0.017,"#1c1e22",{n:24,...sm});cyl(V(x,y,0.14),V(x,y,0.40),0.0125,blk,{n:24,...sm});
  cyl(V(x,y,0.395),V(x,y,0.425),0.016,"#1c1e22",{n:24});cyl(V(x,y+0.012,0.41),V(x,y+0.04,0.41),0.004,"#1c1e22",{n:6});cyl(V(x,y+0.04,0.41),V(x,y+0.046,0.41),0.012,"#1c1e22",{n:24});
  cyl(V(x,y,0.425),V(x,y,H-0.02),0.0095,"#3a3e44",{n:24,metal:20,spec:0.4});
  box(V(x,y,H),mul(SX,0.018),mul(SY,0.024),mul(Z,0.022),"#1c1e22",sm);cyl(V(x-0.018,y,H),V(x-0.04,y,H),0.004,"#1c1e22",{n:6});cyl(V(x-0.04,y,H),V(x-0.046,y,H),0.012,"#1c1e22",{n:24});   // pokrętło jak na kolumnie
  cyl(V(x,by-belka/2,H),V(x,by+belka/2,H),0.0125,"#1a1c20",{n:28,seg:0.04,metal:18,spec:0.3,capCol:"#33373d"})},
 // Ścisk stolarski typu F na krawędzi blatu (krawędź y=0, blat z∈[−th,0]). x: położenie wzdłuż krawędzi,
 // zGora: wysokość dolnej powierzchni górnej szczęki (dociska przedmiot leżący na krawędzi).
 scisk({x,zGora=0.0186,th=0.028,sy=-0.012}={}){const by=0.034,zt=Math.max(0.026,zGora+0.0075),   // górne ramię zawsze nad dociskanym przedmiotem (nie wchodzi w klocek)
 zb=-0.064,st={metal:24,spec:0.5};
  // dolne ramię i śruba dociskowa między krawędzią blatu a oskrzynią stołu (oskrzynia zaczyna się ok. 4 cm od krawędzi) — nic nie wchodzi w drewno
  // sy: jedna oś dla górnej i dolnej śruby (domyślnie między krawędzią blatu a oskrzynią; nad dociskanym przedmiotem — jego oś)
 box(V(x,(sy-0.01+by)/2,zb),mul(SX,0.008),mul(SY,(by-sy+0.01)/2),mul(Z,0.007),"#34383e",st);cyl(V(x,sy,zb+0.007),V(x,sy,-th-0.006),0.004,"#9aa1a9",{metal:30,n:8});
  cyl(V(x,sy,-th-0.006),V(x,sy,-th),0.011,"#1f2226",{n:12});cyl(V(x,sy,zb-0.008),V(x,sy,zb-0.06),0.011,"#c2342b",{n:10,r1:0.0095});
  cyl(V(x,by,zt+0.03),V(x,by,zb-0.012),0.006,"#a7adb5",{n:8,metal:30});box(V(x,(sy-0.01+by)/2,zt+0.004),mul(SX,0.009),mul(SY,(by-sy+0.01)/2),mul(Z,0.008),"#2a2e33",st);
  cyl(V(x,sy,zt-0.004),V(x,sy,zGora),0.008,"#1f2226",{n:10})},
 // Paczka chusteczek higienicznych.
 chusteczki({c}={}){box(add(c,V(0,0,0.018)),mul(SX,0.055),mul(SY,0.03),mul(Z,0.018),"#f2f4f7",{cols:["#f2f4f7","#f2f4f7","#f2f4f7","#f2f4f7","#4a8fd6","#f2f4f7"]})},
 // Spinacz kartki (czarny klips z drucianymi uchwytami): c środek klipsa leżącego na blacie.
 klips({c}={}){box(add(c,V(0,0,0.004)),mul(SX,0.012),mul(SY,0.016),mul(Z,0.004),"#22252a",{metal:20,spec:0.3});const o={n:5,metal:40},k="#b9bfc6",x=c.x,y=c.y;
  cyl(V(x+0.008,y-0.012,0.008),V(x+0.026,y-0.012,0.012),0.0008,k,o);cyl(V(x+0.008,y+0.012,0.008),V(x+0.026,y+0.012,0.012),0.0008,k,o);cyl(V(x+0.026,y-0.012,0.012),V(x+0.026,y+0.012,0.012),0.0008,k,o)}
};
