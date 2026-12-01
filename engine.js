/* LaboClass — silnik (plik generowany: `python3 build.py` skleja src/core/*.js).
   Nie edytuj engine.js ręcznie — edytuj moduły w src/core/. Kontrakt zadania: src/ZADANIA.md. */
"use strict";
const LAB=(()=>{
// ---------- wektory ----------
const V=(x,y,z)=>({x,y,z}),add=(a,b)=>V(a.x+b.x,a.y+b.y,a.z+b.z),sub=(a,b)=>V(a.x-b.x,a.y-b.y,a.z-b.z),mul=(a,k)=>V(a.x*k,a.y*k,a.z*k),
 dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z,cross=(a,b)=>V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x),len=a=>Math.sqrt(dot(a,a)),nrm=a=>mul(a,1/(len(a)||1)),lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
const Z=V(0,0,1);
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=v=>parseFloat(String(v).replace(",","."));
const fmt=(v,d)=>(isFinite(v)?v.toFixed(Math.max(0,d)):"—").replace(".",",");
const route=(()=>{const m=location.hash.match(/^#([a-z0-9-]+)(?:\/(\d+))?$/);return m?{id:m[1],z:m[2]}:null})();
let seed=0;
let noiseR=Math.random;function gauss(){let a=0;for(let i=0;i<6;i++)a+=noiseR();return(a-3)/0.7071}

let T=null; // znormalizowana konfiguracja aktywnego zadania

// ---------- render 3D (WebGL2 z buforem głębokości) ----------
// Każdy piksel pokazuje to, co naprawdę jest najbliżej kamery — bez sortowania malarskiego i bez „przenikania”.
// Zadanie rysuje przez API D (bryły, ściany, linie, paski, taśmy z podziałką). Napisy, strzałki Nauki, uchwyty
// i ramka Lupy idą na przezroczystą warstwę 2D nad sceną (#cv), w tych samych współrzędnych ekranu (P2).
const cv=$("cv"),ctx=cv.getContext("2d");let SW=300,SH=300,dpr=1;
// WebGL2, a gdy niedostępny (np. przeglądarki wbudowane w aplikacje, stare GPU) — WebGL1; shadery w GLSL ES 1.00 działają w obu.
// Utrata kontekstu GPU (na tabletach przy braku pamięci lub restarcie sterownika): czekamy na przywrócenie,
// a jeśli nie nadchodzi — tworzymy nowe płótno i nowy kontekst. Scena wraca sama, bez odświeżania strony.
let LQ=false;try{LQ=localStorage.getItem("lab-quality")==="low"}catch(e){}   // lżejsza grafika: mniej pikseli, bez wygładzania i cieni, mniejsze tekstury
const GLOPT={antialias:!LQ,stencil:true,depth:true,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:false};
let glc=null,gl=null,glLost=false,glRetry=0;const GLSTAT={lost:0,remade:0,frames:0,err:""};
addEventListener("error",e=>{GLSTAT.err=(e.message||"")+" @"+(e.lineno||"")});
const getCtx=c=>c.getContext("webgl2",GLOPT)||c.getContext("webgl",GLOPT)||c.getContext("experimental-webgl",GLOPT)||c.getContext("webgl",{stencil:true})||c.getContext("webgl");
function watch(c){c.addEventListener("webglcontextlost",e=>{e.preventDefault();if(c!==glc)return;glLost=true;GLSTAT.lost++;clearTimeout(glRetry);glRetry=setTimeout(newContext,1500)});
 c.addEventListener("webglcontextrestored",()=>{if(c!==glc)return;clearTimeout(glRetry);initGL();glLost=false;forceRedraw();flash("Grafika 3D wróciła.")})}
function makeGL(){glc=document.createElement("canvas");glc.id="glc";cv.parentNode.insertBefore(glc,cv);gl=getCtx(glc);if(gl)watch(glc);return!!gl}
// przeglądarka nie oddała grafiki — próbujemy na nowym płótnie; stare zostaje, dopóki nowe nie zadziała (ponawiamy co 2 s)
function newContext(){if(!glLost)return;const c=document.createElement("canvas");c.id="glc";const g=getCtx(c);
 if(!g){GLSTAT.retry=(GLSTAT.retry||0)+1;glRetry=setTimeout(newContext,2000);return}
 glc.remove();glc=c;gl=g;cv.parentNode.insertBefore(glc,cv);watch(glc);GLSTAT.remade++;initGL();glLost=false;resize();forceRedraw();flash("Grafika 3D została odświeżona.")}
makeGL();
if(!gl){const m=document.createElement("div");m.id="noGL";m.style.cssText="position:absolute;inset:0;display:grid;place-items:center;font:600 16px system-ui;color:#333";m.textContent="Ta przeglądarka nie udostępnia grafiki 3D (WebGL). Otwórz laboratorium w Chrome, Firefoksie albo Safari.";cv.parentNode.appendChild(m)}
const cam={t:V(0,0,0.2),yaw:0,pitch:0.3,dist:1.5};let camAnim=null;
// aktywny skrót widoku (przycisk w górnym pasku); widok z track:true podąża za ruchomym celem, dopóki użytkownik sam nie ruszy kamerą
let CAMVIEW=null;function viewOff(){if(!CAMVIEW)return;CAMVIEW=null;document.querySelectorAll("#views .pill").forEach(b=>b.classList.remove("on"))}
let VW,VH,VX,VY,CB,isPip=false,PIPINFO=null;
// gdpr: rozdzielczość sceny 3D — ograniczona (MSAA + bufor głębokości przy pełnym dpr tabletu zjada setki MB pamięci GPU)
let gdpr=1;function resize(){if(!glc)return;forceRedraw();const b=cv.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,3);gdpr=LQ?Math.min(dpr,1):Math.min(dpr,matchMedia("(pointer:coarse)").matches?1.5:2);SW=b.width;SH=b.height;
 cv.width=Math.round(SW*dpr);cv.height=Math.round(SH*dpr);glc.width=Math.round(SW*gdpr);glc.height=Math.round(SH*gdpr)}
function camBasis(c){const cp=Math.cos(c.pitch);const pos=add(c.t,V(c.dist*cp*Math.sin(c.yaw),-c.dist*cp*Math.cos(c.yaw),c.dist*Math.sin(c.pitch)));
 const f=nrm(sub(c.t,pos));let r=cross(f,Z);if(len(r)<1e-6)r=V(Math.cos(c.yaw),Math.sin(c.yaw),0);r=nrm(r);CB={pos,f,r,up:cross(r,f),F:Math.min(VW,VH)*1.5};NEAR=Math.max(0.004,Math.min(0.06,c.dist*0.12,(pos.z-(T.table?.floor??-0.76))*0.5));FAR=Math.max(6,c.dist*12)}
function P2(p){const d=sub(p,CB.pos);const zc=dot(d,CB.f);if(zc<0.01)return null;return{x:VX+VW/2+dot(d,CB.r)*CB.F/zc,y:VY+VH/2-dot(d,CB.up)*CB.F/zc,k:CB.F/zc}}
const dz=p=>len(sub(p,CB.pos));

// ---------- kolory i cieniowanie ----------
let LIGHT=nrm(V(-0.3,0.5,1));const colC=new Map();
function rgba(s){let c=colC.get(s);if(c)return c;if(s[0]==="#"){const n=parseInt(s.slice(1),16);c=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255,1]}
 else{const m=s.match(/[\d.]+/g).map(Number);c=[m[0]/255,m[1]/255,m[2]/255,m.length>3?m[3]:1]}colC.set(s,c);return c}
function shadeC(col,n,o,cen){const b=rgba(col);let d=dot(n,LIGHT);if(o.two)d=Math.abs(d);const amb=o.amb??0.42;const k=amb+(1-amb)*Math.max(0,d);let sp=0;
 if(o.metal){const v=nrm(sub(CB.pos,cen));const h=nrm(add(LIGHT,v));sp=Math.pow(Math.max(0,dot(n,h)),o.metal)*(o.spec??0.75)}
 const f=x=>Math.max(0,Math.min(1,x*k+sp));return[f(b[0]),f(b[1]),f(b[2]),o.alpha??b[3]]}

// ---------- bufory geometrii (budowane co klatkę, osobno dla każdego widoku) ----------
let OP=[],TR=[],TX=[],DL=[],shadowPolys=[];   // nieprzezroczyste trójkąty, przezroczyste wielokąty, taśmy z teksturą
function pushPoly(arr,pts,c){for(let i=1;i<pts.length-1;i++)for(const p of[pts[0],pts[i],pts[i+1]])arr.push(p.x,p.y,p.z,c[0],c[1],c[2],c[3])}
function poly(pts,c){if(pts.length<3)return;if(c[3]<0.999){TR.push({pts,c,z:dz(mul(pts.reduce((s,p)=>add(s,p),V(0,0,0)),1/pts.length))});return}pushPoly(OP,pts,c)}
// płaskie wielokąty (papier, taśmy, przezroczysta linijka) też rzucają cień, jeśli stoją lub wiszą nad blatem i nie są prawie przezroczyste
function castFlat(pts,c){if(c[3]<0.4)return;let lo=1e9,hi=-1e9;for(const p of pts){if(p.z<lo)lo=p.z;if(p.z>hi)hi=p.z}if(hi>0.004&&(hi-lo>0.003||lo>0.004))shadowPolys.push(pts)}
function quadNow(pts,col,layer){const c=rgba(col);castFlat(pts,c);if(layer){DL.push({pts,c,layer});return}poly(pts,c)}
function face(pts,n,col,o){o=o||{};const c=mul(pts.reduce((s,p)=>add(s,p),V(0,0,0)),1/pts.length);if(o.shadow!==false)shadowPolys.push(pts);
 if(!o.two&&dot(n,sub(CB.pos,c))<=0)return;poly(pts,shadeC(col,n,o,c))}
// linia o grubości w [m] — wstęga zwrócona do kamery, nie cieńsza niż ~1,2 px
function line(a,b,w,col){const c=typeof col==="string"?rgba(col):col;const ab=sub(b,a);if(len(ab)<1e-9)return;const side=p=>{const s=cross(ab,sub(CB.pos,p));const l=len(s);if(l<1e-12)return V(0,0,0);
  const zc=Math.max(0.004,dot(sub(p,CB.pos),CB.f));return mul(s,Math.max(w,1.2*zc/CB.F)/2/l)};const sa=side(a),sb=side(b);poly([sub(a,sa),sub(b,sb),add(b,sb),add(a,sa)],c)}
function lineNow(a,b,w,col){line(a,b,w,col)}
// pasek leżący płasko na płaszczyźnie poziomej
function stripNow(a,b,w,col,layer){const d=nrm(sub(b,a)),n=mul(nrm(V(-d.y,d.x,0)),w/2);quadNow([sub(a,n),sub(b,n),add(b,n),add(a,n)],col,layer)}
function frame3(u){const e1=nrm(cross(u,Math.abs(u.z)<0.9?Z:V(1,0,0)));return[e1,cross(u,e1)]}
function cyl(a,b,r0,col,o){o=o||{};const r1=o.r1??r0;const ab=sub(b,a),L=len(ab),u=mul(ab,1/L);const[e1,e2]=frame3(u);const n=LQ?Math.max(5,Math.round((o.n||14)*0.6)):(o.n||14),ns=Math.max(1,Math.ceil(L/(o.seg||0.06)));
 const ring=(t,r)=>{const c=add(a,mul(ab,t));return Array.from({length:n},(_,i)=>{const th=(i+(o.rot||0))*2*Math.PI/n;return add(c,add(mul(e1,r*Math.cos(th)),mul(e2,r*Math.sin(th))))})};
 const slope=(r0-r1)/L;let prev=ring(0,r0);for(let k=1;k<=ns;k++){const t=k/ns,cur=ring(t,r0+(r1-r0)*t);for(let i=0;i<n;i++){const j=(i+1)%n;const th=(i+0.5+(o.rot||0))*2*Math.PI/n;const nn=nrm(add(add(mul(e1,Math.cos(th)),mul(e2,Math.sin(th))),mul(u,slope)));face([prev[i],prev[j],cur[j],cur[i]],nn,col,o)}prev=cur}
 if(o.caps!==false){if(r0>0.0005)face(ring(0,r0).reverse(),mul(u,-1),o.capCol||col,o);if(r1>0.0005)face(ring(1,r1),u,o.capCol||col,o)}}
function box(c,ax,ay,az,col,o){const P=(i,j,k)=>add(c,add(mul(ax,i),add(mul(ay,j),mul(az,k))));const F=[[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1],ax],[[-1,1,-1],[-1,-1,-1],[-1,-1,1],[-1,1,1],mul(ax,-1)],[[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1],ay],[[1,-1,-1],[-1,-1,-1],[-1,-1,1],[1,-1,1],mul(ay,-1)],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],az],[[-1,1,-1],[1,1,-1],[1,-1,-1],[-1,-1,-1],mul(az,-1)]];
 F.forEach((f,i)=>face(f.slice(0,4).map(q=>P(...q)),nrm(f[4]),(o&&o.cols&&o.cols[i])||col,o))}
function sphere(c,r,col,o){o=o||{};const nl=LQ?8:(o.nl||16),nm=LQ?14:(o.n||28),P=(i,j)=>{const t=Math.PI*i/nl-Math.PI/2,f=2*Math.PI*j/nm;return add(c,V(r*Math.cos(t)*Math.cos(f),r*Math.cos(t)*Math.sin(f),r*Math.sin(t)))};
 // gładkie cieniowanie (kolor liczony w wierzchołkach z normalnych kuli, interpolowany na trójkątach)
 const smooth=!(o.alpha<1);for(let i=0;i<nl;i++)for(let j=0;j<nm;j++){const a=P(i,j),b=P(i,j+1),d=P(i+1,j+1),e=P(i+1,j);const pts=i===0?[a,d,e]:i===nl-1?[a,b,d]:[a,b,d,e];
  const m=mul(pts.reduce((s,p)=>add(s,p),V(0,0,0)),1/pts.length),fn=nrm(sub(m,c));if(!smooth){face(pts,fn,col,o);continue}
  if(o.shadow!==false)shadowPolys.push(pts);if(dot(fn,sub(CB.pos,m))<=0)continue;const cs=pts.map(q=>shadeC(col,nrm(sub(q,c)),o,q));
  for(let k=1;k<pts.length-1;k++)for(const t of[0,k,k+1]){const q=pts[t],cc=cs[t];OP.push(q.x,q.y,q.z,cc[0],cc[1],cc[2],cc[3])}}}
function band(path,w,width,col,o){o=Object.assign({two:true},o||{});for(let i=0;i<path.length-1;i++){const a=path[i],b=path[i+1];const hw=mul(w,width/2);const n=nrm(cross(sub(b,a),w));if(len(n)<1e-9)continue;face([sub(a,hw),add(a,hw),add(b,hw),sub(b,hw)],n,col,o)}}

// ---------- taśma / linijka z podziałką (tekstura w kafelkach po 5 cm, ostra przy dużym przybliżeniu) ----------
// o: początek (0 cm), d: kierunek wzdłuż, w: w poprzek (od krawędzi z podziałką w głąb), L, W: długość i szerokość [m]
const TILE=0.05,TPX=LQ?256:512,texCache=new Map();const pow2=n=>2**Math.ceil(Math.log2(n));
function tapeTile(W,i,o,mir){const Lmm=o.Lmm??1e9,key=W+"|"+i+"|"+(o.labelUp||"edge")+"|"+mir+"|"+Lmm+"|"+(o.no0?1:0)+"|"+(o.flip?1:0);let t=texCache.get(key);if(t)return t;
 const h=pow2(Math.max(64,Math.round(TPX*W/TILE))),c=document.createElement("canvas");c.width=TPX;c.height=h;const g=c.getContext("2d");const pm=TPX/(TILE*1000),pv=h/(W*1000); // px na mm wzdłuż i w poprzek (tekstury 2^n — wymóg WebGL1)
 g.clearRect(0,0,TPX,h);g.strokeStyle="#1d1d1d";g.fillStyle="#1d1d1d";const mm0=Math.round(i*TILE*1000);
 for(let mm=mm0-12;mm<=mm0+62;mm++){if(mm<0||mm>Lmm)continue;const x=(mm-mm0)*pm;const Lt=(mm%10===0?6.5:mm%5===0?4.5:3)*pv;g.lineWidth=mm%10===0?0.3*pm:0.17*pm;g.beginPath();g.moveTo(x,0);g.lineTo(x,Lt);g.stroke();
  if(mm%10===0&&!(mm===0&&o.no0)){g.font=`700 ${4*pm}px system-ui,sans-serif`;g.textAlign="center";g.textBaseline="middle";const yl=Math.min(10.5*pv,h-2.2*pv);
   g.save();g.translate(x,yl);g.scale(1,pv/pm);if(mir)g.scale(1,-1);if(o.labelUp==="d")g.rotate(mir?-Math.PI/2:Math.PI/2);if(o.flip)g.rotate(Math.PI);g.fillText(String(mm/10),0,0);g.restore()}}
 const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const af=gl.getExtension("EXT_texture_filter_anisotropic");if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,8);texCache.set(key,tx);return tx}
// m0/m1: margines przed zerem i za końcem skali (m) — podziałka kończy się na L, ale napisy 0 i L mieszczą się w całości; no0: bez napisu „0” (zero na samym końcu linijki)
function tapeNow(o,d,w,L,W,opts){opts=opts||{};const mir=cross(w,d).z<-0.5?1:0;const o2=o;   // taśma leży DOKŁADNIE na powierzchni; nad nią wynosi ją warstwa (polygonOffset), nie odległość — bez migotania
 const m0=opts.m0||0,m1=opts.m1||0,s0=-m0,s1=L+m1,to={...opts,Lmm:opts.m1!=null?Math.round(L*1000):undefined};
 quadNow([add(o2,mul(d,s0)),add(o2,mul(d,s1)),add(add(o2,mul(d,s1)),mul(w,W)),add(add(o2,mul(d,s0)),mul(w,W))],opts.color||"#f6e36a",opts.layer||2);
 for(let i=Math.floor(s0/TILE+1e-9);i*TILE<s1-1e-9;i++){const a=Math.max(s0,i*TILE),b=Math.min(s1,(i+1)*TILE),u0=(a-i*TILE)/TILE,u1=(b-i*TILE)/TILE;const p0=add(o2,mul(d,a)),p1=add(o2,mul(d,b));
  TX.push({tex:tapeTile(W,i,to,mir),pts:[p0,p1,add(p1,mul(w,W)),add(p0,mul(w,W))],uv:[u0,0,u1,0,u1,1,u0,1]})}}

// tekstura powtarzalna (np. siatka papieru milimetrowego): rysowana raz na płótnie 2^n×2^n, potem kafelkowana
const dynKeys=[];   // tekstury zmienne (wyświetlacze): trzymamy tylko ostatnie
function repTex(key,size,paint){if(LQ&&size>64)size/=2;let t=texCache.get(key);if(t)return t;
 if(key.startsWith("dyn:")){dynKeys.push(key);if(dynKeys.length>40){const k=dynKeys.shift(),o=texCache.get(k);if(o){gl.deleteTexture(o);texCache.delete(k)}}}const c=document.createElement("canvas");c.width=c.height=size;paint(c.getContext("2d"),size);
 const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
 const af=gl.getExtension("EXT_texture_filter_anisotropic");if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,8);texCache.set(key,tx);return tx}
// prostokąt z teksturą: pts = 4 rogi, uv = [u0,v0,u1,v0,u1,v1,u0,v1]
function texQuadNow(pts,uv,key,size,paint){if(!gl||glLost)return;TX.push({tex:repTex(key,size,paint),pts,uv})}

// ---------- programy GL ----------
function prog(vs,fs){const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);return x};
 const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);return p}
let PC,PT,bufC,bufT;
function initGL(){texCache.clear();dynKeys.length=0;PC=prog(`attribute vec3 p;attribute vec4 c;uniform mat4 M;varying vec4 vc;void main(){gl_Position=M*vec4(p,1.0);vc=c;}`,
 `precision mediump float;varying vec4 vc;void main(){gl_FragColor=vc;}`);
 PT=prog(`attribute vec3 p;attribute vec2 t;uniform mat4 M;varying vec2 vt;void main(){gl_Position=M*vec4(p,1.0);vt=t;}`,
 `precision mediump float;varying vec2 vt;uniform sampler2D s;void main(){gl_FragColor=texture2D(s,vt);}`);
 bufC=gl.createBuffer();bufT=gl.createBuffer()}
if(gl)initGL();
let NEAR=0.004,FAR=25;
function viewMatrix(){const sx=2*CB.F/VW,sy=2*CB.F/VH,A=(FAR+NEAR)/(FAR-NEAR),B=-2*FAR*NEAR/(FAR-NEAR);const{r,up,f,pos}=CB;
 const R=[[r.x*sx,r.y*sx,r.z*sx,-dot(r,pos)*sx],[up.x*sy,up.y*sy,up.z*sy,-dot(up,pos)*sy],[f.x*A,f.y*A,f.z*A,-dot(f,pos)*A+B],[f.x,f.y,f.z,-dot(f,pos)]];
 const m=new Float32Array(16);for(let c=0;c<4;c++)for(let k=0;k<4;k++)m[c*4+k]=R[k][c];return m}
function drawColor(data,M){if(!data.length)return;gl.useProgram(PC);gl.bindBuffer(gl.ARRAY_BUFFER,bufC);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STREAM_DRAW);
 const lp=gl.getAttribLocation(PC,"p"),lc=gl.getAttribLocation(PC,"c");gl.enableVertexAttribArray(lp);gl.enableVertexAttribArray(lc);gl.vertexAttribPointer(lp,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(lc,4,gl.FLOAT,false,28,12);
 gl.uniformMatrix4fv(gl.getUniformLocation(PC,"M"),false,M);gl.drawArrays(gl.TRIANGLES,0,data.length/7)}
function drawTapes(M){if(!TX.length)return;gl.useProgram(PT);gl.uniformMatrix4fv(gl.getUniformLocation(PT,"M"),false,M);gl.bindBuffer(gl.ARRAY_BUFFER,bufT);
 const lp=gl.getAttribLocation(PT,"p"),lt=gl.getAttribLocation(PT,"t");gl.enableVertexAttribArray(lp);gl.enableVertexAttribArray(lt);
 for(const q of TX){const v=[];for(const i of[0,1,2,0,2,3])v.push(q.pts[i].x,q.pts[i].y,q.pts[i].z,q.uv[i*2],q.uv[i*2+1]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STREAM_DRAW);
  gl.vertexAttribPointer(lp,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(lt,2,gl.FLOAT,false,20,12);gl.bindTexture(gl.TEXTURE_2D,q.tex);gl.drawArrays(gl.TRIANGLES,0,6)}}
// cienie na blacie: rzut wzdłuż światła na z=0, przycięty do obszaru blatu; bufor szablonu (stencil) = każdy piksel przyciemniony raz
function clip2(poly,area){let out=poly;for(let i=0;i<area.length&&out.length;i++){const A=area[i],B=area[(i+1)%area.length];const ins=p=>(B.x-A.x)*(p.y-A.y)-(B.y-A.y)*(p.x-A.x)>=0;const inp=out;out=[];
  for(let j=0;j<inp.length;j++){const P=inp[j],Q=inp[(j+1)%inp.length],ip=ins(P),iq=ins(Q);if(ip)out.push(P);if(ip!==iq){const d1=(B.x-A.x)*(P.y-A.y)-(B.y-A.y)*(P.x-A.x),d2=(B.x-A.x)*(Q.y-A.y)-(B.y-A.y)*(Q.x-A.x);const t=d1/(d1-d2);out.push(V(P.x+(Q.x-P.x)*t,P.y+(Q.y-P.y)*t,0))}}}return out}
// z0: wysokość płaszczyzny, na którą pada cień (blat: 0; płaskie wierzchy niskich przedmiotów, np. podstawy statywu: ich wysokość)
function shadowData(area,z0=0){if(!area)return[];let A=area;{const s=(A[1].x-A[0].x)*(A[2].y-A[0].y)-(A[1].y-A[0].y)*(A[2].x-A[0].x);if(s<0)A=A.slice().reverse()}
 const out=[],c=[0,0,0,0.26];for(const pts of shadowPolys){if(pts.some(p=>p.z<z0-0.0005)||(z0>0&&pts.every(p=>p.z<=z0+0.0005)))continue;let q=pts.map(p=>{const s=sub(p,mul(LIGHT,(p.z-z0)/LIGHT.z));return V(s.x,s.y,0)});
  const ar=(q[1].x-q[0].x)*(q[2].y-q[0].y)-(q[1].y-q[0].y)*(q[2].x-q[0].x);if(Math.abs(ar)<1e-12&&q.length===3)continue;if(ar<0)q=q.reverse();q=clip2(q,A);if(q.length<3)continue;pushPoly(out,q.map(p=>V(p.x,p.y,z0+0.00035)),c)}return out}

const D={ // API rysowania dla zadania
 cyl,box,sphere,band,face,solid:fn=>fn(),flush:()=>{},shadowsNow:()=>{},
 faceNow:(pts,n,col,o)=>face(pts,n,col,Object.assign({shadow:false},o||{})),
 get grabbing(){return grab},
 line:(a,b,w,col)=>line(a,b,w,col),
 quad:(pts,col)=>quadNow(pts,col),
 custom:(z,fn)=>fn(ctx),
 quadNow,lineNow,tapeNow,stripNow,texQuadNow,P2,dz,get camPos(){return CB.pos},get pip(){return isPip}};

// ---------- stały motyw: stół laboratoryjny (sklejka brzozowa, nogi, oskrzynienie, podłoga) ----------
// Zadanie podaje scene.table={x0,x1,y0,y1}; blat ma górę na z=0.
function drawTable(tb){const X=V(1,0,0),Y=V(0,1,0);const th=tb.th||0.028,fz=tb.floor??-0.75,{x0,x1,y0,y1}=tb,pad=3;
 quadNow([V(x0-pad,y0-pad,fz),V(x1+pad,y0-pad,fz),V(x1+pad,y1+pad,fz),V(x0-pad,y1+pad,fz)],"#a49c90");
 for(let k=-6;k<=6;k++){const y=(y0+y1)/2+k*0.3;stripNow(V(x0-pad,y,fz),V(x1+pad,y,fz),0.004,"rgba(0,0,0,.06)",0.5)}
 const li=0.05,lw=0.022,lh=(-fz-th)/2;for(const[x,y]of[[x0+li,y0+li],[x1-li,y0+li],[x0+li,y1-li],[x1-li,y1-li]])box(V(x,y,-th-lh),mul(X,lw),mul(Y,lw),mul(Z,lh),"#b08d5f",{shadow:false});
 const ax=(x1-x0)/2-li-lw,ay=(y1-y0)/2-li-lw;
 for(const y of[y0+li,y1-li])box(V((x0+x1)/2,y,-th-0.04),mul(X,ax),mul(Y,0.009),mul(Z,0.04),"#bd9a6b",{shadow:false});
 for(const x of[x0+li,x1-li])box(V(x,(y0+y1)/2,-th-0.04),mul(X,0.009),mul(Y,ay),mul(Z,0.04),"#bd9a6b",{shadow:false});
 box(V((x0+x1)/2,(y0+y1)/2,-th/2),mul(X,(x1-x0)/2),mul(Y,(y1-y0)/2),mul(Z,th/2),"#d4b283",{cols:["#c9a675","#c9a675","#d4b283","#d4b283","#e2c597","#a88a62"],shadow:false,amb:0.55});
 if(!isPip){const n=Math.round((y1-y0)/0.03);for(let k=0;k<n;k++){const y=y0+0.015+k*(y1-y0-0.03)/(n-1);stripNow(V(x0,y,0),V(x1,y+0.004*Math.sin(k*1.7),0),0.0012,"rgba(140,95,45,.10)",0.5)}}}

// ---------- warstwa 2D: uchwyty przedmiotów ----------
function drawGrabUI(c){const L=grabList();const t=performance.now()/1000;
 for(const g of L){const act=g.id===moveTool,hov=g.id===hoverId;if(!act&&!hov)continue;const q=P2(g.p);if(!q)continue;const q1=P2(add(g.p,mul(g.axis,0.01)));
  let ux=1,uy=0;if(q1){const dx=q1.x-q.x,dy=q1.y-q.y,l=Math.hypot(dx,dy);if(l>0.5){ux=dx/l;uy=dy/l}}
  c.save();const col=act?"#1668e3":"rgba(22,104,227,.75)";const R=act?17+2*Math.sin(t*4):15;
  c.strokeStyle=col;c.lineWidth=act?2.5:1.6;c.setLineDash(act?[]:[4,3]);c.beginPath();c.arc(q.x,q.y,R,0,7);c.stroke();c.setLineDash([]);
  if(act){c.fillStyle="rgba(22,104,227,.12)";c.fill();const a=R+6,bL=R+30;c.lineWidth=2.5;c.lineCap="round";
   for(const sg of[-1,1]){const x0=q.x+ux*a*sg,y0=q.y+uy*a*sg,x1=q.x+ux*bL*sg,y1=q.y+uy*bL*sg;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
    c.beginPath();c.moveTo(x1+ux*sg*2,y1+uy*sg*2);c.lineTo(x1-ux*sg*7-uy*6,y1-uy*sg*7+ux*6);c.lineTo(x1-ux*sg*7+uy*6,y1-uy*sg*7-ux*6);c.closePath();c.fillStyle=col;c.fill()}}
  const txt=act?(g.hint||"przeciągnij"):(g.label||"")+" — złap i przeciągnij";c.font="600 12px system-ui";const w=c.measureText(txt).width+16;const ly=q.y+R+(act?40:14);
  c.fillStyle=act?"#1668e3":"rgba(27,33,48,.85)";c.beginPath();c.roundRect(q.x-w/2,ly,w,22,11);c.fill();c.fillStyle="#fff";c.textAlign="center";c.textBaseline="middle";c.fillText(txt,q.x,ly+11);c.restore()}}

// ---------- jeden widok: geometria → GL (głębia) → warstwa 2D ----------
function scene(view,pip){VW=view.w;VH=view.h;VX=view.x;VY=view.y;isPip=pip;camBasis(view.cam);OP=[];TR=[];TX=[];DL=[];shadowPolys=[];
 if(T.table)drawTable(T.table);T.draw(D);
 if(gl&&!glLost){const x=Math.round(VX*gdpr),y=Math.round((SH-VY-VH)*gdpr),w=Math.round(VW*gdpr),h=Math.round(VH*gdpr);gl.viewport(x,y,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(x,y,w,h);
  if(pip){gl.clearColor(0.84,0.85,0.87,1)}else gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clearStencil(0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
  const M=viewMatrix();gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(true);
  drawColor(OP,M);                                                                        // 1) bryły i powierzchnie
  if(DL.length){gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.POLYGON_OFFSET_FILL);
   const ls=[...new Set(DL.map(d=>d.layer))].sort((a,b)=>a-b);for(const L of ls){gl.polygonOffset(-1,-4*L);const a=[];for(const d of DL)if(d.layer===L)pushPoly(a,d.pts,d.c);drawColor(a,M)}
   gl.disable(gl.POLYGON_OFFSET_FILL);gl.disable(gl.BLEND);gl.depthMask(true)}                // 1b) płaskie warstwy leżące na powierzchni (kartki, ślady) — kolejność warstw, bez migotania
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-18);drawTapes(M);gl.disable(gl.POLYGON_OFFSET_FILL);                      // 2) podziałki taśm, linijek, siatki papieru
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-26);   // 3) cienie — po teksturach, żeby padały też na papier i taśmy leżące na stole
  gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,0xff);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);if(!LQ){drawColor(shadowData(T.shadowArea),M);for(const r of T.shadowOn||[])drawColor(shadowData(r.area,r.z),M)}gl.disable(gl.STENCIL_TEST);
  gl.disable(gl.POLYGON_OFFSET_FILL);const tr=[];TR.sort((a,b)=>b.z-a.z).forEach(t=>pushPoly(tr,t.pts,t.c));drawColor(tr,M);   // 4) półprzezroczyste (od najdalszych)
  gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST)}
 const c=ctx;c.save();c.beginPath();c.rect(VX,VY,VW,VH);c.clip();
 if(!pip&&mode==="nauka"&&T.learn)T.learn(D,ctx,viz);if(!pip&&typeof TOUR!=="undefined"&&TOUR){const s=T.tour.steps[TOUR.i];if(s&&s.pokaz)s.pokaz(D,ctx,viz)}if(!pip)drawGrabUI(ctx);
 if(pip){ // ramka i podpis okienka; celownik tylko dla lupy
  const cx=VX+VW/2,cy=VY+VH/2,g=7,lab=PIPINFO&&PIPINFO.label||"lupa";c.lineWidth=1;c.strokeStyle="rgba(200,30,30,.55)";c.beginPath();if(PIPINFO)c.moveTo(0,0),c.lineTo(0,0);else{
  c.moveTo(VX,cy+.5);c.lineTo(cx-g,cy+.5);c.moveTo(cx+g,cy+.5);c.lineTo(VX+VW,cy+.5);c.moveTo(cx+.5,VY);c.lineTo(cx+.5,cy-g);c.moveTo(cx+.5,cy+g);c.lineTo(cx+.5,VY+VH);c.stroke();
  c.strokeStyle="rgba(200,30,30,.8)";c.beginPath();c.arc(cx+.5,cy+.5,2,0,7);c.stroke()}
  c.strokeStyle="#fff";c.lineWidth=3;c.strokeRect(VX+1.5,VY+1.5,VW-3,VH-3);c.font="600 11px system-ui";const lw=c.measureText(lab).width+12;c.fillStyle="rgba(31,61,99,.9)";c.fillRect(VX+6,VY+6,lw,18);c.fillStyle="#fff";c.textAlign="left";c.textBaseline="alphabetic";c.fillText(lab,VX+12,VY+19)}
 c.restore()}
function draw(){GLSTAT.frames++;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(dpr,0,0,dpr,0,0);
 if(gl&&!glLost&&gl.isContextLost()){glLost=true;GLSTAT.lost++;clearTimeout(glRetry);glRetry=setTimeout(newContext,1500)}
 if(gl&&!glLost){gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,glc.width,glc.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
 if(camAnim){const t=Math.min(1,(performance.now()-camAnim.t0)/camAnim.d),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;cam.t=lerp(camAnim.a.t,camAnim.b.t,e);for(const k of["yaw","pitch","dist"])cam[k]=camAnim.a[k]+(camAnim.b[k]-camAnim.a[k])*e;if(t>=1)camAnim=null}
 keepCamAbove();scene({x:0,y:0,w:SW,h:SH,cam},false);
 // okienko podglądu (zadanie podaje T.pip(): kamera + podpis) — np. widok przez polaryzator, gdy główna kamera patrzy z góry; chowa się, gdy główny widok jest ten sam
 if(T.pip){const p=T.pip();if(p){const pc=p.cam,cp=Math.cos(pc.pitch),pe=add(pc.t,V(pc.dist*cp*Math.sin(pc.yaw),-pc.dist*cp*Math.cos(pc.yaw),pc.dist*Math.sin(pc.pitch)));
  camBasis(cam);const far=len(sub(pe,CB.pos))>0.03;if(far&&SW>620){const W=Math.min(320,Math.round(SW*0.3)),H=Math.round(W*0.62);PIPINFO=p;scene({x:SW-W-14,y:64,w:W,h:H,cam:pc},true);PIPINFO=null}}}
}
// kamera nie schodzi poniżej podłogi
// kamera nigdy nie wchodzi w blat: nad blatem (z 4 cm zapasu przy krawędziach) oko zostaje co najmniej 4 mm nad jego powierzchnią; pod stół można zajrzeć tylko z boku
function keepCamAbove(){const tb=T.table;
 const lift=m=>{if(cam.t.z<m-0.02)cam.t=V(cam.t.x,cam.t.y,m-0.02);const need=(m-cam.t.z)/cam.dist;if(need>=0.98){cam.t=V(cam.t.x,cam.t.y,m-0.98*cam.dist);return}if(Math.sin(cam.pitch)<need)cam.pitch=Math.asin(need)};
 if(T.camMinZ!=null)lift(T.camMinZ);
 // stół: kamera może latać nad blatem i pod nim (jak w prawdziwym pokoju), nie może tylko wejść w sam blat — zostaje po tej stronie, z której przyszła
 if(tb){const top=0.004,bot=-(tb.th||0.028)-0.006,fl=(tb.floor??-0.75)+0.04,cp=Math.cos(cam.pitch),e=add(cam.t,V(cam.dist*cp*Math.sin(cam.yaw),-cam.dist*cp*Math.cos(cam.yaw),cam.dist*Math.sin(cam.pitch))),on=p=>p.x>tb.x0-0.04&&p.x<tb.x1+0.04&&p.y>tb.y0-0.04&&p.y<tb.y1+0.04;
  const setEyeZ=z=>{const need=(z-cam.t.z)/cam.dist;if(need>=0.98)cam.t=V(cam.t.x,cam.t.y,z-0.98*cam.dist);else if(need<=-0.98)cam.t=V(cam.t.x,cam.t.y,z+0.98*cam.dist);else cam.pitch=Math.asin(need)};
  if(e.z<fl)setEyeZ(fl);   // nie pod podłogę
  else if(on(e)&&e.z<top&&e.z>bot){if(camSide<0)setEyeZ(bot);else setEyeZ(top)}
  else if(on(e))camSide=e.z>=top?1:-1;
  else camSide=e.z>=(top+bot)/2?1:-1}}
let camSide=1;   // po której stronie blatu jest kamera (1 — nad, −1 — pod)
function goCam(v,d){camAnim={t0:performance.now(),d:d||900,a:{t:cam.t,yaw:cam.yaw,pitch:cam.pitch,dist:cam.dist},b:v}}

// ---------- wejście: kamera swobodna + chwytanie przedmiotów ----------
// Złap przedmiot → od razu przeciągasz wzdłuż jego osi. Ostatnio chwycony przedmiot zostaje „aktywny” (podświetlony w scenie i na pasku).
const ptrs=new Map();let pinch=0,grab=null;
function screenOf(p){VW=SW;VH=SH;VX=0;VY=0;camBasis(cam);return P2(p)}
let moveTool=null,hoverId=null,downInfo=null,dragLine=null;
// Przeciąganie wzdłuż osi przedmiotu: punkt osi najbliższy promieniowi spod kursora (stabilne z każdego kąta kamery).
let dragRot=null;function rotAng(c,x,y){const q=screenOf(c);if(!q)return null;const dx=x-q.x,dy=y-q.y;if(dx*dx+dy*dy<64)return null;return Math.atan2(dy,dx)}
function axisParam(O,u,x,y){VW=SW;VH=SH;VX=0;VY=0;camBasis(cam);const r=nrm(add(CB.f,add(mul(CB.r,(x-SW/2)/CB.F),mul(CB.up,-(y-SH/2)/CB.F))));
 const w0=sub(O,CB.pos),b=dot(u,r),den=1-b*b;if(den<0.03)return null;return(b*dot(r,w0)-dot(u,w0))/den}
function grabList(){return T.grabbables?T.grabbables():[]}
function hitGrab(x,y,only,extra){let best=null,bd=1e9;for(const g of grabList()){if(only&&g.id!==only)continue;const q=screenOf(g.p);if(!q)continue;const R=Math.max(extra||26,(g.r||0.02)*q.k+(extra?extra-14:12));const d=Math.hypot(x-q.x,y-q.y);if(d<R&&d<bd){bd=d;best=g}}return best}
function setMoveTool(id,frame){moveTool=moveTool===id?null:id;hideHint();if(moveTool&&frame!==false){const g=grabList().find(q=>q.id===moveTool);if(g){const q=screenOf(g.p);if(!q||q.x<60||q.y<60||q.x>SW-60||q.y>SH-140)goCam({t:g.p,yaw:cam.yaw,pitch:cam.pitch,dist:Math.min(cam.dist,0.6)},600)}}}
cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);const b=cv.getBoundingClientRect();const x=e.clientX-b.left,y=e.clientY-b.top;
 downInfo={x:e.clientX,y:e.clientY,t:performance.now()};
 if(ptrs.size===0&&e.button===0&&!e.shiftKey){const g=(moveTool&&hitGrab(x,y,moveTool,44))||hitGrab(x,y,null,30);if(g){moveTool=g.id;grab=g;g.onStart&&g.onStart();dragLine=g.rot?null:{O:g.p,u:nrm(g.axis),t:axisParam(g.p,nrm(g.axis),x,y)};dragRot=g.rot?{a:rotAng(g.rot.c,x,y)}:null;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,grab:true});cv.style.cursor="grabbing";return}}
 ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY})});
cv.addEventListener("pointermove",e=>{if(ptrs.size)return;const b=cv.getBoundingClientRect();const g=hitGrab(e.clientX-b.left,e.clientY-b.top,null,moveTool?44:26);hoverId=g?g.id:null;
 cv.style.cursor=g?"grab":"default"});
cv.addEventListener("pointerleave",()=>{hoverId=null});
cv.addEventListener("contextmenu",e=>e.preventDefault());
cv.addEventListener("pointermove",e=>{if(!ptrs.has(e.pointerId))return;const p=ptrs.get(e.pointerId);const dx=e.clientX-p.x,dy=e.clientY-p.y;ptrs.set(e.pointerId,{...p,x:e.clientX,y:e.clientY});
 // obrót „po okręgu”: kąt wskaźnika wokół rzutu środka obrotu; znak zależy od tego, czy oś obrotu patrzy do kamery
 if(p.grab&&grab&&grab.rot&&dragRot){const b0=cv.getBoundingClientRect(),a=rotAng(grab.rot.c,e.clientX-b0.left,e.clientY-b0.top);if(a==null||dragRot.a==null){dragRot.a=a;return}let d=a-dragRot.a;dragRot.a=a;d=Math.atan2(Math.sin(d),Math.cos(d));
  camBasis(cam);const sg=dot(grab.rot.n,sub(CB.pos,grab.rot.c))>0?-1:1;grab.onMove(sg*d);return}
 if(p.grab&&grab){const b0=cv.getBoundingClientRect(),t=dragLine&&axisParam(dragLine.O,dragLine.u,e.clientX-b0.left,e.clientY-b0.top);if(t!=null&&dragLine.t!=null){const ds=t-dragLine.t;dragLine.t=t;if(Math.abs(ds)<0.5)grab.onMove(ds);return}
  const a0=screenOf(grab.p),a1=screenOf(add(grab.p,mul(grab.axis,0.01)));if(!a0||!a1)return;const vx=(a1.x-a0.x)/0.01,vy=(a1.y-a0.y)/0.01;if(vx*vx+vy*vy<150*150)return;grab.onMove((dx*vx+dy*vy)/(vx*vx+vy*vy));return}
 camAnim=null;viewOff();
 if(ptrs.size===1){if(e.shiftKey||(e.buttons&2)||(e.buttons&4))panBy(dx,dy);else orbitBy(dx,dy)}
 else if(ptrs.size===2){const[a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);const cx=(a.x+b.x)/2,cy=(a.y+b.y)/2,bb=cv.getBoundingClientRect();
  if(pinch)zoomAt(cx-bb.left,cy-bb.top,pinch/d);panBy(dx/2,dy/2);pinch=d}});
const up=e=>{const p=ptrs.get(e.pointerId);ptrs.delete(e.pointerId);if(p&&p.grab&&grab){grab.onEnd&&grab.onEnd();grab=null;dragLine=null;moveTool=null;cv.style.cursor="grab"}if(ptrs.size<2)pinch=0;};
cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
// --- swobodna kamera: obrót, przesuwanie, przybliżanie do kursora, latanie WASD ---
function orbitBy(dx,dy){cam.yaw-=dx*0.007;cam.pitch=Math.max(-0.8,Math.min(1.565,cam.pitch+dy*0.007))}
function panBy(dx,dy){VW=SW;VH=SH;camBasis(cam);const k=cam.dist/CB.F;cam.t=add(cam.t,add(mul(CB.r,-dx*k),mul(CB.up,dy*k)))}
function zoomAt(x,y,f){VW=SW;VH=SH;camBasis(cam);f=Math.max(0.03/cam.dist,Math.min(8/cam.dist,f));if(!isFinite(f))return;
 const Pc=add(cam.t,add(mul(CB.r,(x-SW/2)*cam.dist/CB.F),mul(CB.up,-(y-SH/2)*cam.dist/CB.F)));cam.t=add(Pc,mul(sub(cam.t,Pc),f));cam.dist*=f}
cv.addEventListener("wheel",e=>{e.preventDefault();camAnim=null;viewOff();hideHint();const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
 const dy=e.deltaMode===1?e.deltaY*33:e.deltaY,dx=e.deltaMode===1?e.deltaX*33:e.deltaX;
 const mouseWheel=e.deltaMode===1||(dx===0&&Math.abs(dy)>=50&&Number.isInteger(dy));
 if(e.ctrlKey||e.metaKey)zoomAt(x,y,Math.exp(dy*0.01));           // szczypanie na touchpadzie
 else if(mouseWheel)zoomAt(x,y,Math.exp(dy*0.0015));               // kółko myszy
 else if(e.shiftKey)panBy(-dx,-dy);                                // Shift + dwa palce: przesuwanie
 else orbitBy(-dx*0.6,-dy*0.6)},{passive:false});                  // dwa palce: obrót
cv.addEventListener("dblclick",e=>{viewOff();const b=cv.getBoundingClientRect();const x=e.clientX-b.left,y=e.clientY-b.top;const c0={t:cam.t,dist:cam.dist};zoomAt(x,y,0.5);const c1={t:cam.t,dist:cam.dist};Object.assign(cam,c0);goCam({t:c1.t,yaw:cam.yaw,pitch:cam.pitch,dist:c1.dist},350)});
const keys=new Set();
addEventListener("keydown",e=>{if(e.target.closest&&e.target.closest("input,textarea"))return;const k=e.key.toLowerCase();if(k==="escape"&&moveTool){moveTool=null;return}if("wasdqe".includes(k)&&k.length===1||k.startsWith("arrow")||k===" "){keys.add(k);e.preventDefault();camAnim=null;hideHint()}if(e.shiftKey)keys.add("shift")});
addEventListener("keyup",e=>{keys.delete(e.key.toLowerCase());if(!e.shiftKey)keys.delete("shift")});addEventListener("blur",()=>keys.clear());
function flyStep(dt){if(!keys.size)return;viewOff();VW=SW;VH=SH;camBasis(cam);const sp=Math.max(0.12,cam.dist*0.9)*(keys.has("shift")?3:1)*dt;
 const fw=nrm(V(CB.f.x,CB.f.y,0)),rt=nrm(V(CB.r.x,CB.r.y,0));let m=V(0,0,0);
 if(keys.has("w"))m=add(m,fw);if(keys.has("s"))m=sub(m,fw);if(keys.has("d"))m=add(m,rt);if(keys.has("a"))m=sub(m,rt);if(keys.has("e")||keys.has(" "))m=add(m,Z);if(keys.has("q"))m=sub(m,Z);
 if(len(m)>0)cam.t=add(cam.t,mul(nrm(m),sp));
 if(keys.has("arrowleft"))orbitBy(-260*dt,0);if(keys.has("arrowright"))orbitBy(260*dt,0);if(keys.has("arrowup"))orbitBy(0,-200*dt);if(keys.has("arrowdown"))orbitBy(0,200*dt)}

// ---------- LabShell: wspólna rama każdego doświadczenia ----------
// Buduje cały interfejs wokół sceny: górny pasek (Zadania, kamery, Pomiar/Nauka, tempo, nowy zestaw, pomoc, Zadanie),
// dolny dock (lewa sekcja: przedmioty do chwytania, prawa: akcje jednorazowe), panel Nauki, komunikaty, ekran startowy.
// Zadanie przekazuje wyłącznie konfigurację — patrz LAB.defineTask i src/ZADANIA.md.
const VERSION="0.99.97";
const ICONS={
 tape:'<rect x="2" y="8" width="20" height="8" rx="1.5"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/>',
 hand:'<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4a1.5 1.5 0 0 1 3 0v8M14 11.5V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6 7-2.6 0-4-1.3-5.3-3.4L3.5 14a1.5 1.5 0 0 1 2.6-1.5L8 15"/>',
 lift:'<path d="M12 3v14M8 7l4-4 4 4"/><path d="M6 21h12"/><circle cx="12" cy="18.5" r="1.6"/>',
 stop:'<circle cx="12" cy="12" r="9"/><path d="M9 9h6v6H9z"/>',
 wipe:'<path d="M4 18c3-1 5-4 7-8l5 3c-2 4-5 6-8 7z"/><path d="M11 10l2-5 5 3-2 5"/><path d="M3 21h18"/>',
 slide:'<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/><rect x="8" y="10" width="8" height="4" rx="2"/>',
 slow:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 2h4"/>',
 pencil:'<path d="M15 4l5 5L9 20H4v-5z"/><path d="M13 6l5 5"/>',
 mark:'<path d="M5 5l14 14M19 5L5 19"/>',
 pin:'<path d="M12 21V11"/><path d="M8 11h8l-1.5-6h-5z"/><path d="M9 21h6"/>',
 release:'<path d="M12 4v10M8 10l4 4 4-4"/><path d="M5 20h14"/>',
 paper:'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 12h6M9 16h6"/>',
 ruler:'<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
 grab:'<path d="M12 2v20"/><path d="m15 19-3 3-3-3"/><path d="m19 9 3 3-3 3"/><path d="M2 12h20"/><path d="m5 9-3 3 3 3"/><path d="m9 5 3-3 3 3"/>',   // Lucide „move”

 thread:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M7 8h10M7 12h10M7 16h10"/><path d="M17 6c3 0 4 2 4 4"/>'};

ICONS.dice='<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.2"/><circle cx="16" cy="16" r="1.2"/><circle cx="16" cy="8" r="1.2"/><circle cx="8" cy="16" r="1.2"/><circle cx="12" cy="12" r="1.2"/>';
function shellDOM(){const st=$("stage");st.insertAdjacentHTML("beforeend",`
 <div class="top"><button class="pill zad" id="bZad" title="Strona główna — wszystkie zadania" aria-label="Strona główna"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/></svg></button><span id="views"></span><span class="sp"></span>
  <span id="modes" class="seg" title="Pomiar: jak w laboratorium · Nauka: siły, kąty i odległości na żywo"><button class="pill on" data-m="pomiar">Pomiar</button><button class="pill" data-m="nauka">Nauka</button></span>
  ${T.hasTimeScale!==false?'<button class="pill" id="bSpeed" title="Tempo symulacji: ×1 → ×½ → ×¼ (zwolnione tempo ułatwia obserwację)">×1</button>':""}
  <button class="pill ico" id="bNew" title="Wylosuj nowy zestaw parametrów (nowa próba pomiarowa)" aria-label="Wylosuj nowy zestaw parametrów (nowa próba pomiarowa)">${'<svg viewBox="0 0 24 24">'+ICONS.dice+'</svg>'}</button>
  <span id="docs" class="seg"><button class="pill" id="bTask" title="Treść zadania">Zadanie</button><button class="pill" id="bHints" title="Wskazówki do zadania — odkrywane po kolei" hidden>Wskazówki</button></span>
  <button class="pill tourb" id="bTour" title="Przewodnik 3D: kamera przeprowadzi przez doświadczenie krok po kroku" hidden>▶ Przewodnik 3D</button><button class="pill" id="bHelp" title="Pomoc: sterowanie i przyciski">?</button></div>
 <div id="help" role="dialog" aria-label="Sterowanie i skróty"><div class="hh"><b>Sterowanie</b><button class="hx" id="helpX" aria-label="Zamknij">×</button></div>
  <h4>Kamera</h4><dl>
   <dt>Obrót widoku</dt><dd><kbd>LPM</kbd>+ przeciągnij <i>lub</i> <kbd>Strzałki</kbd></dd>
   <dt>Przybliżanie</dt><dd><kbd>Scroll</kbd> <i>lub</i> szczypanie</dd>
   <dt>Przesuwanie</dt><dd><kbd>Shift</kbd>+<kbd>LPM</kbd> <i>lub</i> <kbd>PPM</kbd></dd>
   <dt>Swobodny ruch</dt><dd><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></dd>
   <dt>Góra / dół</dt><dd><kbd>E</kbd> / <kbd>Q</kbd></dd>
   <dt>Szybciej</dt><dd><kbd>Shift</kbd></dd></dl>
  <h4>Interakcja</h4><dl>
   <dt>Przesuwanie przedmiotu</dt><dd>suwak z boku <i>lub</i> przeciągnij</dd>
   <dt>Odznacz / zamknij</dt><dd><kbd>Esc</kbd></dd></dl>
  <h4>Narzędzia</h4><dl>
   <dt>Nowa próba, nowe parametry</dt><dd><span class="hk" aria-label="kostka"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS.dice}</svg></span></dd>
   ${T.hasTimeScale!==false?'<dt>Tempo symulacji</dt><dd><span class="hk">×1</span><i>→</i><span class="hk">×½</span><i>→</i><span class="hk">×¼</span></dd>':""}
   ${(T.hints||[]).length?'<dt>Treść i wskazówki</dt><dd><span class="hk">Zadanie</span> <span class="hk">Wskazówki</span></dd>':""}
   ${T.tour?'<dt>Instruktaż krok po kroku</dt><dd><span class="hk">▶ Przewodnik 3D</span></dd>':""}</dl>
  <div class="hq"><span>Jakość 3D</span><span class="seg2" role="group" aria-label="Jakość 3D"><button data-q="full">Wysoka</button><button data-q="low">Wydajna</button></span></div></div>
 <div id="toast" role="status" aria-live="polite"></div>
 <div id="lcol"><aside id="learn" aria-hidden="true"></aside>
 ${T.sliders?`<div id="sliders" aria-label="Sterowanie">${T.sliders.length?`<b class="slh">Przemieszczanie</b>`:""}${T.sliders.map((q,i)=>`<label><span>${q.label}</span><input type="range" data-s="${i}" min="${q.min}" max="${q.max}" step="${q.step||(q.max-q.min)/500}"></label>`).join("")}<div class="slsec"><b class="slh">Przełączniki</b><div id="slActs"></div></div></div>`:""}</div>
<aside id="tour" aria-live="polite"></aside>
 <div id="dock"><div class="dsec" id="dockMove"></div><div class="dsplit"></div><div class="dsec" id="dockAct"></div></div>
 <div id="hint"></div><div id="status"></div><div id="ver" title="v${VERSION} · kliknij: diagnostyka" aria-label="Diagnostyka"></div><pre id="diag"></pre>`)}

// ---------- komunikaty ----------
let hintEl=null,hintT=0;function showHint(t,ms){hintEl.textContent=t;hintEl.style.opacity=1;clearTimeout(hintT);hintT=setTimeout(hideHint,ms||8000)}function hideHint(){if(hintEl)hintEl.style.opacity=0}
let flashT=0,flashMsg="";function flash(m){flashMsg=m;flashT=performance.now()}
// własne okno potwierdzenia (zamiast window.confirm) — styl okna powitalnego; Esc i klik obok = Anuluj
function askConfirm(o){return new Promise(res=>{let el=$("confOv");if(!el){document.body.insertAdjacentHTML("beforeend",'<div class="ov" id="confOv" role="dialog" aria-modal="true" aria-labelledby="confT"><div class="cbox"><h2 id="confT"></h2><p id="confP"></p><div class="crow"><button class="btn co" id="confNo">Anuluj</button><button class="btn cp" id="confYes"></button></div></div></div>');el=$("confOv")}
 $("confT").textContent=o.title;$("confP").textContent=o.text;$("confYes").textContent=o.ok||"OK";el.classList.add("on");const prev=document.activeElement;$("confYes").focus();
 const done=v=>{el.classList.remove("on");removeEventListener("keydown",key,true);el.onclick=null;prev&&prev.focus&&prev.focus();res(v)};
 const key=e=>{if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();done(false)}else if(e.key==="Tab"){const a=$("confNo"),b=$("confYes");if(document.activeElement===b&&!e.shiftKey){e.preventDefault();a.focus()}else if(document.activeElement===a&&e.shiftKey){e.preventDefault();b.focus()}}};
 addEventListener("keydown",key,true);$("confNo").onclick=()=>done(false);$("confYes").onclick=()=>done(true);el.onclick=e=>{if(e.target===el)done(false)}})}
let toastT=null;function toast(m,ms){const el=$("toast");if(!el)return;el.textContent=m;el.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove("on"),ms||2600)}
let lastStatus=null;function status(){let s=T.status?T.status():"";if(flashMsg&&performance.now()-flashT<3500)s+=(s?" · ":"")+"<b style='color:#1e5aa8'>"+esc(flashMsg)+"</b>";if(s===lastStatus)return;lastStatus=s;const el=$("status");el.innerHTML=s;el.style.display=s?"":"none"}

// ---------- dock: przedmioty (lewa sekcja) | akcje (prawa sekcja) ----------
const dockSync=[];
function toolBtn(icon,label,tip){const b=document.createElement("button");b.className="tool";b.title=tip||"";b.innerHTML=`<svg viewBox="0 0 24 24">${ICONS[icon]||ICONS.hand}</svg><span></span>`;b.lastChild.textContent=label;return b}
function buildDock(){const mv=$("dockMove"),ac=T.sliders&&$("slActs")?$("slActs"):$("dockAct");mv.innerHTML="";ac.innerHTML="";   // z suwakami całe sterowanie jest w panelu z boku
 // każdy przedmiot, który da się przesuwać, jest na liście: na dolnym pasku albo — gdy zadanie ma suwaki — w panelu „Przemieszczanie” po lewej (wtedy pasek zostawia same akcje)
 for(const m of (T.sliders?[]:T.movables)){
 const b=toolBtn("grab",m.label,`${m.label}: złap w scenie i przeciągnij (kliknij, żeby pokazać)`);b.classList.add("mv");b.onclick=()=>setMoveTool(m.id);mv.appendChild(b);dockSync.push(()=>b.classList.toggle("active",moveTool===m.id))}
 for(const a of T.actions){const lab=()=>typeof a.label==="function"?a.label():a.label;const b=toolBtn(a.icon,lab(),a.tip);
  b.onclick=()=>{a.run();b.classList.remove("pulse");void b.offsetWidth;b.classList.add("pulse")};ac.appendChild(b);
  if(typeof a.label==="function")dockSync.push(()=>{const t=lab();if(b.lastChild.textContent!==t)b.lastChild.textContent=t})
  if(a.show){const v=()=>{const on=!!a.show();if(b.hidden===on)b.hidden=!on};v();dockSync.push(v)}}   /* show(): przełącznik widoczny tylko wtedy, gdy ma sens */
 if(T.sliders){$("dock").style.display="none";$("slActs").parentNode.style.display=T.actions.length?"":"none"}
 const nm=T.sliders?0:T.movables.length;mv.style.display=nm?"":"none";$("dock").querySelector(".dsplit").style.display=nm&&T.actions.length?"":"none";
 requestAnimationFrame(()=>{$("status").style.bottom=($("dock").offsetHeight+24)+"px"})}
function syncUI(){dockSync.forEach(f=>f())}

// ---------- tryby: Pomiar / Nauka ----------
let mode="pomiar";
function setMode(m){mode=m;forceRedraw();document.querySelectorAll("#modes button").forEach(b=>b.classList.toggle("on",b.dataset.m===m));const L=$("learn");L.classList.toggle("on",m==="nauka"&&!!T.learn);L.setAttribute("aria-hidden",m!=="nauka")}
let learnHTML="";function renderLearn(rows){const h=rows?rows.map(r=>`<div class="lr"><span${r[2]?` style="color:${r[2]}"`:""}>${r[0]}</span><b>${r[1]}</b></div>`).join(""):"";if(h!==learnHTML){learnHTML=h;$("learn").innerHTML=h?`<div class="lh">Nauka · wielkości w układzie</div>${h}`:""}}

// ---------- rysowanie na żądanie ----------
let lastKey=null;function forceRedraw(){lastKey=null}
function frameKey(){let st="";try{st=T.getState?JSON.stringify(T.getState()):""}catch(e){}return [cam.t.x,cam.t.y,cam.t.z,cam.yaw,cam.pitch,cam.dist,SW,SH,mode,moveTool,hoverId,st,(typeof TOUR!=="undefined"&&TOUR)?TOUR.i:-1].join("|")}

// ---------- tempo symulacji ----------
const SPEEDS=[1,0.5,0.25];let speed=1;

// ---------- parametry ukryte: losowane z numeru zestawu, z możliwością lokalnego przelosowania ----------
let P={},PSPEC={},prng=Math.random;
function rollParams(spec,r){const o={};for(const k in spec){const s=spec[k];o[k]=s.min+(s.max-s.min)*r()}return o}
const params={get:()=>P,
 reroll(names){for(const k of names){const s=PSPEC[k];if(s)P[k]=s.min+(s.max-s.min)*prng()}},              // nowe losowanie w pełnym zakresie
 jitter(names,rel){for(const k of names){const s=PSPEC[k];if(!s)continue;P[k]=Math.max(s.min,Math.min(s.max,P[k]*(1+rel*(2*prng()-1))))}}}; // niewielka zmiana

// ---------- definicja zadania (jedyny punkt wejścia dla kolejnych symulacji) ----------
function defineTask(cfg){
 const movables=cfg.movables||[];
 const tb=cfg.scene.table||null;
 T={...cfg,draw:cfg.scene.draw,table:tb,light:cfg.scene.light,
  shadowOn:cfg.scene.shadowOn||null,   // dodatkowe płaszczyzny przyjmujące cień: [{area:[4 punkty], z}]
  shadowArea:cfg.scene.shadowArea||(tb?[V(tb.x0,tb.y0,0),V(tb.x1,tb.y0,0),V(tb.x1,tb.y1,0),V(tb.x0,tb.y1,0)]:null),
  camMinZ:cfg.scene.camMinZ??(tb?(tb.floor??-0.75)+0.03:null),
  movables,actions:cfg.actions||[],views:cfg.views,pip:cfg.pip||null,sliders:cfg.sliders||null,
  grabbables:()=>movables.map(m=>{const g=m.grab();return g?{...g,id:m.id,label:m.label,hint:g.hint||m.hint}:null}).filter(Boolean)};
 run()}

let NOSAVE=false;
// suwaki zadania (T.sliders): ustawiają wielkości bez chwytania w scenie; wartości odświeżane z modelu, gdy suwak nie jest przeciągany
function syncSliders(){if(!T.sliders)return;document.querySelectorAll("#sliders input").forEach(el=>{if(el._held)return;const v=T.sliders[+el.dataset.s].get();if(Math.abs(+el.value-v)>1e-9)el.value=v})}
function run(){if(T.light)LIGHT=nrm(T.light);document.title=T.meta.title+" — LaboClass";
 shellDOM();hintEl=$("hint");
 const SKEY="lab-"+T.id+"-"+seed+"-state";let saved=null;try{saved=JSON.parse(localStorage.getItem(SKEY))}catch(e){}
 PSPEC=T.params||{};prng=rng(seed*13+5);P=rollParams(PSPEC,prng);if(saved&&saved.__params)for(const[k,v]of Object.entries(saved.__params)){const sp=PSPEC[k];if(sp&&typeof v==="number"&&v>=Math.min(sp.min,sp.max)&&v<=Math.max(sp.min,sp.max))P[k]=v}   // zapisane parametry tylko, jeśli pasują do obecnej wersji zadania
 T.init({seed,rng,gauss,P,params});if(saved&&T.setState){try{T.setState(saved)}catch(e){}}
 // ekran startowy i treść zadania
 const ov=$("startOv");ov.querySelector(".box").innerHTML=`<div class="kick">${T.meta.kicker}</div><h2>${T.meta.title}</h2><p>${T.meta.desc}</p>
  <div class="row srow">${T.tour?`<button class="btn sp" id="goTour">▶ Przewodnik 3D</button>`:""}<button class="btn ${T.tour?"so":"sp"}" id="goStart">Przejdź do symulatora</button><button class="btn so" id="goTask">Treść zadania</button></div>
  <div class="smeta"><span>Zestaw nr <b>${seed}</b> · <button class="lnk" id="cpS">Kopiuj link do zestawu</button></span>${saved?`<span>Układ zapisany · <button class="lnk" id="rstS">Zacznij od nowa</button></span>`:""}</div>`;
 // okno „Treść zadania”: sekcje (wprowadzenie z wzorem, wyposażenie, zadanie, uwagi), wskazówki zwinięte; wzory w LaTeX ($…$) składa KaTeX
 const Z=T.task,ul=(L,c)=>`<ul class="${c}">${L.map(x=>`<li>${x}</li>`).join("")}</ul>`;
 const hintsH=(T.hints||[]).map((h,i)=>typeof h==="string"?{title:"Wskazówka "+(i+1),html:h}:h).map(h=>`<details><summary>${h.title}</summary><div>${h.html}</div></details>`).join("");
 setMath($("taskBox"),`<div class="tzh"><div><div class="kick">Treść zadania · ${T.meta.kicker}</div><h2>${T.meta.title}</h2></div><button class="tzx" id="taskXx" aria-label="Zamknij">×</button></div>`+
  (Z?
`<section><h3>Wyposażenie</h3>${ul(Z.sprzet,"tzs")}</section>`+
   `<section><h3>Zadanie do wykonania</h3><ul class="tzz">${Z.zadania.map(([l,t])=>`<li${l?"":' class="solo"'}>${l?`<b>${l}</b>`:""}<span>${t}</span></li>`).join("")}</ul>${Z.dane&&Z.dane.length?`<div class="tzd"><b>Dane i założenia</b>${ul(Z.dane,"")}</div>`:""}</section>`
  :`<div class="tzold">${T.taskHtml||""}</div>`)+
  `<div class="tzf"><span class="tzset">Zestaw nr <b>${seed}</b> · <button class="lnk" id="cpT">Kopiuj link do zestawu</button></span><button class="btn sp" id="taskX">Przejdź do układu</button></div>`);
 let pendToast=null;try{pendToast=sessionStorage.getItem("lab-toast");sessionStorage.removeItem("lab-toast")}catch(e){}   // komunikat po losowaniu pokazujemy, gdy uczeń wejdzie do układu
 const enter=(tour,quiet)=>{ov.classList.remove("on");if(pendToast){const m=pendToast;pendToast=null;setTimeout(()=>toast(m,2500),250)}if(!tour&&!quiet)try{if(!localStorage.getItem("lab-help-seen"))$("help").classList.add("on")}catch(e){}T.start&&T.start(!!saved);if(tour)tourOpen()};
 $("goStart").onclick=()=>enter(false);if($("goTour"))$("goTour").onclick=()=>enter(true);$("goTask").onclick=()=>taskOpen();
 // nowa próba: nowe ziarno losowania = nowe parametry i czysty stan (pomiary poprzedniej próby zostają przy jej ziarnie)
 const newSet=t=>{let ns;do ns=1000+Math.floor(Math.random()*899000);while(ns===seed);try{localStorage.removeItem("lab-"+T.id+"-"+ns+"-state");if(t)sessionStorage.setItem("lab-toast","Wylosowano nowy zestaw parametrów")}catch(e){}location.hash="#"+T.id+"/"+ns};
 // link do tego samego zestawu (te same ukryte parametry) — do wysłania komuś; stan układu nie jest w linku
 const setLink=()=>location.origin+location.pathname+"#"+T.id+"/"+seed;
 const copyLink=e=>{const btn=e&&e.currentTarget,u=setLink(),ok=()=>{toast("Skopiowano link do zestawu nr "+seed);if(btn){const t0=btn.dataset.t||btn.textContent;btn.dataset.t=t0;btn.textContent="✓ Skopiowano";btn.classList.add("ok");clearTimeout(btn._t);btn._t=setTimeout(()=>{btn.textContent=t0;btn.classList.remove("ok")},2200)}},fb=()=>{const t=document.createElement("textarea");t.value=u;t.style.cssText="position:fixed;opacity:0";document.body.appendChild(t);t.select();let r=false;try{r=document.execCommand("copy")}catch(e){}t.remove();r?ok():toast("Skopiuj adres z paska przeglądarki: "+u,5000)};
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(u).then(ok,fb);else fb()};
 $("cpS").onclick=copyLink;$("cpT").onclick=copyLink;
 // zacznij od nowa: ten sam zestaw, układ w stanie początkowym (zapis usunięty, bez ponownego zapisu przed przeładowaniem)
 if($("rstS"))$("rstS").onclick=()=>askConfirm({title:"Zacząć od nowa?",text:"Układ wróci do stanu początkowego. Zestaw parametrów zostaje ten sam, więc Twoje dotychczasowe pomiary z kartki nadal do niego pasują.",ok:"Zacznij od nowa"}).then(y=>{if(!y)return;NOSAVE=true;try{localStorage.removeItem(SKEY);sessionStorage.setItem("lab-toast","Układ ustawiony od nowa — zestaw nr "+seed)}catch(e){}location.reload()});
 $("bNew").onclick=()=>askConfirm({title:"Wylosować nowy zestaw parametrów?",text:"Ukryte parametry układu (np. stałe fizyczne lub tarcie) zostaną wylosowane na nowo, układ wróci do stanu początkowego, a dotychczasowe pomiary z bieżącej próby zostaną wyczyszczone.",ok:"Losuj nowy zestaw"}).then(y=>{if(y)newSet(true)});
 if(pendToast)setTimeout(()=>enter(false,true),0);   // po losowaniu wracamy prosto do układu (bez okna powitalnego) i pokazujemy komunikat

 // osobne okno wskazówek (przycisk na górnym pasku) — nie miesza się z treścią zadania; wskazówki zwinięte, odkrywane po kolei
 if(hintsH){document.body.insertAdjacentHTML("beforeend",'<div class="ov" id="hintOv" role="dialog" aria-modal="true" aria-label="Wskazówki"><div class="box" id="hintBox"></div></div>');
  setMath($("hintBox"),`<div class="tzh"><div><div class="kick">${T.meta.title}</div><h2>Wskazówki</h2></div><button class="tzx" id="hintXx" aria-label="Zamknij">×</button></div><section class="tzh2"><p class="tzhn">Najpierw spróbuj sam. Odkrywaj wskazówki po kolei, dopiero gdy utkniesz.</p>${hintsH}</section><div class="tzf"><button class="btn sp" id="hintX">Wracam do pomiarów</button></div>`);
  const hOpen=()=>{$("hintBox").querySelectorAll("details[open]").forEach(d=>d.open=false);$("hintOv").classList.add("on");$("hintBox").scrollTop=0},hClose=()=>$("hintOv").classList.remove("on");
  $("bHints").hidden=false;$("bHints").onclick=hOpen;$("hintX").onclick=hClose;$("hintXx").onclick=hClose;$("hintOv").addEventListener("click",e=>{if(e.target===$("hintOv"))hClose()});
  addEventListener("keydown",e=>{if(e.key==="Escape"&&$("hintOv").classList.contains("on")){hClose();e.stopImmediatePropagation()}},true)}
 const taskOpen=()=>{$("taskBox").querySelectorAll("details[open]").forEach(d=>d.open=false);$("taskOv").classList.add("on");$("taskBox").scrollTop=0},taskClose=()=>$("taskOv").classList.remove("on");
 $("bTask").onclick=taskOpen;$("taskX").onclick=()=>{taskClose();if($("startOv").classList.contains("on"))enter(false)};/* „Przejdź do układu” z okna powitalnego: od razu do symulatora */$("taskXx").onclick=taskClose;addEventListener("keydown",e=>{if(e.key==="Escape"&&$("taskOv").classList.contains("on")){taskClose();e.stopImmediatePropagation()}},true);$("taskOv").addEventListener("click",e=>{if(e.target===$("taskOv"))$("taskOv").classList.remove("on")});
 // górny pasek
 // skróty widoków: pierwszy to zawsze cały układ, kolejne to kluczowe miejsca pomiaru (tip — opis w dymku)
 const vb=$("views");vb.innerHTML=T.views.map((v,i)=>`<button class="pill${i===0?" main":""}" data-v="${i}"${v.tip?` title="${esc(v.tip)}"`:""}>${v.label}</button>`).join("");
 vb.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{const v=T.views[+b.dataset.v];viewOff();goCam(v.cam(),v.ms||650);CAMVIEW=v;b.classList.add("on")});
 document.querySelectorAll("#modes button").forEach(b=>b.onclick=()=>setMode(b.dataset.m));if(!T.learn)$("modes").style.display="none";
 // diagnostyka (dotknij numeru wersji): typ grafiki, utraty kontekstu, kamera, ostatni błąd
 let diagOn=false;$("ver").onclick=()=>{diagOn=!diagOn;$("diag").style.display=diagOn?"block":"none"};
 setInterval(()=>{if(!diagOn)return;const g=gl,ri=g&&g.getExtension("WEBGL_debug_renderer_info");$("diag").textContent=
  `grafika: ${g?(typeof WebGL2RenderingContext!=="undefined"&&g instanceof WebGL2RenderingContext?"WebGL2":"WebGL1"):"BRAK"}${g&&g.isContextLost()?" (UTRACONA)":""}\n`+
  `GPU: ${ri?g.getParameter(ri.UNMASKED_RENDERER_WEBGL):"?"} · głębia: ${g?g.getParameter(g.DEPTH_BITS):"?"} bit · grafika: ${LQ?"lżejsza":"pełna"}\nutraty: ${GLSTAT.lost} · odtworzenia: ${GLSTAT.remade} · próby: ${GLSTAT.retry||0} · klatki: ${GLSTAT.frames}\n`+
  `płótno 3D: ${glc?glc.width+"×"+glc.height:"-"} (gdpr ${gdpr})\nkamera: t=(${[cam.t.x,cam.t.y,cam.t.z].map(v=>v.toFixed(3))}) yaw=${cam.yaw.toFixed(2)} pitch=${cam.pitch.toFixed(2)} dist=${cam.dist.toFixed(3)}\n`+
  `błąd: ${GLSTAT.err||"-"}`},500);
 if(T.sliders){document.querySelectorAll("#sliders input").forEach(el=>{const q=T.sliders[+el.dataset.s];el.value=q.get();el.addEventListener("pointerdown",()=>{el._held=true;q.onStart&&q.onStart();setTimeout(()=>q.set(+el.value),0)});el.addEventListener("input",()=>{q.set(+el.value)});addEventListener("pointerup",()=>{if(el._held){el._held=false;q.onEnd&&q.onEnd()}});/* onEnd zawsze przy puszczeniu, także bez ruchu */el.addEventListener("keydown",e=>e.stopPropagation())});setInterval(syncSliders,200)}
 const help=$("help"),helpClose=()=>{if(!help.classList.contains("on"))return;help.classList.remove("on");try{localStorage.setItem("lab-help-seen","1")}catch(e){}};
 $("bHelp").onclick=()=>help.classList.contains("on")?helpClose():help.classList.add("on");$("helpX").onclick=helpClose;
 document.addEventListener("pointerdown",e=>{if(help.classList.contains("on")&&!help.contains(e.target)&&!$("bHelp").contains(e.target))helpClose()},true);
 addEventListener("keydown",e=>{if(e.key==="Escape"&&help.classList.contains("on")){helpClose();e.stopImmediatePropagation()}},true);
 help.querySelectorAll("[data-q]").forEach(b=>{const on=(b.dataset.q==="low")===LQ;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);b.onclick=()=>{if(on)return;try{localStorage.setItem("lab-quality",b.dataset.q)}catch(e){}location.reload()}});
 const bs=$("bSpeed");if(bs)bs.onclick=()=>{speed=SPEEDS[(SPEEDS.indexOf(speed)+1)%SPEEDS.length];bs.textContent={1:"×1",0.5:"×½",0.25:"×¼"}[speed];bs.classList.toggle("on",speed!==1)};
 if(T.tour){$("bTour").hidden=false;$("bTour").onclick=()=>TOUR?tourClose():tourOpen()}
 $("bZad").onclick=()=>{renderCatalog(widoczne());$("catalog").classList.add("on")};
 // zapis stanu (z parametrami ukrytymi)
 const persist=()=>{if(T.getState&&!NOSAVE)try{localStorage.setItem(SKEY,JSON.stringify({...T.getState(),__params:P}))}catch(e){}};setInterval(persist,2000);document.addEventListener("visibilitychange",persist);window.addEventListener("pagehide",persist);
 buildDock();resize();Object.assign(cam,T.views[0].cam());cam.dist*=2;cam.yaw-=0.6;
 let tPrev=performance.now();function loop(now){let dt=Math.min(0.05,(now-tPrev)/1000);tPrev=now;
  flyStep(dt);T.update(dt*speed*(TOUR?TOUR.k:1));tourTick(dt);
  if(CAMVIEW&&CAMVIEW.track&&!camAnim){const v=CAMVIEW.cam(),dt3=sub(v.t,cam.t);if(dot(dt3,dt3)>1e-12)cam.t=v.t;if(CAMVIEW.track==="full"){cam.yaw=v.yaw;cam.pitch=v.pitch;cam.dist=v.dist}}   // track:"full" — kamera podąża też kierunkiem (np. oko na linii odbicia)
  // rysujemy tylko, gdy coś się zmieniło (kamera, stan układu, uchwyty, tryb) — mniej pracy GPU, mniej utrat grafiki na tabletach
  const key=frameKey();if(key!==lastKey||camAnim||grab||glLost){lastKey=key;learnRows=null;draw();renderLearn(mode==="nauka"?learnRows:null)}
  status();syncUI();requestAnimationFrame(loop)}
 window.addEventListener("resize",()=>resize());new ResizeObserver(()=>resize()).observe(cv);requestAnimationFrame(loop)}

// ---------- tryb Nauki: pomocnicze rysowanie (wektory, kąty, wymiary) + panel liczb w HTML ----------
let learnRows=null;
const viz={
 arrow(c,D,p,vec,col,label,o){o=o||{};const A=D.P2(p),B=D.P2(add(p,vec));if(!A||!B)return;const dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy);if(L<2)return;const ux=dx/L,uy=dy/L,h=Math.min(11,L*0.45);
  c.save();c.strokeStyle=col;c.fillStyle=col;c.lineWidth=o.w||2.6;c.lineCap="round";if(o.dash)c.setLineDash([5,4]);c.beginPath();c.moveTo(A.x,A.y);c.lineTo(B.x-ux*h*0.6,B.y-uy*h*0.6);c.stroke();c.setLineDash([]);
  c.beginPath();c.moveTo(B.x,B.y);c.lineTo(B.x-ux*h-uy*h*0.45,B.y-uy*h+ux*h*0.45);c.lineTo(B.x-ux*h+uy*h*0.45,B.y-uy*h-ux*h*0.45);c.closePath();c.fill();
  if(label)viz.tag(c,B.x+ux*10,B.y+uy*10,label,col);c.restore()},
 tag(c,x,y,t,col){c.save();c.font="600 13px system-ui";c.textAlign="center";c.textBaseline="middle";const w=c.measureText(t).width+10;c.fillStyle="rgba(255,255,255,.88)";c.beginPath();c.roundRect(x-w/2,y-10,w,20,6);c.fill();c.fillStyle=col||"#111";c.fillText(t,x,y);c.restore()},
 // znacznik w scenie: kółko wokół punktu i podpis (pokaz rozwiązania: „tu odczytaj”)
 ring(c,D,p,label,col,r){const A=D.P2(p);if(!A)return;col=col||"#c8372d";r=r||14;c.save();c.strokeStyle=col;c.lineWidth=2.4;c.beginPath();c.arc(A.x,A.y,r,0,7);c.stroke();
  if(label){c.font="600 13px Archivo,system-ui,sans-serif";const w=c.measureText(label).width+14,x=A.x+r+6,y=A.y-r-24;c.fillStyle=col;c.beginPath();c.roundRect?c.roundRect(x,y,w,22,5):c.rect(x,y,w,22);c.fill();
   c.strokeStyle=col;c.lineWidth=1.5;c.beginPath();c.moveTo(A.x+r*0.7,A.y-r*0.7);c.lineTo(x,y+22);c.stroke();c.fillStyle="#fff";c.textBaseline="middle";c.fillText(label,x+7,y+11.5)}c.restore()},
 dim(c,D,a,b,label,col){const A=D.P2(a),B=D.P2(b);if(!A||!B)return;c.save();c.strokeStyle=col||"#333";c.lineWidth=1.3;c.setLineDash([4,3]);c.beginPath();c.moveTo(A.x,A.y);c.lineTo(B.x,B.y);c.stroke();c.setLineDash([]);
  for(const[P,Q]of[[A,B],[B,A]]){const dx=Q.x-P.x,dy=Q.y-P.y,L=Math.hypot(dx,dy)||1;c.beginPath();c.moveTo(P.x-dy/L*5,P.y+dx/L*5);c.lineTo(P.x+dy/L*5,P.y-dx/L*5);c.stroke()}
  if(label)viz.tag(c,(A.x+B.x)/2,(A.y+B.y)/2,label,col);c.restore()},
 arc(c,D,O,e1,e2,ang,r,label,col){const pts=[];for(let k=0;k<=20;k++){const t=ang*k/20;pts.push(D.P2(add(O,add(mul(e1,r*Math.cos(t)),mul(e2,r*Math.sin(t))))))}if(pts.some(q=>!q))return;
  c.save();c.strokeStyle=col||"#333";c.lineWidth=1.8;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.stroke();if(label){const m=D.P2(add(O,add(mul(e1,r*1.6*Math.cos(ang/2)),mul(e2,r*1.6*Math.sin(ang/2)))));if(m)viz.tag(c,m.x,m.y,label,col)}c.restore()},
 line(c,D,a,b,col,dash){const A=D.P2(a),B=D.P2(b);if(!A||!B)return;c.save();c.strokeStyle=col;c.lineWidth=1.3;if(dash)c.setLineDash([4,4]);c.beginPath();c.moveTo(A.x,A.y);c.lineTo(B.x,B.y);c.stroke();c.restore()},
 panel(c,rows){learnRows=rows}};

// ---------- strona główna (katalog doświadczeń) ----------
const KONTAKT="kontakt@laboclass.com";   // adres pokazywany w Kontakcie (poczta przez Cloudflare Email Routing)
const DZIALY=["mechanika","drgania","optyka","elektryczność"];
const GRUPY={of:{n:"Olimpiada Fizyczna"},lo:{n:"Matura rozszerzona"}};
function progressOf(id){let z=null;try{z=localStorage.getItem("lab-lastseed-"+id)}catch(e){}if(!z)return null;let st=null;try{st=localStorage.getItem("lab-"+id+"-"+z+"-state")}catch(e){}return st?{}:null}
const grupaOf=t=>t.id.startsWith("lo-")?"lo":"of";
// „LXV OF · II etap · 2015/16” → „LXV OF, II etap, 2015/16”; „Liceum · matura rozszerzona · V.8” → „Podstawa programowa, punkt V.8”
function edycja(t){const k=t.kicker||"";if(grupaOf(t)==="lo")return"Podstawa programowa, zakres rozszerzony";return k.replace(/ · /g,", ")}
// ikonki działów (linia 1,6 px, 16×16) i źródła zadania
const ic=p=>`<svg viewBox="0 0 16 16" aria-hidden="true">${p}</svg>`;
const DZI={mechanika:ic('<path d="M3 12.5h10"/><path d="M5 12.5 9.5 4"/><circle cx="10.5" cy="9.5" r="2"/>'),
 drgania:ic('<path d="M1.5 8c1.2-4 2.3-4 3.3 0s2.1 4 3.2 0 2.1-4 3.2 0 2.1 4 3.3 0"/>'),
 optyka:ic('<path d="M1.5 9.5 8 6l6.5 2"/><path d="M8 2v12" stroke-dasharray="1.5 1.5"/>'),
 "elektryczność":ic('<path d="M9 1.5 4 9h4l-1 5.5L12 7H8z"/>'),
 ksiazka:ic('<path d="M8 4.2C6.5 3 4.5 2.8 2.5 3.2v9.6c2-.4 4 0 5.5 1.2 1.5-1.2 3.5-1.6 5.5-1.2V3.2c-2-.4-4-.2-5.5 1z"/><path d="M8 4.2V14"/>'),
 dzial:ic('<path d="M2.5 2.5h5.2l6 6-5.2 5.2-6-6z"/><circle cx="5.3" cy="5.3" r="1"/>'),
 zrodlo:ic('<rect x="2.5" y="3" width="11" height="10.5" rx="1.5"/><path d="M2.5 6.5h11M5.5 1.5v3M10.5 1.5v3"/>')};
const ACT=id=>`<button class="krun${locked(id)?" lck":""}" data-id="${id}"${locked(id)?' title="Dostępne po zalogowaniu"':""}>${locked(id)?LOCK:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7.5-4.5z"/></svg>'}Uruchom</button><button class="kprev" data-id="${id}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h6l2.5 2.5v8.5h-8.5z"/><path d="M6.5 7.5h4M6.5 10h4"/></svg>Treść zadania</button>`;
// baner w nagłówku katalogu: drobne rysunki z fizyki (wahadło, pryzmat, soczewka, fala, sprężyna, obwód) — cienką niebieską kreską
const ZBAN=`<svg class="zban" viewBox="0 0 560 120" aria-hidden="true"><g fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
<g stroke="#9fb8d6"><path d="M20 14h44M42 14l-14 62"/><circle cx="26" cy="84" r="8"/><path d="M42 14v70" stroke-dasharray="3 4"/></g>
<g stroke="#2f62c6"><path d="M120 92 150 30l30 62z"/><path d="M84 66l50-6"/><path d="M162 58l46 -14M164 62l46 -4M165 66l44 8"/></g>
<g stroke="#9fb8d6"><path d="M246 26c10 20 10 50 0 70M246 26c-10 20-10 50 0 70"/><path d="M214 61h64"/><path d="M226 40l40 42" stroke-dasharray="3 4"/></g>
<g stroke="#2f62c6"><path d="M300 61c8-26 16-26 24 0s16 26 24 0 16-26 24 0 16 26 24 0"/></g>
<g stroke="#9fb8d6"><path d="M420 18v8M420 26l10 5-20 8 20 8-20 8 20 8-10 5v6"/><rect x="408" y="82" width="24" height="16" rx="2"/></g>
<g stroke="#2f62c6"><rect x="466" y="34" width="70" height="52" rx="3"/><path d="M466 60h12M524 60h12M478 54v12M484 50v20M500 52l8 8-8 8M506 52v16"/></g>
</g></svg>`;
function card(t){const p=progressOf(t.id),g=grupaOf(t);
 return`<li class="kc" data-g="${g}" data-dz="${(t.dzial||[]).join(" ")}"><button class="kcb" data-id="${t.id}"><span class="kimg"><img src="img/zadania/${t.id}.jpg?v=${VERSION}" alt="" loading="lazy" width="960" height="600"></span>
  <span class="kbody"><span class="kgr ${g}">${GRUPY[g].n}</span><span class="ktit">${esc(t.title)}</span>
  <span class="kinfo"><span class="kdz">${DZI.dzial}${(t.dzial||[]).join(", ")}</span><span class="kdz">${g==="lo"?DZI.ksiazka:DZI.zrodlo}${esc(edycja(t))}</span></span></span></button><div class="kact">${ACT(t.id)}</div></li>`}
const odm=n=>{const d=n%10,dd=n%100;return n===1?"doświadczenie":d>=2&&d<=4&&!(dd>=12&&dd<=14)?"doświadczenia":"doświadczeń"};
const PRZ='<i class="prz" title="To doświadczenie ma przewodnik 3D krok po kroku"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 2l7 4-7 4z"/></svg>Przewodnik 3D</i>';
// karty „Wkrótce”: daty i tematy do aktualizowania tutaj (to zapowiedź dla odwiedzających — trzymaj się terminów albo je przesuń)
const WKROTCE=[{d:"7 grudnia 2026",t:"Soczewka i pryzmat",o:"Ogniskowa soczewki skupiającej i rozszczepienie światła w pryzmacie.",g:"lo"},
 {d:"14 grudnia 2026",t:"Obwody RLC",o:"Rezonans w obwodzie szeregowym: amplituda i faza prądu w funkcji częstotliwości.",g:"lo"},
 {d:"21 grudnia 2026",t:"Tarcie papieru o papier",o:"LXII OF: siła tarcia statycznego a nacisk — kartki jako odważniki.",g:"of"},
 {d:"28 grudnia 2026",t:"Magnesy neodymowe",o:"LXIII OF: stosunek momentów magnetycznych z odpychania magnesów.",g:"of"}];
const soonCard=w=>`<li class="kc soon" data-g="${w.g}" aria-disabled="true"><div class="kcb"><span class="kimg"><span class="sdate">${w.d}</span></span><span class="kbody"><span class="kgr ${w.g}">${GRUPY[w.g].n}</span><span class="ktit">${esc(w.t)}</span><span class="kdesc">${esc(w.o)}</span><span class="kfoot"><i class="lock">Wkrótce</i></span></span></div></li>`;
const soonRow=w=>`<li class="kr soon" data-g="${w.g}" aria-disabled="true"><div class="krb"><span class="rimg sdate">${w.d.replace(/ 2026$/,"")}</span><span class="rmain"><span class="ktit">${esc(w.t)}</span><span class="kmeta">${esc(w.o)}</span></span><span class="rdz"><i class="lock">Wkrótce</i></span><span></span></div></li>`;
const NEWSLETTER_URL="";   // adres usługi zapisu (np. formularz Brevo/MailerLite) — puste: formularz informuje, że zapisy ruszą wkrótce, i niczego nie wysyła
const nlHTML=(h,p,src)=>`<form class="nlb" data-src="${src}" novalidate><div class="nlt"><h2>${h}</h2><p>${p}</p></div>
   <div class="nlf"><div class="nlrow"><label class="vh" for="nle-${src}">Adres e-mail</label><input id="nle-${src}" class="nle" name="email" type="email" autocomplete="email" placeholder="twoj@adres.pl" required><button class="b" type="submit">Powiadom mnie</button></div>
   <label class="nlc"><input type="checkbox" class="nlz" required><span>Zgadzam się na e-maile o nowościach. Zgodę mogę wycofać w każdej chwili.</span></label>
   <p class="nlm" role="status" aria-live="polite"></p></div></form>`;
function bindNL(c){c.querySelectorAll("form.nlb").forEach(nl=>nl.onsubmit=e=>{e.preventDefault();const E=nl.querySelector(".nle"),em=E.value.trim(),m=nl.querySelector(".nlm");m.className="nlm";
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){m.textContent="Podaj poprawny adres e-mail.";m.classList.add("err");E.focus();return}
  if(!nl.querySelector(".nlz").checked){m.textContent="Zaznacz zgodę, żebyśmy mogli wysłać Ci powiadomienie.";m.classList.add("err");return}
  if(!NEWSLETTER_URL){m.textContent="Zapisy na powiadomienia uruchamiamy w grudniu. Adres nie został jeszcze zapisany — wróć tu za kilka dni.";m.classList.add("info");return}
  const b=nl.querySelector("button");b.disabled=true;fetch(NEWSLETTER_URL,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({email:em,zgoda:true,zrodlo:nl.dataset.src})})
   .then(r=>{if(!r.ok)throw 0;m.textContent="Zapisano. Napiszemy, gdy pojawią się nowe doświadczenia.";m.classList.add("ok");nl.reset()}).catch(()=>{m.textContent="Nie udało się zapisać adresu. Spróbuj ponownie za chwilę.";m.classList.add("err")}).finally(()=>b.disabled=false)})}
const POLECANE=["lo-wahadlo","of56-2-led-cd","of72-2-brewster"];
const norm=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ł/g,"l");
function row(t){const g=grupaOf(t);
 return`<li class="kr" data-g="${g}" data-dz="${(t.dzial||[]).join(" ")}"><button class="krb" data-id="${t.id}"><span class="rimg"><img src="img/zadania/${t.id}.jpg?v=${VERSION}" alt="" loading="lazy" width="960" height="600"></span>
  <span class="rmain"><span class="kgr ${g}">${GRUPY[g].n}</span><span class="ktit">${esc(t.title)}</span></span>
  <span class="kinfo rinfo"><span class="kdz">${DZI.dzial}${(t.dzial||[]).join(", ")}</span><span class="kdz">${g==="lo"?DZI.ksiazka:DZI.zrodlo}${esc(edycja(t))}</span></span></button>
  <div class="kact ract">${ACT(t.id)}</div></li>`}
const UKRYTE=new Set(["o-projekcie","szkoly"]);   // strony schowane z menu i stopki (dalej dostępne pod adresem)
const STRONY=[["home","Strona główna",""],["zadania","Doświadczenia","#zadania"],["oferta","Oferta","#oferta"],["szkoly","Oferta","#szkoly"],["o-projekcie","O projekcie","#o-projekcie"],["kontakt","Kontakt","#kontakt"]];
const href=k=>(STRONY.find(x=>x[0]===k)||[,,""])[2]||"#";
function navHTML(cur,page){return`<header class="nav"><div class="wrap navin"><a class="brand" href="#" data-p="home" aria-label="LaboClass — strona główna"><span>Labo<b>Class</b></span></a>
  <nav class="navl" id="navl" aria-label="Menu">${STRONY.filter(x=>!UKRYTE.has(x[0])).map(([k,n])=>`<a href="${href(k)}" data-p="${k}"${page===k?' aria-current="page"':""}>${n}</a>`).join("")}</nav>
  <button class="b navcta" id="navLogin" type="button"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="5.5" r="2.8"/><path d="M2.8 14c.6-2.8 2.8-4.3 5.2-4.3s4.6 1.5 5.2 4.3"/></svg>Zaloguj się</button>
  <button class="burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="navl"><span></span><span></span><span></span></button></div></header>`}
const footHTML=()=>`<footer class="foot"><div class="wrap footgrid"><div class="fcol1"><b>LaboClass</b><p>Doświadczenia z fizyki w 3D: zadania z Olimpiady Fizycznej i doświadczenia z podstawy programowej. Mierzysz sam, jak w pracowni.</p></div>
 <div><h4>Serwis</h4>${STRONY.filter(x=>!UKRYTE.has(x[0])).map(([k,n])=>`<a href="${href(k)}" data-p="${k}">${n}</a>`).join("")}</div>
 <div><h4>Źródła</h4><p>Zadania olimpijskie opracowane na podstawie materiałów Komitetu Głównego Olimpiady Fizycznej. Doświadczenia licealne według podstawy programowej z fizyki, zakres rozszerzony (2024).</p></div></div>
 <div class="wrap"><div class="fbot"><span>© ${new Date().getFullYear()} LaboClass</span><span class="fver" title="Wersja ${VERSION}" aria-hidden="true">v${VERSION}</span></div>
 <p class="fdisc">Platforma jest niezależnym narzędziem edukacyjnym i nie jest oficjalnie powiązana, wspierana ani autoryzowana przez Komitet Główny Olimpiady Fizycznej, Polskie Towarzystwo Fizyczne ani Centralną Komisję Egzaminacyjną. Nazwy zawodów i egzaminów używane są wyłącznie w celach informacyjnych dla określenia zakresu merytorycznego symulacji.</p></div></footer>`;
/* „Dla kogo”: ta sama trójka kafelków z ikonami na stronie głównej i w „Dla szkół” */
const IKO={szk:'<path d="M3 10l9-6 9 6"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',kor:'<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19h20"/>',nau:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.4 2.7 3 6 3s6-1.6 6-3v-5"/>'};
const tileK=(k,h,hk,t)=>`<div class="tile"><span class="ti" aria-hidden="true"><svg viewBox="0 0 24 24">${IKO[k]}</svg></span><h3>${h}</h3><p>${hk} ${t}</p></div>`;
function kogoHTML(nOf){return tileK("szk","Szkoły","Pracownia fizyczna bez kupowania ani jednego przyrządu.","Każdy uczeń mierzy sam, zamiast patrzeć na pokaz przy biurku. Doświadczenia z podstawy programowej gotowe na lekcję, bez rozstawiania stanowisk, a pomiar można powtórzyć w domu.")+tileK("kor","Korepetytorzy i firmy korepetytorskie","Doświadczenia na zajęciach online. Wyróżnij swoją ofertę.","Uczeń mierzy na prawdziwym układzie, a Ty wysyłasz mu link do tego samego zestawu i omawiacie wynik na żywo. Część doświadczalna przestaje być białą plamą korepetycji.")+tileK("nau","Nauczyciele i kółka olimpijskie","Trening do olimpiady bez szukania sprzętu.","Olimpijczyk ćwiczy te same układy i ten sam sprzęt co na prawdziwych zawodach. Tyle podejść, ile potrzebuje.")}
function homeHTML(tasks,cur){const nOf=tasks.filter(t=>grupaOf(t)==="of").length,nLo=tasks.length-nOf;const pol=POLECANE.map(id=>tasks.find(t=>t.id===id)).filter(Boolean);
 return`<div class="site">${navHTML(cur,"home")}
 <section class="hero"><div class="wrap heroin"><div class="htx">
  <h1>Fizyka doświadczalna, w której <em>mierzysz sam</em></h1>
  <p class="lead">Wirtualna pracownia fizyczna w przeglądarce. Odtworzone w 3D zadania z Olimpiady Fizycznej i doświadczenia z matury rozszerzonej — z przewodnikiem 3D krok po kroku, prawdziwymi przyrządami i prawdziwą niepewnością pomiaru.</p>
  <div class="hb"><button class="b bplay" data-go="of56-2-led-cd">Przejdź do laboratorium</button><a class="b b2" href="#zadania" data-p="zadania">Wszystkie doświadczenia</a></div></div>
  <div class="hstage">
   <div class="hcard" data-go="of56-2-led-cd" role="button" tabindex="0" aria-label="Uruchom doświadczenie: Diody LED, płyta CD i stała Plancka">
    <div class="hcimg"><img src="img/hero-cd.jpg?v=${VERSION}" alt="Laboratorium 3D: zasilacz, świecąca dioda LED nad płytą CD, woltomierz i papier milimetrowy" width="1280" height="800"><span class="hcplay" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 5.5v13l11-6.5z"/></svg></span></div>
    <div class="hcb"><div><span class="hcgr">Olimpiada Fizyczna · LVI OF, II etap</span><h3>Diody LED, płyta CD i stała Plancka</h3><p>Siatką dyfrakcyjną z płyty CD mierzysz długości fal diod i wyznaczasz stałą Plancka. Przewodnik 3D prowadzi krok po kroku.</p></div><span class="b bplay hcgo">Wypróbuj</span></div>
   </div>
  </div></div></section>
 <section class="sec prob"><div class="wrap probin">
  <div class="probh"><h2>Doświadczenia decydują o wyniku. A ćwiczy się je najrzadziej.</h2>
   <p>Na Olimpiadzie Fizycznej trzeba samemu zmierzyć, odczytać skalę i oszacować niepewność. Matura rozszerzona sprawdza, czy rozumiesz pomiar i umiesz opracować dane. Tymczasem w szkole zestawów brakuje, a czasu na lekcji wystarcza najwyżej na pokaz.</p></div>
  <ul class="probl" aria-label="Najczęstsze przeszkody">
   <li class="bb1"><b>Brak sprzętu</b><span>w szkolnej pracowni</span></li>
   <li class="bb2"><b>Brak czasu</b><span>na rozstawienie układu</span></li>
   <li class="bb3"><b>Gotowe wyniki</b><span>zamiast pomiaru</span></li>
  </ul>
  <p class="probs"><b>LaboClass to pracownia, w której wynik zależy od Twojego pomiaru.</b> Otwarta zawsze, gdy potrzebujesz poćwiczyć: przed zawodami, przed sprawdzianem albo wieczorem w domu. Wystarczy przeglądarka.</p>
 </div></section>
 <section class="sec kroki" id="jak"><div class="wrap">
  <h2>Jak to działa</h2>
  <div class="kgrid2">
   <ol class="klist">
    <li class="krok on" data-k="0"><span class="kn">1</span><div><h3>Przewodnik prowadzi Cię za rękę</h3><p>Każdy krok doświadczenia widzisz w układzie 3D: gdzie przyłożyć linijkę, co odczytać, dokąd przesunąć znacznik. Klikasz i patrzysz, jak to się robi, zamiast czytać instrukcję.</p><img class="kimgm" src="img/krok-1.jpg?v=${VERSION}" alt="Przewodnik 3D wskazuje punkt pod diodą na papierze milimetrowym" loading="lazy" width="1280" height="800"></div></li>
    <li class="krok" data-k="1"><span class="kn">2</span><div><h3>Mierzysz sam, jak w pracowni</h3><p>Przesuwasz, odchylasz, przepinasz przewody i kręcisz pokrętłami. Przyrządy mają rozdzielczość i szum prawdziwych, więc nikt nie poda Ci wyniku. Zmierzysz go sam.</p><img class="kimgm" src="img/krok-2.jpg?v=${VERSION}" alt="Zasilacz i dwa multimetry z odczytami podczas pomiaru charakterystyki żarówki" loading="lazy" width="1280" height="800"></div></li>
    <li class="krok" data-k="2"><span class="kn">3</span><div><h3>Od razu widzisz, co wyszło</h3><p>Tabela i wykres zbierają się na bieżąco. Tryb Nauka odsłania kąty, siły i ukryte wartości zestawu, więc od razu widzisz, gdzie był błąd i skąd wzięła się niepewność.</p><img class="kimgm" src="img/krok-3.jpg?v=${VERSION}" alt="Tryb Nauka: kąty padania i załamania oraz ukryte wartości układu" loading="lazy" width="1280" height="800"></div></li>
   </ol>
   <div class="kview" aria-hidden="true"><div class="kframe">
    <img src="img/krok-1.jpg?v=${VERSION}" alt="" class="on" width="1280" height="800"><img src="img/krok-2.jpg?v=${VERSION}" alt="" width="1280" height="800"><img src="img/krok-3.jpg?v=${VERSION}" alt="" width="1280" height="800">
   </div><div class="kdots"><i class="on"></i><i></i><i></i></div></div>
  </div>
  <div class="kcta"><button class="b bplay" data-go="of56-2-led-cd">Przejdź do laboratorium</button><a class="b b2" href="#zadania" data-p="zadania">Wszystkie doświadczenia</a></div>
 </div></section>
 <section class="sec alt dkogo"><div class="wrap"><div class="sech2"><h2>Dla kogo</h2><a class="b" href="#oferta" data-p="oferta">Zobacz ofertę</a></div><div class="cols3">${kogoHTML(nOf)}</div></div></section>
 <section class="sec ctasec"><div class="wrap"><div class="band"><div><h2>Porozmawiajmy o Twoich zajęciach</h2><p>Napisz, czego potrzebujesz. Odpowiemy i dopasujemy dostęp do Twoich zajęć.</p></div><a class="b" href="#kontakt" data-p="kontakt">Przejdź do kontaktu</a></div></div></section>
 ${footHTML()}</div>`}
function szkolyHTML(tasks,cur){const nOf=tasks.filter(t=>grupaOf(t)==="of").length,nLo=tasks.length-nOf;
 return`<div class="site">${navHTML(cur,"oferta")}
 <section class="zhead"><div class="wrap"><h1>Oferta</h1><p>Pracownia fizyczna na Twoje zajęcia: w szkole, na kółku olimpijskim, na korepetycjach stacjonarnych i online. Działa w przeglądarce, bez zakupu sprzętu i bez przygotowywania stanowisk.</p></div></section>
 <section class="sec ofkogo"><div class="wrap"><h2>Dla kogo</h2><div class="cols3">${kogoHTML(nOf)}</div></div></section>
 <section class="sec alt dkogo ofwave"><div class="wrap"><h2>Co dostajesz</h2><ul class="ofeat"><li><span class="ti" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 15h9"/></svg></span><b>Doświadczenia z matury rozszerzonej</b><span>Doświadczenia wymagane na maturze z fizyki, gotowe do przećwiczenia przed egzaminem.</span></li><li><span class="ti" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M9 20h6"/></svg></span><b>Zadania z Olimpiady Fizycznej</b><span>Ten sam sprzęt i ta sama fizyka co na prawdziwych zawodach, razem z pułapkami pomiarowymi.</span></li><li><span class="ti" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M7 8v3M11 8v4M15 8v3M19 8v4"/></svg></span><b>Uczeń mierzy sam</b><span>Aplikacja nie podaje wyniku. Przyrządy mają rozdzielczość i szum prawdziwych, więc liczy się niepewność.</span></li><li><span class="ti" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/></svg></span><b>Tryb Nauka</b><span>Siły, promienie, energia i ukryte parametry zestawu. Idealne do omówienia wyników po pomiarze.</span></li><li><span class="ti" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg></span><b>Jeden zestaw dla całej grupy</b><span>Każdy zestaw ma kod w adresie. Wysyłasz link i wszyscy mierzą na tych samych przyrządach.</span></li><li><span class="ti" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg></span><b>Bez instalacji</b><span>Chrome, Edge, Firefox i Safari na komputerze. Wersja na tablety jest w przygotowaniu.</span></li></ul></div></section>
 <section class="sec offaq"><div class="wrap faqw"><h2>Najczęstsze pytania</h2><div class="faq">
  <details><summary>Czy to oferta także dla prywatnego korepetytora?</summary><p>Tak. Dostęp dopasujemy do liczby uczniów, od jednej osoby po całą szkołę.</p></details>
  <details><summary>Czy trzeba coś instalować?</summary><p>Nie. Wystarczy przeglądarka na komputerze. Laboratorium można też dodać jako aplikację na pulpit.</p></details>
  <details><summary>Czy działa na tabletach i telefonach?</summary><p>Pełna wersja działa na komputerach. Wersja na tablety jest w przygotowaniu, a stronę i listę doświadczeń można już przeglądać na telefonie.</p></details>
  <details><summary>Czy każdy uczeń dostaje te same wyniki?</summary><p>Nie, jeśli tego nie chcesz. Każdy zestaw ma lekko inne parametry, jak prawdziwe przyrządy. Gdy grupa ma mierzyć ten sam zestaw, wystarczy wysłać jeden link.</p></details>
  <details><summary>Czy doświadczenia są zgodne z podstawą programową?</summary><p>Tak. Doświadczenia licealne odpowiadają wymaganiom doświadczalnym z podstawy programowej z fizyki dla zakresu rozszerzonego (2024).</p></details>
  <details><summary>Skąd pochodzą zadania olimpijskie?</summary><p>To zadania doświadczalne z Olimpiady Fizycznej. Układy, przyrządy i dane są takie jak na prawdziwych zawodach.</p></details></div></div></section>
 <section class="sec ctasec"><div class="wrap"><div class="band"><div><h2>Porozmawiajmy o Twoich zajęciach</h2><p>Napisz, czego potrzebujesz. Odpowiemy i dopasujemy dostęp do Twoich zajęć.</p></div><a class="b" href="#kontakt" data-p="kontakt">Przejdź do kontaktu</a></div></div></section>
 ${footHTML()}</div>`}
function oprojHTML(tasks,cur){return`<div class="site">${navHTML(cur,"o-projekcie")}
 <section class="zhead"><div class="wrap"><h1>O projekcie</h1><p>LaboClass powstał z prostej obserwacji: z fizyki doświadczalnej najwięcej uczy samodzielny pomiar, a do prawdziwej pracowni nie każdy ma dostęp.</p></div></section>
 <section class="sec"><div class="wrap prose"><h2>Po co</h2>
  <p>Zadania doświadczalne z Olimpiady Fizycznej i doświadczenia maturalne trudno ćwiczyć w domu: potrzebny jest sprzęt, czas na rozstawienie układu i ktoś, kto sprawdzi wynik. Symulacje, które pokazują gotową wartość na ekranie, nie uczą pomiaru.</p>
  <p>Tutaj układ wygląda i zachowuje się jak na stole w pracowni. Uczeń sam przesuwa, odchyla, przekłada przewody i odczytuje skale — a wynik zależy od tego, jak dokładnie to zrobi.</p>
  <h2>Zasady</h2><ul class="feats one">
  <li><b>Fizyka jak w rzeczywistości</b><span>Wahadło liczone bez przybliżenia małych kątów, żarówka z nagrzewającym się włóknem, dioda według równania Shockleya, odbicie według wzorów Fresnela. Każde doświadczenie ma testy, które porównują symulację ze wzorami i z wynikami Komitetu.</span></li>
  <li><b>Pomiar należy do ucznia</b><span>Aplikacja nie mierzy za ucznia. Przyrządy mają skończoną rozdzielczość i szum, więc liczy się niepewność pomiaru.</span></li>
  <li><b>Nauka osobno od pomiaru</b><span>Tryb Nauka pokazuje to, czego w pracowni nie widać: siły, promienie, energię i ukryte parametry. Włącza się go dopiero, gdy pomiar jest zrobiony.</span></li></ul>
  <h2>Co dalej</h2><p>Kolejne zadania z Olimpiady Fizycznej i doświadczenia z podstawy programowej, wersja na tablety oraz konta dla uczniów i nauczycieli.</p>
  <div class="hb"><a class="b" href="#zadania" data-p="zadania">Otwórz doświadczenia</a><a class="b b2" href="#kontakt" data-p="kontakt">Napisz do nas</a></div></div></section>
 ${footHTML()}</div>`}
function kontaktHTML(tasks,cur){return`<div class="site">${navHTML(cur,"kontakt")}
 <section class="zhead"><div class="wrap"><h1>Kontakt</h1><p>Pytania o doświadczenia, dostęp dla szkoły albo współpracę z firmą korepetytorską — napisz, odpowiemy.</p></div></section>
 <section class="sec"><div class="wrap kgrid"><form class="kform" id="kform" novalidate>
  <div class="frow2"><label>Imię i nazwisko<input name="imie" autocomplete="name" required></label><label>E-mail<input name="email" type="email" autocomplete="email" required></label></div>
  <div class="frow2"><label>Kim jesteś<select name="kto"><option>Szkoła</option><option>Firma korepetytorska</option><option>Korepetytor</option><option>Nauczyciel</option><option>Inne</option></select></label><label><span>Szkoła lub firma <span class="opt">(opcjonalnie)</span></span><input name="org" autocomplete="organization"></label></div>
  <label>Wiadomość<textarea name="msg" rows="6" maxlength="5000" required></textarea></label><label class="vh" aria-hidden="true">Nie wypełniaj<input name="www" tabindex="-1" autocomplete="off"></label>
  <p class="ferr" id="ferr" role="alert" hidden></p>
  <button class="b" type="submit">Wyślij wiadomość</button>
  <p class="fnote">Odpowiemy na podany adres e-mail. Dane z formularza wykorzystamy tylko do odpowiedzi na wiadomość.</p></form>
  <aside class="kside"><div class="tile"><h3>Dostęp dla szkoły lub firmy</h3><p>W wiadomości podaj, ilu uczniów i jakie zajęcia planujesz. Dopasujemy dostęp do Twojego programu.</p></div>
  ${KONTAKT?`<div class="tile"><h3>E-mail</h3><p><a href="mailto:${KONTAKT}">${KONTAKT}</a></p></div>`:""}</aside></div></section>
 ${footHTML()}</div>`}
let VIEW="kafelki";try{VIEW=localStorage.getItem("lab-widok2")||"kafelki"}catch(e){}   // nowy klucz: domyślnie siatka także u tych, którzy wcześniej wybrali listę
function zadHTML(tasks,cur){const nOf=tasks.filter(t=>grupaOf(t)==="of").length,nLo=tasks.length-nOf;
 return`<div class="site">${navHTML(cur,"zadania")}
 <section class="zhead"><div class="wrap"><div class="ztop"><h1>Doświadczenia</h1></div><p class="zsub">Zadania z Olimpiady Fizycznej i doświadczenia z matury rozszerzonej, odtworzone w 3D.</p>
</div></section>
 <section class="sec alt zlist"><div class="wrap">
  <div class="zpanel"><div class="zrow1"><div class="srch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="q" type="search" placeholder="Szukaj po nazwie, przyrządzie lub zjawisku" aria-label="Szukaj doświadczeń" autocomplete="off"></div>
   <div class="tr"><label class="sortl">Kategoria <select id="grp"><option value="">wszystkie (${tasks.length})</option><option value="of">Olimpiada Fizyczna (${nOf})</option><option value="lo">Matura rozszerzona (${nLo})</option></select></label><label class="sortl">Dział <select id="dz"><option value="">wszystkie</option>${DZIALY.map(d=>`<option value="${d}">${d}</option>`).join("")}</select></label><label class="sortl">Kolejność <select id="sort"><option value="">polecana</option><option value="az">nazwa A–Z</option><option value="rok">najnowsze</option></select></label>
   <div class="vt" role="group" aria-label="Widok"><button data-v="kafelki" aria-pressed="${VIEW==="kafelki"}" title="Kafelki"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/></svg><span>Kafelki</span></button><button data-v="lista" aria-pressed="${VIEW==="lista"}" title="Lista"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1.2"/><circle cx="4" cy="12" r="1.2"/><circle cx="4" cy="18" r="1.2"/></svg><span>Lista</span></button></div></div>
  </div></div>
  
  <p class="zcnt" aria-live="polite"></p><ul class="grid" id="zg"></ul><ul class="list" id="zl"></ul>
  <div class="empty" hidden><p>Nie ma doświadczeń pasujących do wyszukiwania.</p><button class="b b2" id="clr">Wyczyść filtry</button></div>
  <p class="nextup" id="soonh"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg><span>Kolejne doświadczenia dodamy <b>5 grudnia</b></span></p>
  ${nlHTML("Powiadomimy Cię o nowych doświadczeniach","Krótka wiadomość, gdy pojawią się nowe zadania. Bez spamu.","katalog")}</div></section>
 ${footHTML()}</div>`}
let TASKHASH="";
const rokOf=t=>{const m=(t.kicker||"").match(/(\d{4})(?:\/\d{2})?\s*$/)||(t.kicker||"").match(/(\d{4})/);return m?+m[1]:(grupaOf(t)==="lo"?2024:0)};
let NOLAB=false;   // doświadczenie z adresu nie zostało otwarte (brak dostępu)
function renderCatalog(tasks){const c=$("catalog");const cur=!NOLAB&&route&&tasks.some(t=>t.id===route.id)?route.id:null;
 const h=location.hash.replace(/^#/,""),page=h===""?"home":STRONY.some(x=>x[0]===h)?h:"zadania";
 const R={home:homeHTML,zadania:zadHTML,oferta:szkolyHTML,szkoly:szkolyHTML,"o-projekcie":oprojHTML,kontakt:kontaktHTML};
 c.innerHTML=R[page](tasks,cur);c.scrollTop=0;bindLogin();if(page==="home")initKroki(c);document.title=(page==="home"?"":STRONY.find(x=>x[0]===page)[1]+" — ")+"LaboClass";
 c.querySelectorAll(".kcb,.krb,[data-go]").forEach(b=>b.onclick=()=>{const id=b.dataset.id||b.dataset.go;if(cur===id){c.classList.remove("on");return}goTask(id)});
 const go=k=>{history.pushState(null,"",k==="home"?location.pathname+location.search:"#"+k);renderCatalog(tasks)};
 c.querySelectorAll("a[data-p]").forEach(a=>a.onclick=e=>{e.preventDefault();go(a.dataset.p)});
 const bg=$("burger");bg.onclick=()=>{const o=c.querySelector(".nav").classList.toggle("open");bg.setAttribute("aria-expanded",o)};
 const kf=$("kform");if(kf)kf.onsubmit=e=>{e.preventDefault();const f=new FormData(kf),er=$("ferr");const bad=!f.get("imie").trim()?"Podaj imię i nazwisko.":!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.get("email"))?"Podaj poprawny adres e-mail.":!f.get("msg").trim()?"Napisz treść wiadomości.":"";
  er.hidden=!bad;er.textContent=bad;if(bad)return;const btn=kf.querySelector("button[type=submit]");btn.disabled=true;
  fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(f))}).then(r=>r.json().then(j=>({r,j})))
   .then(({r,j})=>{if(r.ok){kf.innerHTML=`<div class="fok"><span class="ti" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><h2>Dziękujemy, wiadomość wysłana</h2><p>Odpowiemy na adres <b>${esc(f.get("email"))}</b>, zwykle w ciągu jednego dnia roboczego.</p></div>`;return}
    er.hidden=false;er.textContent=j.error==="limit"?"Wysłano już kilka wiadomości z tego adresu. Spróbuj ponownie za godzinę albo napisz na "+KONTAKT+".":"Sprawdź pola formularza i spróbuj ponownie."})
   .catch(()=>{er.hidden=false;er.textContent="Nie udało się wysłać. Sprawdź internet albo napisz na "+KONTAKT+"."}).finally(()=>{btn.disabled=false})};
 bindNL(c);const x=$("catX");if(x)x.onclick=()=>{if(TASKHASH&&location.hash!==TASKHASH)history.replaceState(null,"",TASKHASH);c.classList.remove("on")};
 if(page!=="zadania")return;
 let fg="",fd="",q="",so="";const zg=$("zg"),zl=$("zl"),idx=tasks.map((t,i)=>({t,i,k:norm([t.title,t.desc,t.kicker,(t.tags||[]).join(" "),(t.dzial||[]).join(" "),GRUPY[grupaOf(t)].n].join(" "))}));
 const apply=()=>{const ws=norm(q).split(/\s+/).filter(Boolean).map(w=>w.length>=5?w.slice(0,w.length-2):w);/* rdzeń słowa: „dioda” znajdzie też „diody” */let L=idx.filter(o=>(!fg||grupaOf(o.t)===fg)&&(!fd||(o.t.dzial||[]).includes(fd))&&ws.every(w=>o.k.includes(w)));
  if(so==="az")L=[...L].sort((a,b)=>a.t.title.localeCompare(b.t.title,"pl"));else if(so==="rok")L=[...L].sort((a,b)=>rokOf(b.t)-rokOf(a.t));
  zg.innerHTML=VIEW==="kafelki"?L.map(o=>card(o.t)).join(""):"";zl.innerHTML=VIEW==="lista"?L.map(o=>row(o.t)).join(""):"";zg.hidden=VIEW!=="kafelki";zl.hidden=VIEW!=="lista";
  c.querySelector(".zcnt").textContent=L.length===tasks.length?`${L.length} ${odm(L.length)} dostępnych`:`${L.length} z ${tasks.length} dostępnych doświadczeń`;
  c.querySelector(".empty").hidden=L.length>0;
  c.querySelectorAll(".krun").forEach(b=>b.onclick=e=>{e.stopPropagation();goTask(b.dataset.id)});
  c.querySelectorAll(".kprev").forEach(b=>b.onclick=e=>{e.stopPropagation();preview(b.dataset.id)});
  c.querySelectorAll(".kcb,.krb").forEach(b=>b.onclick=()=>{const id=b.dataset.id;if(cur===id){c.classList.remove("on");return}goTask(id)})};
 $("q").oninput=e=>{q=e.target.value;apply()};$("sort").onchange=e=>{so=e.target.value;apply()};
 $("grp").onchange=e=>{fg=e.target.value;apply()};
 $("dz").onchange=e=>{fd=e.target.value;apply()};
 c.querySelectorAll(".vt button").forEach(b=>b.onclick=()=>{VIEW=b.dataset.v;try{localStorage.setItem("lab-widok2",VIEW)}catch(e){}c.querySelectorAll(".vt button").forEach(x=>x.setAttribute("aria-pressed",x===b));apply()});
 $("clr").onclick=()=>{q="";fg="";fd="";$("q").value="";$("grp").value="";$("dz").value="";apply()};
 apply()}
// ukryte:true — zadanie znika z katalogu, strony głównej i liczników, ale działa z bezpośredniego linku (testy, praca nad nim)
const widoczne=()=>(window.LAB_TASKS||[]).filter(t=>!t.ukryte);
// podgląd treści zadania z katalogu: okno z rozmytym tłem, bez ładowania 3D (treści z zadania/tresci.js)
let TRESCI=null;const loadTresci=()=>TRESCI||(TRESCI=new Promise(r=>{if(window.LAB_TRESCI)return r(window.LAB_TRESCI);const s=document.createElement("script");s.src="zadania/tresci.js?v="+VERSION;s.onload=()=>r(window.LAB_TRESCI||{});s.onerror=()=>r({});document.head.appendChild(s)}));
function preview(id){const t=(window.LAB_TASKS||[]).find(x=>x.id===id);if(!t)return;let ov=document.getElementById("prevOv");
 if(!ov){ov=document.createElement("div");ov.className="ov";ov.id="prevOv";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.innerHTML='<div class="box" id="prevBox"></div>';document.body.appendChild(ov);
  ov.addEventListener("click",e=>{if(e.target===ov)closeP()});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&ov.classList.contains("on"))closeP()})}
 const prevFocus=document.activeElement;function closeP(){ov.classList.remove("on");document.body.classList.remove("noscroll");prevFocus&&prevFocus.focus&&prevFocus.focus()}
 loadTresci().then(all=>{const d=all[id],Z=d&&d.task,ul=(L,c)=>`<ul class="${c}">${L.map(x=>`<li>${x}</li>`).join("")}</ul>`;
  const html=`<div class="tzh"><div><div class="kick">${esc(edycja(t))}</div><h2>${esc(t.title)}</h2></div><button class="tzx" id="prevX" aria-label="Zamknij">×</button></div>`+
   (Z?`<section><h3>Wyposażenie</h3>${ul(Z.sprzet,"tzs")}</section><section><h3>Zadanie do wykonania</h3><ul class="tzz">${Z.zadania.map(([l,x])=>`<li${l?"":' class="solo"'}>${l?`<b>${l}</b>`:""}<span>${x}</span></li>`).join("")}</ul>${Z.dane&&Z.dane.length?`<div class="tzd"><b>Dane i założenia</b>${ul(Z.dane,"")}</div>`:""}</section>`
     :`<section><p>${esc(t.desc)}</p></section>`)+
   `<div class="tzf"><button class="btn so" id="prevBack">Wróć do listy</button><button class="btn sp" id="prevGo">${locked(id)?LOCK+"Zaloguj się, aby otworzyć":"Otwórz laboratorium"}</button></div>`;
  setMath(document.getElementById("prevBox"),html);document.getElementById("prevBox").scrollTop=0;
  ov.classList.add("on");document.body.classList.add("noscroll");
  document.getElementById("prevX").onclick=closeP;document.getElementById("prevBack").onclick=closeP;
  document.getElementById("prevGo").onclick=()=>{closeP();goTask(id)};document.getElementById("prevGo").focus()})}
/* „Jak to działa”: krok, który mija środek ekranu, staje się aktywny, a obok podmienia się kadr */
let KSCR=null;function initKroki(c){if(KSCR){c.removeEventListener("scroll",KSCR);KSCR=null}const L=[...c.querySelectorAll(".krok")],I=[...c.querySelectorAll(".kframe img")],D=[...c.querySelectorAll(".kdots i")],ol=c.querySelector(".klist");if(!L.length||!ol)return;
 let k0=-1,raf=0;const set=k=>{if(k===k0)return;k0=k;L.forEach((e,i)=>{e.classList.toggle("on",i===k);e.classList.toggle("done",i<k)});I.forEach((e,i)=>e.classList.toggle("on",i===k));D.forEach((e,i)=>e.classList.toggle("on",i===k))};
 const upd=()=>{raf=0;const n=L.map(e=>e.querySelector(".kn")),top=ol.getBoundingClientRect().top,cy=n.map(x=>{const r=x.getBoundingClientRect();return r.top+r.height/2-top}),
  mid=c.getBoundingClientRect().top+c.clientHeight*0.55-top,f=Math.max(0,Math.min(cy[cy.length-1]-cy[0],mid-cy[0]));
  ol.style.setProperty("--kf",f+"px");ol.style.setProperty("--k0",cy[0]+"px");ol.style.setProperty("--kl",(cy[cy.length-1]-cy[0])+"px");
  let k=0;cy.forEach((y,i)=>{if(cy[0]+f>=y-2)k=i});set(k)};
 KSCR=()=>{if(!raf)raf=requestAnimationFrame(upd)};c.addEventListener("scroll",KSCR,{passive:true});addEventListener("resize",KSCR);upd()}
function bindLogin(){const b=document.getElementById("navLogin");if(!b)return;if(AUTH.user){b.classList.add("me");b.lastChild.textContent=AUTH.user;b.onclick=e=>{e.stopPropagation();userMenu(b)}}else b.onclick=()=>openLogin()}
const toastC=m=>{let t=document.getElementById("ctoast");if(!t){t=document.createElement("div");t.id="ctoast";document.body.appendChild(t)}t.textContent=m;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("on"),2600)};
// ---------- konto: logowanie (serwer: worker/index.js) ----------
// Bez logowania działa tylko doświadczenie z płytą CD; pozostałe pliki serwer wydaje wyłącznie zalogowanym z ważnym dostępem.
const FREE=new Set(["of56-2-led-cd"]);
const LOCALDEV=location.protocol==="file:"||(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&location.port!=="8787");   // testy i podgląd bez serwera: wszystko otwarte
let AUTH={user:null,expires:null};
const locked=id=>!LOCALDEV&&!FREE.has(id)&&!AUTH.user;
const LOCK='<svg class="lk" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.2" y="7" width="9.6" height="7" rx="1.6"/><path d="M5.3 7V5.2a2.7 2.7 0 0 1 5.4 0V7"/></svg>';
function fetchMe(){if(LOCALDEV)return Promise.resolve();const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),5000);
 return fetch("/api/me",{credentials:"same-origin",cache:"no-store",signal:ctl.signal}).then(r=>r.json()).then(j=>{AUTH={user:j.user||null,expires:j.expires||null,expired:j.error==="expired"}}).catch(()=>{}).finally(()=>clearTimeout(tm))}
function goTask(id){if(locked(id)){openLogin(id);return}location.hash="#"+id}
const fdat=t=>new Date(t).toLocaleDateString("pl-PL",{day:"numeric",month:"long",year:"numeric"});
function openLogin(next,msg){let ov=document.getElementById("loginOv");const t=next&&(window.LAB_TASKS||[]).find(x=>x.id===next);
 if(!ov){ov=document.createElement("div");ov.className="ov";ov.id="loginOv";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-labelledby","lgH");document.body.appendChild(ov);
  ov.addEventListener("click",e=>{if(e.target===ov)closeLogin()});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&ov.classList.contains("on"))closeLogin()})}
 ov.innerHTML=`<form class="box lgbox" id="lgF" novalidate><button type="button" class="tzx" id="lgX" aria-label="Zamknij">×</button>
  <h2 id="lgH">${t?"Zaloguj się, aby otworzyć to doświadczenie":"Zaloguj się"}</h2>
  <p class="lgp">${t?`<b>${esc(t.title)}</b> jest dostępne dla szkół i firm z kontem LaboClass.`:"Dostęp do doświadczeń mają szkoły, korepetytorzy i firmy z kontem LaboClass."}</p>
  <label>Login<input id="lgU" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
  <label>Hasło<input id="lgP" type="password" autocomplete="current-password" required></label>
  <p class="lgm" id="lgM" role="alert">${msg||""}</p>
  <button class="b lgb" type="submit">Zaloguj się</button>
  <p class="lgf">Nie masz konta? <a href="#kontakt" id="lgK">Napisz do nas</a></p></form>`;
 ov.classList.add("on");setTimeout(()=>document.getElementById("lgU").focus(),30);
 document.getElementById("lgX").onclick=closeLogin;document.getElementById("lgK").onclick=closeLogin;
 document.getElementById("lgF").onsubmit=e=>{e.preventDefault();const u=document.getElementById("lgU").value.trim(),p=document.getElementById("lgP").value,m=document.getElementById("lgM"),b=ov.querySelector(".lgb");
  if(!u||!p){m.textContent="Wpisz login i hasło.";return}
  b.disabled=true;m.textContent="";fetch("/api/login",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:u,password:p})})
   .then(r=>r.json().then(j=>({r,j}))).then(({r,j})=>{
    if(r.ok){AUTH={user:j.user,expires:j.expires};closeLogin();if(next){location.hash="#"+next;return}renderCatalog(widoczne());toastC("Zalogowano jako "+j.user);return}
    m.textContent=j.error==="expired"?`Dostęp dla tego konta wygasł ${fdat(j.expires)}. Napisz do nas, a przedłużymy go.`:j.error==="limit"?"Za dużo prób logowania. Spróbuj ponownie za kwadrans.":"Nieprawidłowy login lub hasło."})
   .catch(()=>{m.textContent="Nie udało się połączyć z serwerem. Sprawdź internet i spróbuj ponownie."}).finally(()=>b.disabled=false)}}
function closeLogin(){const ov=document.getElementById("loginOv");if(ov)ov.classList.remove("on")}
function userMenu(b){let m=document.getElementById("umenu");if(m){m.remove();return}m=document.createElement("div");m.id="umenu";
 const d=AUTH.expires?Math.ceil((AUTH.expires-Date.now())/864e5):null;
 m.innerHTML=`<div class="umh">${esc(AUTH.user)}</div>${d!==null?`<div class="ums">Dostęp do ${fdat(AUTH.expires)}${d<=7?` (jeszcze ${d} ${d===1?"dzień":"dni"})`:""}</div>`:""}<button type="button" id="umOut">Wyloguj się</button>`;
 document.body.appendChild(m);const r=b.getBoundingClientRect();m.style.top=(r.bottom+8)+"px";m.style.right=Math.max(12,innerWidth-r.right)+"px";
 const off=e=>{if(!m.contains(e.target)){m.remove();document.removeEventListener("click",off,true)}};setTimeout(()=>document.addEventListener("click",off,true));
 document.getElementById("umOut").onclick=()=>fetch("/api/logout",{method:"POST",credentials:"same-origin"}).finally(()=>{AUTH={user:null,expires:null};m.remove();
  const inLab=!NOLAB&&route&&(window.LAB_TASKS||[]).some(t=>t.id===route.id);if(inLab&&!FREE.has(route.id)){location.hash="#zadania";return}renderCatalog(widoczne());toastC("Wylogowano")})}
async function boot(){const all=window.LAB_TASKS||[],tasks=widoczne();await fetchMe();renderCatalog(tasks);const isPage=h=>h===""||h==="#"||STRONY.some(x=>"#"+x[0]===h);
 window.addEventListener("hashchange",()=>{if(isPage(location.hash)&&!(route&&!NOLAB&&all.some(t=>t.id===route.id)))renderCatalog(tasks);else location.reload()});window.addEventListener("popstate",()=>{if(isPage(location.hash))renderCatalog(tasks)});
 const t=route&&all.find(t=>t.id===route.id);if(!t){$("catalog").classList.add("on");$("startOv").classList.remove("on");return}
 if(locked(t.id)){NOLAB=true;history.replaceState(null,"","#zadania");renderCatalog(tasks);$("catalog").classList.add("on");$("startOv").classList.remove("on");openLogin(t.id,AUTH.expired?"Dostęp dla tego konta wygasł. Napisz do nas, a przedłużymy go.":"");return}
 let z=route.z;if(!z){try{z=localStorage.getItem("lab-lastseed-"+t.id)}catch(e){}}if(!z)z=String(1000+Math.floor(Math.random()*899000));seed=+z;noiseR=rng(seed*7+3);
 try{localStorage.setItem("lab-lastseed-"+t.id,z)}catch(e){}if(location.hash!=="#"+t.id+"/"+z)history.replaceState(null,"","#"+t.id+"/"+z);
 TASKHASH=location.hash;const s=document.createElement("script");s.src=t.file+"?v="+VERSION;
 s.onerror=()=>{NOLAB=true;history.replaceState(null,"","#zadania");AUTH.user=null;renderCatalog(tasks);$("catalog").classList.add("on");$("startOv").classList.remove("on");openLogin(t.id,"Sesja wygasła albo dostęp się skończył. Zaloguj się ponownie.")};document.body.appendChild(s)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else setTimeout(boot,0);

// ---------- aplikacja instalowana (PWA) ----------
// Na wejściu proponujemy instalację: osobne okno ma więcej zasobów niż karta/okienko z innej aplikacji,
// działa na pełnym ekranie i offline. Chrome/Edge/Android: systemowe okno instalacji; iPhone/iPad: instrukcja.
let installEvt=null;
const standalone=()=>matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: window-controls-overlay)").matches||navigator.standalone===true;
const isIOS=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
if("serviceWorker"in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvt=e;showInstall()});
addEventListener("appinstalled",()=>{installEvt=null;hideInstall();try{localStorage.setItem("lab-installed","1")}catch(e){}});
function installDismissed(){try{return Date.now()-(+localStorage.getItem("lab-install-later")||0)<3*864e5}catch(e){return false}}
function hideInstall(){const b=document.getElementById("install");if(b)b.remove()}
function showInstall(){if(window.LAB_MOBILE||standalone()||installDismissed()||document.getElementById("install"))return;if(!installEvt&&!isIOS())return;
 const b=document.createElement("div");b.id="install";
 b.innerHTML=`<img src="icons/icon-192.png" alt=""><div class="it"><b>Zainstaluj laboratorium</b><span>${isIOS()&&!installEvt?"W Safari: <b>Udostępnij</b> → <b>Do ekranu początkowego</b>. ":""}Własne okno, pełny ekran, działa offline — płynniej i stabilniej niż w karcie przeglądarki.</span></div>
  <div class="ib">${installEvt?'<button class="btn p" id="instGo">Zainstaluj</button>':""}<button class="btn" id="instLater">Nie teraz</button></div>`;
 document.body.appendChild(b);
 if(installEvt)b.querySelector("#instGo").onclick=async()=>{const e=installEvt;installEvt=null;hideInstall();e.prompt();try{await e.userChoice}catch(_){}};
 b.querySelector("#instLater").onclick=()=>{try{localStorage.setItem("lab-install-later",String(Date.now()))}catch(e){}hideInstall()}}
setTimeout(showInstall,600); // iOS nie ma zdarzenia instalacji — pokazujemy instrukcję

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

// ---------- biblioteka sprzętu: elektronika (mierniki, zasilacz, przewody, elementy) ----------
// Wszystko stoi na blacie (z=0) i jest ustawione „frontem” do −y (do osoby przy stole). Szczegóły: docs/BIBLIOTEKA.md.
const RASTER=0.00254;   // raster płytki stykowej i nóżek elementów: 0,1 cala
// wyświetlacz LCD/LED: prostokąt pts=[lewy-górny, prawy-górny, prawy-dolny, lewy-dolny], tekst rysowany do tekstury
function wyswietlacz(pts,tekst,{tlo="#b7c2a3",kolor="#1d2420",swieci=false,w,h}={}){
 w=w??len(sub(pts[1],pts[0]));h=h??len(sub(pts[3],pts[0]));quadNow(pts,tlo,2);if(tekst==null||tekst==="")return;
 texQuadNow(pts,[0,0,1,0,1,1,0,1],"dyn:"+tekst+"|"+kolor+"|"+(w/h).toFixed(2),256,(g,S)=>{g.clearRect(0,0,S,S);const a=w/h;g.save();g.scale(1/a,1);const W=S*a;
  let fs=S*0.74;g.font=`700 ${Math.round(fs)}px "DejaVu Sans Mono","Consolas",monospace`;const tw=g.measureText(tekst).width;if(tw>W*0.86){fs*=W*0.86/tw;g.font=`700 ${Math.round(fs)}px "DejaVu Sans Mono","Consolas",monospace`}g.textAlign="right";g.textBaseline="middle";
  if(swieci){g.shadowColor=kolor;g.shadowBlur=S*0.06}g.fillStyle=kolor;g.fillText(tekst,W-S*0.12,S*0.56);g.restore()})}
const nozka=(a,b,kol="#c9ced4")=>cyl(a,b,0.00025,kol,{n:5,caps:false,metal:40,spec:0.5,shadow:false});
Object.assign(sprzet,{
 RASTER,
 // Multimetr cyfrowy (typu 830): c środek podstawy. odczyt: tekst na LCD ("" = wyłączony), pokretlo: kąt pokrętła [rad].
 // Gniazda (do przewodów): multimetr.gniazda(c) → {com, v, a10}, wtyki wchodzą pionowo.
 multimetr({c,odczyt="",pokretlo=0,opisy=null,tarcza=false}={}){const H=0.032,top=c.z+H;
  box(add(c,V(0,0,H/2)),mul(SX,0.039),mul(SY,0.072),mul(Z,H/2),"#e6b422",{amb:0.5,spec:0.2});
  box(add(c,V(0,0,H+0.0008)),mul(SX,0.033),mul(SY,0.066),mul(Z,0.0008),"#2a2e34",{amb:0.5,shadow:false});
  const z=top+0.0017;wyswietlacz([V(c.x-0.026,c.y+0.062,z),V(c.x+0.026,c.y+0.062,z),V(c.x+0.026,c.y+0.032,z),V(c.x-0.026,c.y+0.032,z)],odczyt);
  const k=V(c.x,c.y+0.002,z);cyl(k,add(k,V(0,0,0.006)),0.019,"#1c1f23",{n:24,amb:0.45,spec:0.3});const kt=add(k,V(0,0,0.0062));
  cyl(add(kt,V(0.0075*Math.sin(pokretlo),-0.0075*Math.cos(pokretlo),0)),add(kt,V(-0.0075*Math.sin(pokretlo),0.0075*Math.cos(pokretlo),0)),0.0028,"#33373d",{n:6,amb:0.5});
  cyl(add(kt,V(0.012*Math.sin(pokretlo),-0.012*Math.cos(pokretlo),0.0001)),add(kt,V(0.016*Math.sin(pokretlo),-0.016*Math.cos(pokretlo),0.0001)),0.0009,"#f2f2f2",{n:5,amb:0.9,caps:false,shadow:false});
  if(tarcza){sprzet.tarczaDMM(c,k);}else
  for(let i=0;i<12;i++){const t=i/12*2*Math.PI;stripNow(add(k,V(0.021*Math.sin(t),-0.021*Math.cos(t),0)),add(k,V(0.024*Math.sin(t),-0.024*Math.cos(t),0)),0.0006,"#d9dde2",3)}
  // opisy pokrętła: [kąt, tekst] — położenia wskazówki (kąt jak „pokretlo”), napis na zewnątrz kreski
  if(opisy)for(const[t,tx]of opisy){const p=add(k,V(0.0285*Math.sin(t),-0.0285*Math.cos(t),0.0001)),w=0.0036,h=0.0036;sprzet.napis([V(p.x-w,p.y+h,p.z),V(p.x+w,p.y+h,p.z),V(p.x+w,p.y-h,p.z),V(p.x-w,p.y-h,p.z)],tx,"#e8ebee")}
  const g=sprzet.gniazdaMultimetru(c);for(const[n,p]of Object.entries(g)){cyl(p,add(p,V(0,0,-0.0001)),0.0042,n==="v"?"#b8231b":"#15171a",{n:14,amb:0.6,shadow:false});cyl(add(p,V(0,0,-0.0002)),add(p,V(0,0,-0.0003)),0.0022,"#060708",{n:10,shadow:false})}},
 // Tarcza jak w typowym multimetrze (DT-830B): 20 położeń co 18°, od góry zgodnie z ruchem wskazówek zegara:
 // OFF, V⎓ 1000·200·20·2·200m, V~ 750·200, A⎓ 200µ·2m·20m·200m, 10A, hFE, dioda, Ω 200·2k·20k·200k·2M.
 // Położenie i (0…19) → kąt pokrętła DMM_POS(i). Opisy gniazd: 10A, COM, VΩmA.
 tarczaDMM(c,k){const L=["OFF","1000","200","20","2","200m","750","200","200µ","2m","20m","200m","10A","hFE","▸|","200","2k","20k","200k","2M"];
  for(let i=0;i<20;i++){const t=Math.PI-i*Math.PI/10,dx=Math.sin(t),dy=-Math.cos(t);stripNow(add(k,V(0.0205*dx,0.0205*dy,0)),add(k,V(0.023*dx,0.023*dy,0)),0.0005,"#d9dde2",3);
   const p=add(k,V(0.0272*dx,0.0272*dy,0.0001)),h=0.0026;sprzet.napis([V(p.x-h,p.y+h,p.z),V(p.x+h,p.y+h,p.z),V(p.x+h,p.y-h,p.z),V(p.x-h,p.y-h,p.z)],L[i],i>=8&&i<=12?"#f2c94c":"#e8ebee")}
  // nazwy sektorów
  for(const[t,tx]of[[Math.PI-3*Math.PI/10,"V⎓"],[Math.PI-6.5*Math.PI/10,"V~"],[Math.PI-9.5*Math.PI/10,"A⎓"],[Math.PI-17*Math.PI/10,"Ω"]]){const r=0.0322,p=add(k,V(Math.max(-0.0295,Math.min(0.0295,r*Math.sin(t))),-r*Math.cos(t),0.0001)),h=0.0025;
   sprzet.napis([V(p.x-h,p.y+h,p.z),V(p.x+h,p.y+h,p.z),V(p.x+h,p.y-h,p.z),V(p.x-h,p.y-h,p.z)],tx,"#7fc8ff")}
  const g=sprzet.gniazdaMultimetru(c);for(const[n,tx]of[["a10","10A"],["com","COM"],["v","VΩmA"]]){const q=add(g[n],V(0,0.0085,0)),h=0.0028;sprzet.napis([V(q.x-h,q.y+h,q.z),V(q.x+h,q.y+h,q.z),V(q.x+h,q.y-h,q.z),V(q.x-h,q.y-h,q.z)],tx,"#e8ebee")}},
 DMM_POS:i=>Math.PI-i*Math.PI/10,
 gniazdaMultimetru(c){const z=c.z+0.0348;return{a10:V(c.x-0.022,c.y-0.052,z),com:V(c.x,c.y-0.052,z),v:V(c.x+0.022,c.y-0.052,z)}},
 // Zasilacz laboratoryjny: c środek podstawy, U i I — teksty na wyświetlaczach. Zaciski: zasilacz.zaciski(c) → {plus, minus} (wtyk wchodzi w −y).
 // Pokrętła: zasilacz.pokretla(c) → {U, I} (punkty do chwytania).
 zasilacz({c,U="0.00",I="0.000",kU=0,kI=0,cc=null}={}){const hx=0.105,hy=0.13,hz=0.07,f=c.y-hy;
  box(add(c,V(0,0,hz)),mul(SX,hx),mul(SY,hy),mul(Z,hz),"#c9ccd1",{amb:0.5,spec:0.25,cols:["#c9ccd1","#c9ccd1","#c9ccd1","#30343a","#d3d6da","#c9ccd1"]});
  const y=f-0.0004;wyswietlacz([V(c.x-0.088,y,c.z+0.124),V(c.x-0.012,y,c.z+0.124),V(c.x-0.012,y,c.z+0.096),V(c.x-0.088,y,c.z+0.096)],U,{tlo:"#140b0a",kolor:"#ff3b2f",swieci:true});
  wyswietlacz([V(c.x+0.012,y,c.z+0.124),V(c.x+0.088,y,c.z+0.124),V(c.x+0.088,y,c.z+0.096),V(c.x+0.012,y,c.z+0.096)],I,{tlo:"#0a120b",kolor:"#3cff6a",swieci:true});
  // lampki trybu pracy: CV (stałe napięcie) nad pokrętłem U, CC (ograniczenie prądu) nad pokrętłem I
  if(cc!=null){const kq=sprzet.pokretlaZasilacza(c);for(const[k,on,col,lab]of[[kq.U,!cc,"#3cff6a","CV"],[kq.I,cc,"#ff3b2f","CC"]]){const p=V(k.x+0.024,f,c.z+0.078);
   cyl(p,add(p,V(0,-0.003,0)),0.0032,on?col:"#2a2d31",{n:12,amb:on?1:0.4,spec:0.5,shadow:false});
   sprzet.napis([V(p.x-0.008,f-0.0004,p.z+0.0145),V(p.x+0.008,f-0.0004,p.z+0.0145),V(p.x+0.008,f-0.0004,p.z+0.0045),V(p.x-0.008,f-0.0004,p.z+0.0045)],lab,"#d9dce0")/* kafelek prawie kwadratowy — litery bez spłaszczenia */}}
  const kp=sprzet.pokretlaZasilacza(c);for(const[k,a]of[[kp.U,kU],[kp.I,kI]]){cyl(V(k.x,f,k.z),V(k.x,f-0.016,k.z),0.012,"#1b1d21",{n:20,amb:0.45,spec:0.35});
   const u=V(Math.sin(a),0,Math.cos(a));box(add(V(k.x,f-0.0163,k.z),mul(u,0.0075)),mul(u,0.003),mul(SX.x?V(-u.z,0,u.x):SX,0.0007),mul(SY,0.0003),"#f2f2f2",{amb:0.95,shadow:false})}
  const zc=sprzet.zaciskiZasilacza(c);for(const[n,p]of Object.entries(zc)){const col=n==="plus"?"#c0271d":"#16181b";cyl(V(p.x,f,p.z),V(p.x,f-0.008,p.z),0.0075,col,{n:16,amb:0.55,spec:0.4});
   cyl(V(p.x,f-0.008,p.z),V(p.x,f-0.0082,p.z),0.0021,"#050505",{n:10,shadow:false})}
  for(const[x,col,pl]of[[0.082,"#c0271d",1],[0.056,"#222",0]]){stripNow(V(c.x+x-0.004,y,c.z+0.052),V(c.x+x+0.004,y,c.z+0.052),0.0011,col,3);if(pl)stripNow(V(c.x+x,y,c.z+0.048),V(c.x+x,y,c.z+0.056),0.0011,col,3)}},
 pokretlaZasilacza(c){return{U:V(c.x-0.05,c.y-0.13,c.z+0.06),I:V(c.x+0.02,c.y-0.13,c.z+0.06)}},
 zaciskiZasilacza(c){return{plus:V(c.x+0.082,c.y-0.13-0.008,c.z+0.035),minus:V(c.x+0.056,c.y-0.13-0.008,c.z+0.035)}},
 // Przewód z wtykami: a, b — końce wtyków (w gnieździe / na zacisku), kA, kB — kierunek, w którym wtyk wychodzi z gniazda.
 // wtyk: "banan" (mierniki, zasilacz), "krokodyl" (zacisk na blaszce), "pin" (płytka stykowa). Przewód leży na stole i sam się układa.
 przewod({a,b,kA=Z,kB=Z,kolor="#c0271d",wtykA="banan",wtykB="banan",luz=0.25,bok=0.4,przez=null}={}){
  const wt=(p,k,typ)=>{if(typ==="pin"){cyl(p,add(p,mul(k,0.006)),0.00032,"#c9ced4",{n:5,metal:40,caps:false});cyl(add(p,mul(k,0.006)),add(p,mul(k,0.014)),0.0011,"#222",{n:8});return add(p,mul(k,0.014))}
   if(typ==="krokodyl"){   // krokodylek: dwie ząbkowane szczęki zaciśnięte na tym, co trzyma (końcówki 3 mm za punktem p), oś w osłonce, izolacyjna osłonka w kolorze przewodu
    const s=nrm(cross(k,Z).x||cross(k,Z).y?cross(k,Z):SX),u=nrm(cross(k,s)),M="#c3c8ce",mo={metal:45,spec:0.7},q=add(p,mul(k,-0.003));
    for(const sg of[-1,1]){const t=0.05*sg,d=nrm(add(mul(k,Math.cos(t)),mul(u,Math.sin(t)))),c0=add(add(q,mul(d,0.0085)),mul(u,sg*0.0009));
     box(c0,mul(d,0.0085),mul(s,0.0019),mul(nrm(cross(d,s)),0.0004),M,mo);
     for(let j=0;j<3;j++)box(add(add(q,mul(d,0.001+j*0.002)),mul(u,sg*0.0004)),mul(d,0.0004),mul(s,0.0019),mul(u,0.0003),"#9ea4ab",mo)}   // ząbki od środka
    cyl(add(add(q,mul(k,0.016)),mul(s,-0.0024)),add(add(q,mul(k,0.016)),mul(s,0.0024)),0.0011,"#8f959c",{n:8,metal:40});
    cyl(add(q,mul(k,0.015)),add(q,mul(k,0.034)),0.0046,kolor,{n:14,r1:0.0027,amb:0.5,spec:0.35});
    cyl(add(q,mul(k,0.034)),add(q,mul(k,0.038)),0.0027,kolor,{n:10,amb:0.5,spec:0.3});return add(q,mul(k,0.038))}
   cyl(p,add(p,mul(k,0.004)),0.0017,"#b9bec4",{n:8,metal:40,spec:0.6,caps:false});cyl(add(p,mul(k,0.004)),add(p,mul(k,0.026)),0.0042,kolor,{n:12,amb:0.5,spec:0.35,r1:0.0034});return add(p,mul(k,0.026))};
  const A=wt(a,kA,wtykA),B=wt(b,kB,wtykB);
  // przez: punkty, którymi ma biec przewód (np. wzdłuż ramienia i pręta statywu, po stole za statywem). Odcinki proste, narożniki łagodnie zaokrąglone — bez pętli i „lewitowania”; nigdy pod blatem
  if(przez&&przez.length){const K=[A,add(A,mul(kA,0.012)),...przez,add(B,mul(kB,0.012)),B],Q=[K[0]];
   const seg=(p,q)=>{const n=Math.max(1,Math.round(len(sub(q,p))/0.01));for(let j=1;j<=n;j++)Q.push(add(p,mul(sub(q,p),j/n)))};
   let cur=K[0];for(let i=1;i<K.length-1;i++){const P0=K[i-1],P1=K[i],P2=K[i+1],l1=len(sub(P1,P0)),l2=len(sub(P2,P1)),r=Math.min(0.02,0.45*l1,0.45*l2);
    const a1=add(P1,mul(nrm(sub(P0,P1)),r)),a2=add(P1,mul(nrm(sub(P2,P1)),r));seg(cur,a1);for(let j=1;j<=6;j++){const t=j/6,u=1-t;Q.push(add(add(mul(a1,u*u),mul(P1,2*u*t)),mul(a2,t*t)))}cur=a2}
   seg(cur,K[K.length-1]);
   for(let i=0;i<Q.length-1;i++){const p=V(Q[i].x,Q[i].y,Math.max(0.0018,Q[i].z)),q=V(Q[i+1].x,Q[i+1].y,Math.max(0.0018,Q[i+1].z));if(len(sub(q,p))>1e-6)cyl(p,q,0.0016,kolor,{n:8,amb:0.5,spec:0.3,seg:1})}return}
  const d=len(sub(B,A)),reach=Math.max(0.03,d*luz+0.03);
  const C1=add(A,mul(kA,reach)),C2=add(B,mul(kB,reach));const side=mul(nrm(cross(sub(B,A),Z)),d*bok*0.25);
  const pts=[];const N=Math.max(12,Math.round(d/0.01));for(let i=0;i<=N;i++){const t=i/N,u=1-t;let p=add(add(mul(A,u*u*u),mul(C1,3*u*u*t)),add(mul(C2,3*u*t*t),mul(B,t*t*t)));
   p=add(p,mul(side,Math.sin(Math.PI*t)));const zf=p.z-(reach*1.2+d*0.6)*Math.sin(Math.PI*t);p=V(p.x,p.y,i===0||i===N?p.z:Math.max(0.0018,Math.min(p.z,zf)));pts.push(p)}
  for(let i=0;i<N;i++)cyl(pts[i],pts[i+1],0.0016,kolor,{n:8,amb:0.5,spec:0.3,seg:1})},
 // Płytka stykowa (30 kolumn × 2×5 rzędów + szyny). dziura(c,kol,rz): rz 0–4 = a–e (bliżej), 5–9 = f–j.
 plytkaStykowa({c}={}){const hx=0.0425,hy=0.0285,h=0.0085,z=c.z+h;box(add(c,V(0,0,h/2)),mul(SX,hx),mul(SY,hy),mul(Z,h/2),"#f1f0ea",{amb:0.6,spec:0.15});
  const area=(y0,y1,nx)=>{const x0=c.x-15*RASTER,x1=x0+nx*RASTER,ny=Math.round((y1-y0)/RASTER);
   texQuadNow([V(x0,y0,z),V(x1,y0,z),V(x1,y1,z),V(x0,y1,z)],[0,0,nx,0,nx,ny,0,ny],"dziurka",64,(g,S)=>{g.clearRect(0,0,S,S);g.fillStyle="rgba(40,40,40,.85)";g.fillRect(S*0.32,S*0.32,S*0.36,S*0.36)})};
  const d0=sprzet.dziura(c,0,0),d9=sprzet.dziura(c,0,9);area(d0.y-RASTER/2,d0.y+4.5*RASTER,30);area(d9.y-4.5*RASTER,d9.y+RASTER/2,30);
  quadNow([V(c.x-hx+0.002,c.y-0.0012,z),V(c.x+hx-0.002,c.y-0.0012,z),V(c.x+hx-0.002,c.y+0.0012,z),V(c.x-hx+0.002,c.y+0.0012,z)],"#d6d4cc",2);
  for(const[s,col]of[[-1,"#2f62c6"],[1,"#d0352b"]]){const y=c.y+s*(hy-0.0035);stripNow(V(c.x-hx+0.004,y,z),V(c.x+hx-0.004,y,z),0.0006,col,2);
   const yy=c.y+s*(hy-0.0075);stripNow(V(c.x-hx+0.004,yy,z),V(c.x+hx-0.004,yy,z),0.0006,s<0?"#d0352b":"#2f62c6",2)}},
 dziura(c,kol,rz){const y=rz<5?c.y-0.0035-(4-rz)*RASTER:c.y+0.0035+(rz-5)*RASTER;return V(c.x+(kol-14.5)*RASTER,y,c.z+0.0085)},
 // Opornik osiowy: a, b — punkty, gdzie nóżki wchodzą w płytkę/stół; paski: kolory pasków (np. 330 Ω: pomarańcz, pomarańcz, brąz, złoty).
 opornik({a,b,paski=["#e07b1f","#e07b1f","#7a4a1f","#c9a64a"],h=0.004,korpus="#d9c79a"}={}){const m=mul(add(a,b),0.5),u=nrm(sub(b,a)),L=0.0063,top=add(m,V(0,0,h));
  const e1=add(top,mul(u,-L/2)),e2=add(top,mul(u,L/2));if(h>0){nozka(a,add(a,V(0,0,h)));nozka(b,add(b,V(0,0,h)))}nozka(add(a,V(0,0,h)),e1);nozka(e2,add(b,V(0,0,h)));   /* h = 0: leży na stole, nóżki proste */
  cyl(add(e1,mul(u,0.0004)),add(e2,mul(u,-0.0004)),0.0012,korpus,{n:12,amb:0.55,spec:0.25});cyl(e1,add(e1,mul(u,0.0012)),0.00135,korpus,{n:12,r1:0.0013});cyl(add(e2,mul(u,-0.0012)),e2,0.0013,korpus,{n:12,r1:0.00135});
  paski.forEach((col,i)=>{if(!col)return;const t=i<3?-0.0021+i*0.0011:0.0021;cyl(add(top,mul(u,t-0.00035)),add(top,mul(u,t+0.00035)),0.00128,col,{n:12,caps:false,amb:0.55})})},
 // Dioda LED 5 mm stojąca na nóżkach: a — anoda (dłuższa nóżka), k — katoda. swieci: 0–1 (jasność).
 led({a,k,kolor="#e3261c",swieci=0,h=0.012}={}){const m=mul(add(a,k),0.5),top=add(m,V(0,0,h));nozka(a,add(a,V(0,0,h)));nozka(k,add(k,V(0,0,h)));
  const lit=Math.max(0,Math.min(1,swieci)),o={n:16,amb:0.45+0.55*lit,spec:0.5,alpha:0.85};
  cyl(top,add(top,V(0,0,0.001)),0.0029,kolor,{...o,n:16});cyl(add(top,V(0,0,0.001)),add(top,V(0,0,0.0065)),0.0025,kolor,o);
  cyl(add(top,V(0,0,0.0065)),add(top,V(0,0,0.0083)),0.0025,kolor,{...o,r1:0.0008});
  if(lit>0.02)sphere(add(top,V(0,0,0.0055)),0.004+0.005*lit,kolor,{alpha:0.08+0.14*lit,amb:1,shadow:false,nl:10,n:16})},
 // Kondensator elektrolityczny stojący: c — środek między nóżkami (na płytce/stole).
 kondensator({c,r=0.004,h=0.011,kolor="#24477e"}={}){const z0=c.z+0.003;nozka(add(c,V(-0.001,0,0)),add(c,V(-0.001,0,0.003)));nozka(add(c,V(0.0015,0,0)),add(c,V(0.0015,0,0.003)));
  cyl(V(c.x,c.y,z0),V(c.x,c.y,z0+h),r,kolor,{n:18,amb:0.5,spec:0.45,capCol:"#b9bfc6"});box(V(c.x,c.y-r*0.97,z0+h/2),mul(SX,0.0012),mul(SY,0.0005),mul(Z,h/2-0.0006),"#b9c6d6",{amb:0.6,shadow:false})},
 // Tranzystor w obudowie TO-92: c — środkowa nóżka.
 tranzystor({c,h=0.006}={}){for(const dx of[-RASTER,0,RASTER])nozka(add(c,V(dx,0,0)),add(c,V(dx,0,h)));const b=add(c,V(0,0,h));
  box(add(b,V(0,-0.0004,0.0026)),mul(SX,0.0024),mul(SY,0.0006),mul(Z,0.0026),"#1d1f22",{amb:0.45});cyl(add(b,V(0,0.0002,0)),add(b,V(0,0.0002,0.0052)),0.0023,"#1d1f22",{n:14,amb:0.45,spec:0.35})},
 // Bateria płaska 4,5 V (3R12): c środek podstawy; blaszki: bateriaPlaska.blaszki(c) → {plus (krótka), minus (długa)}.
 bateriaPlaska({c}={}){const hz=0.0325;box(add(c,V(0,0,hz)),mul(SX,0.031),mul(SY,0.011),mul(Z,hz),"#d23a2a",{amb:0.5,spec:0.3,cols:["#d23a2a","#d23a2a","#d23a2a","#d23a2a","#2a2c30","#d23a2a"]});
  stripNow(V(c.x-0.0312,c.y-0.0112,c.z+0.02),V(c.x+0.0312,c.y-0.0112,c.z+0.02),0.012,"#f0c419",2);
  const bl=sprzet.blaszkiBaterii(c);box(add(bl.plus,V(0,0,-0.006)),mul(SX,0.003),mul(SY,0.0003),mul(Z,0.006),"#d8b45a",{metal:40,spec:0.6});
  const mm=bl.minus;box(add(mm,V(0,0,-0.0125)),mul(SX,0.003),mul(SY,0.0003),mul(Z,0.0125),"#d8b45a",{metal:40,spec:0.6})},
 blaszkiBaterii(c){return{plus:V(c.x-0.014,c.y,c.z+0.077),minus:V(c.x+0.014,c.y,c.z+0.09)}},
 // Bateria AA (R6) leżąca: c środek, os — kierunek do bieguna +.
 bateriaAA({c,os=SX}={}){const r=0.007,L=0.05,a=add(c,mul(os,-L/2)),b=add(c,mul(os,L/2));const lift=V(0,0,r);
  cyl(add(a,lift),add(a,add(lift,mul(os,0.03))),r,"#1f2a3a",{n:18,amb:0.45,spec:0.5,capCol:"#b9bfc6"});cyl(add(a,add(lift,mul(os,0.03))),add(b,lift),r,"#c9a23a",{n:18,amb:0.45,spec:0.5,capCol:"#b9bfc6"});
  cyl(add(b,lift),add(b,add(lift,mul(os,0.0015))),0.0025,"#c4c9cf",{n:12,metal:40})},
 // Magnes neodymowy (walec): c środek podstawy.
 magnes({c,r=0.006,h=0.003}={}){cyl(c,add(c,V(0,0,h)),r,"#c3c8ce",{n:24,metal:60,spec:0.8,amb:0.35})},
 // Żarówka 3,5 V w oprawce: c środek podstawy. swieci 0–1.
 // Żarówka w oprawce na podstawce (jak w szkolnym zestawie): podstawka, gwint oprawki, bańka z widocznym żarnikiem,
 // dwa zaciski śrubowe po bokach podstawki (±x) — punkty styku: sprzet.zaciskiZarowki(c)
 zarowka({c,swieci=0,kolor="#ffe680"}={}){const lit=Math.max(0,Math.min(1,swieci)),z0=c.z;
  box(add(c,V(0,0,0.004)),mul(SX,0.028),mul(SY,0.016),mul(Z,0.004),"#3b4048",{amb:0.5,spec:0.25});
  cyl(add(c,V(0,0,0.008)),add(c,V(0,0,0.017)),0.0075,"#2b2e33",{n:18,amb:0.45});
  cyl(add(c,V(0,0,0.017)),add(c,V(0,0,0.022)),0.0052,"#c9ced4",{n:14,metal:45,spec:0.6});
  // bańka: szyjka i kula, przezroczyste
  cyl(add(c,V(0,0,0.022)),add(c,V(0,0,0.026)),0.0052,"#eef2f5",{n:16,r1:0.0075,alpha:0.3,amb:0.7+0.3*lit,caps:false,shadow:false});
  sphere(add(c,V(0,0,0.033)),0.0095,"#eef2f5",{alpha:0.22,amb:0.7+0.3*lit,shadow:false,nl:12,n:20});
  // druciki podtrzymujące i żarnik (poziomy)
  const fc=lit>0.05?kolor:"#5a5a5a";for(const s of[-1,1])cyl(add(c,V(s*0.0022,0,0.022)),add(c,V(s*0.0022,0,0.033)),0.00025,"#9aa1a9",{n:4,caps:false,shadow:false});
  cyl(add(c,V(-0.0024,0,0.033)),add(c,V(0.0024,0,0.033)),0.0006,fc,{n:6,amb:0.35+0.65*lit,shadow:false});
  if(lit>0.05){sphere(add(c,V(0,0,0.033)),0.006+0.007*lit,kolor,{alpha:0.12+0.14*lit,amb:1,shadow:false,nl:10,n:18});sphere(add(c,V(0,0,0.033)),0.0025,kolor,{alpha:0.5*lit,amb:1,shadow:false,nl:8,n:12})}
  // zaciski śrubowe (mosiężna śruba z radełkowaną nakrętką) — po bokach podstawki
  // zaciski: śruba z nakrętką, pod nią mosiężna blaszka-łapka wystająca w bok (±x) i do tyłu (+y) — na łapki zakłada się krokodylki
  for(const s of[-1,1]){const p=add(c,V(s*0.019,0,0.008));box(add(p,V(s*0.006,0,0.0004)),mul(SX,0.008),mul(SY,0.0022),mul(Z,0.0004),"#c9a64a",{metal:40,spec:0.6});
   box(add(p,V(0,0.008,0.0004)),mul(SX,0.0022),mul(SY,0.006),mul(Z,0.0004),"#c9a64a",{metal:40,spec:0.6});
   cyl(add(p,V(0,0,0.0008)),add(p,V(0,0,0.0032)),0.0032,"#b89540",{n:6,metal:40,spec:0.6});cyl(add(p,V(0,0,0.0032)),add(p,V(0,0,0.006)),0.0014,"#c9a64a",{n:8,metal:40})}},
 zaciskiZarowki(c){const z=c.z+0.0084;return{a:V(c.x-0.031,c.y,z),b:V(c.x+0.031,c.y,z),av:V(c.x-0.019,c.y+0.012,z),bv:V(c.x+0.019,c.y+0.012,z)}}   // końce łapek: w bok (prąd) i do tyłu (woltomierz)
,
 // Stoper elektroniczny leżący na stole: c środek podstawy, czas [s] — wyświetlany jak na prawdziwym stoperze (mm:ss.ss).
 // obrot: stoper obrócony o 180° (wyświetlacz czytelny od strony +y)
 stoper({c,czas=0,biegnie=false,obrot=false}={}){const t=Math.max(0,czas),m=Math.floor(t/60),sx=(t-60*m).toFixed(2).padStart(5,"0"),k=obrot?-1:1,P=(dx,dy,z)=>V(c.x+k*dx,c.y+k*dy,z??c.z);
  box(add(c,V(0,0,0.007)),mul(SX,0.03),mul(SY,0.038),mul(Z,0.007),"#2f3d52",{amb:0.5,spec:0.35});cyl(P(0,0.038,c.z+0.007),P(0,0.046,c.z+0.007),0.004,"#9aa2ab",{n:10,metal:40});
  const z=c.z+0.0142;wyswietlacz([P(-0.024,0.026,z),P(0.024,0.026,z),P(0.024,0.004,z),P(-0.024,0.004,z)],String(m).padStart(2,"0")+":"+sx);
  for(const[dx,col]of[[-0.014,"#c0392b"],[0.014,"#3a7d44"]])cyl(P(dx,-0.018,z-0.0005),P(dx,-0.018,z+0.0018),0.0055,col,{n:14,amb:0.5});
  if(biegnie)stripNow(P(0.02,0.0015,z),P(0.023,0.0015,z),0.0016,"#e74c3c",3)},
 // Napis (cyfry, znaczki) na powierzchni: pts jak w wyświetlaczu, tekst jasny/ciemny, tło przezroczyste.
 napis(pts,tekst,kolor="#f2f2f2"){texQuadNow(pts,[0,0,1,0,1,1,0,1],"lbl:"+tekst+"|"+kolor,128,(g,S)=>{g.clearRect(0,0,S,S);g.fillStyle=kolor;g.font=`700 ${Math.round(S*0.8)}px system-ui,sans-serif`;const tw=g.measureText(tekst).width;if(tw>S*0.94)g.font=`700 ${Math.round(S*0.8*S*0.94/tw)}px system-ui,sans-serif`;g.textAlign="center";g.textBaseline="middle";g.fillText(tekst,S/2,S*0.55)})}
});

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
 if(s.cam){viewOff();goCam(s.cam(),s.camMs||1400)}setMode(s.nauka?"nauka":"pomiar");forceRedraw();tourRender()}
function tourAct(){const s=T.tour.steps[TOUR.i];if(!s.ruch)return;if(TOUR.done||TOUR.run){if(T.tour.restore&&TOUR.snaps[TOUR.i])T.tour.restore(JSON.parse(JSON.stringify(TOUR.snaps[TOUR.i])));if(s.cam)goCam(s.cam(),500)}
 TOUR.run=true;TOUR.done=false;TOUR.k=s.ruch.speed||1;s.ruch.start&&s.ruch.start();forceRedraw();tourRender()}
function tourTick(dt){if(!TOUR)return;const s=T.tour.steps[TOUR.i];if(!s)return;
 if(TOUR.run&&s.ruch){if(s.ruch.tick()){TOUR.run=false;TOUR.done=true;TOUR.k=1;tourRender()}}
 if((TOUR._r=(TOUR._r||0)+dt)>0.25){TOUR._r=0;tourLive()}}
// wykres: „ładne” podziałki (1–2–2,5–5), maks. ~5 kresek na oś, oddech wokół punktów; indeksy w podpisach: U_D → U z indeksem D
function niceTicks(a,b,n){const raw=(b-a)/n,p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p,st=(f<1.5?1:f<2.25?2:f<3.5?2.5:f<7.5?5:10)*p;const r=[];for(let v=Math.ceil(a/st-1e-9)*st;v<=b+1e-9;v+=st)r.push(+v.toFixed(10));return{r,dec:Math.max(0,-Math.floor(Math.log10(st)+1e-9)+(st/p===2.5?1:0))}}
const svgLab=t=>esc(t).replace(/([A-Za-zλ])_([A-Za-z0-9]+)/g,'<tspan font-style="italic">$1</tspan><tspan baseline-shift="sub" font-size="80%">$2</tspan>');
function tourPlot(){const p=T.tour.plot&&T.tour.plot();if(!p||p.pts.length<2)return"";const W=340,H=250,m={l:54,r:16,t:16,b:50};
 const xs=p.pts.map(q=>q[0]),ys=p.pts.map(q=>q[1]);let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);const px=(x1-x0)*0.18||0.1,py=(y1-y0)*0.22||0.1;x0-=px;x1+=px;y0-=py;y1+=py;
 const X=x=>m.l+(x-x0)/(x1-x0)*(W-m.l-m.r),Y=y=>H-m.b-(y-y0)/(y1-y0)*(H-m.t-m.b);const tx=niceTicks(x0,x1,4),ty=niceTicks(y0,y1,4);
 let g=`<svg viewBox="0 0 ${W} ${H}" class="tplot" role="img" aria-label="${esc(p.xl)} i ${esc(p.yl)}"><rect x="${m.l}" y="${m.t}" width="${W-m.l-m.r}" height="${H-m.t-m.b}" class="bg"/>`;
 for(const v of tx.r)g+=`<line x1="${X(v)}" y1="${m.t}" x2="${X(v)}" y2="${H-m.b}" class="gl"/><text x="${X(v)}" y="${H-m.b+18}" text-anchor="middle">${fmt(v,tx.dec)}</text>`;
 for(const v of ty.r)g+=`<line x1="${m.l}" y1="${Y(v)}" x2="${W-m.r}" y2="${Y(v)}" class="gl"/><text x="${m.l-8}" y="${Y(v)+4}" text-anchor="end">${fmt(v,ty.dec)}</text>`;
 if(p.fit){const cx=v=>Math.max(m.l,Math.min(W-m.r,v));g+=`<line x1="${X(x0)}" y1="${Y(p.fit.b+p.fit.a*x0)}" x2="${X(x1)}" y2="${Y(p.fit.b+p.fit.a*x1)}" class="fit" clip-path="url(#tpc)"/>`}
 for(const[x,y]of p.pts)g+=`<circle cx="${X(x)}" cy="${Y(y)}" r="4.2" class="pt"/>`;
 return g+`<clipPath id="tpc"><rect x="${m.l}" y="${m.t}" width="${W-m.l-m.r}" height="${H-m.t-m.b}"/></clipPath><text x="${(W+m.l-m.r)/2}" y="${H-8}" text-anchor="middle" class="ax">${svgLab(p.xl)}</text><text x="14" y="${(H-m.b+m.t)/2}" text-anchor="middle" class="ax" transform="rotate(-90 14 ${(H-m.b+m.t)/2})">${svgLab(p.yl)}</text></svg>`}
const tv=v=>typeof v==="function"?v():v;
function tourLive(){if(!TOUR)return;const s=T.tour.steps[TOUR.i];setMath($("tourTxt"),tv(s.text))
 const tb=T.tour.table,rows=tb?tb.rows():[],cols=tb?tv(tb.cols):[];const k=JSON.stringify(rows)+cols.join();if(k!==TOUR._rows){TOUR._rows=k;
  $("tourData")._src=null;$("tourData").innerHTML=(rows.length?`<table class="ttab"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table>`:`<p class="tempty">Pomiary pojawią się tutaj.</p>`)+tourPlot();const td=$("tourData");if(/\$/.test(td.innerHTML)){const h=td.innerHTML;td._src=null;setMath(td,h)}}}
function tourRender(){if(!TOUR)return;const S=T.tour.steps,s=S[TOUR.i],n=S.length,last=TOUR.i===n-1;const zap=s.zapis||[];
 const act=s.ruch?`<div class="tact"><button class="btn p" id="tAct"${TOUR.run?" disabled":""}>${TOUR.run?"Wykonuje się…":TOUR.done?"↻ Powtórz ruch":"▶ "+(s.ruch.label||"Wykonaj ruch")}</button>${TOUR.done?`<span class="tok">Zrobione</span>`:""}</div>`:"";
 const own=s.reka?`<details class="town"><summary>Zrób to sam</summary><p></p>${zap.length?`<div class="tzap">${zap.map((z,j)=>`<button class="btn" data-z="${j}">${z.label}</button>`).join("")}</div>`:""}</details>`:"";
 $("tour").innerHTML=`<div class="th"><b>Przewodnik 3D</b><button class="tx" id="tourX" aria-label="Zamknij przewodnik">✕</button></div>
  <div class="tsteps" aria-hidden="true">${S.map((_,j)=>`<i class="${j<TOUR.i?"d":j===TOUR.i?"c":""}"></i>`).join("")}</div>
  <div class="tn">Krok ${TOUR.i+1} z ${n}${TOUR.run&&TOUR.k>1?` · symulacja przyspieszona ×${TOUR.k}`:""}</div><h3 id="tourH"></h3><div class="ttxt" id="tourTxt"></div>
  ${act}${own}<div class="tctl"><button class="btn" id="tPrev"${TOUR.i?"":" disabled"}>Wstecz</button><button class="btn${s.ruch&&!TOUR.done?"":" p"}" id="tNext">${last?"Zakończ":"Dalej"}</button></div>
  <div id="tourData"></div>`;TOUR._rows=null;tourLive();const o=$("tour").querySelector(".town");if(o&&TOUR.ownOpen)o.open=true;if(o)o.ontoggle=()=>TOUR.ownOpen=o.open;
 setMath($("tourH"),s.title);setMath($("tourTxt"),tv(s.text));const rk=$("tour").querySelector(".town p");if(rk)setMath(rk,tv(s.reka));
 $("tourX").onclick=tourClose;$("tPrev").onclick=()=>tourGo(TOUR.i-1,false);$("tNext").onclick=()=>last?tourClose():tourGo(TOUR.i+1,true);const a=$("tAct");if(a)a.onclick=tourAct;
 $("tour").querySelectorAll("[data-z]").forEach(b=>{b._src=null;setMath(b,b.innerHTML)});const ab=$("tAct");if(ab){ab._src=null;setMath(ab,ab.innerHTML)}
 $("tour").querySelectorAll("[data-z]").forEach(b=>b.onclick=()=>{zap[+b.dataset.z].run();forceRedraw();tourLive()})}

return{sprzet,_draw:()=>draw(),_grabs:()=>grabList(),_T:()=>T,defineTask,params,screenOf,V,add,sub,mul,dot,cross,len,nrm,lerp,Z,goCam,camSet:v=>{Object.assign(cam,v);camAnim=null},camGet:()=>({t:cam.t,yaw:cam.yaw,pitch:cam.pitch,dist:cam.dist}),flash,showHint,hideHint,viz,fmt,num,esc,gauss,get seed(){return seed},get P(){return P},VERSION};
})();
