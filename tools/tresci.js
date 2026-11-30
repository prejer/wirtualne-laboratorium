// Wyciąga treści zadań (meta + task + wskazówki) z plików /zadania bez uruchamiania 3D → zadania/tresci.js
// Użycie: node tools/tresci.js (wołane przez build.py)
const fs=require("fs"),path=require("path"),vm=require("vm");
const ROOT=path.join(__dirname,"..");
const stub=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==="length"?0:stub(),apply:()=>stub(),construct:()=>stub()});
const reg=fs.readFileSync(path.join(ROOT,"zadania/index.js"),"utf8");const ctx0={window:{}};vm.runInNewContext(reg,ctx0);
const out={};
for(const t of ctx0.window.LAB_TASKS){let cfg=null;
 const LAB=new Proxy({},{get:(o,k)=>k==="defineTask"?(c=>{cfg=c}):stub()});
 const sb={LAB,window:{},document:stub(),Math,JSON,console:{log(){},warn(){}},setTimeout(){},performance:{now:()=>0},localStorage:stub(),sessionStorage:stub(),navigator:{},location:{hash:""}};sb.window=sb;
 try{vm.runInNewContext(fs.readFileSync(path.join(ROOT,t.file),"utf8"),sb,{timeout:2000})}catch(e){console.error("tresci:",t.id,e.message)}
 if(cfg&&cfg.task)out[t.id]={task:cfg.task,hints:(cfg.hints||[]).map(h=>typeof h==="string"?h:h.html)}}
fs.writeFileSync(path.join(ROOT,"zadania/tresci.js"),"/* wygenerowane przez tools/tresci.js — nie edytować */\nwindow.LAB_TRESCI="+JSON.stringify(out)+";\n");
console.log("tresci.js <-",Object.keys(out).length,"zadań");
