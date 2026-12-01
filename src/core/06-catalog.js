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
