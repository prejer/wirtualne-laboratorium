"""Film pokazowy klatka po klatce (bez lagów): python3 tools/film.py <adres> <wyjście_dir> [fps] [przyspieszenie] [szer] [wys] [tylko_pomiar]
Zegar strony jest sztuczny (page.clock): co klatkę przesuwamy czas o 1000/fps·k ms i robimy zrzut, więc wynik jest płynny niezależnie od szybkości komputera.
Animacje CSS (przejścia, napisy, plansza końcowa) są przewijane ręcznie tym samym zegarem (__va)."""
import sys, os, time
from playwright.sync_api import sync_playwright
URL, OUT = sys.argv[1], sys.argv[2]
FPS = float(sys.argv[3]) if len(sys.argv) > 3 else 30
K = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
W, H = (int(sys.argv[5]), int(sys.argv[6])) if len(sys.argv) > 6 else (1920, 1080)
PROBE = len(sys.argv) > 7
HOLD = float(os.environ.get("HOLD","3.6"))   # sekund planszy końcowej po wejściu fazy 3
os.makedirs(OUT, exist_ok=True)
VA = """window.__va=function(){const now=performance.now();for(const a of document.getAnimations()){
 if(a.__v===undefined){a.__v=now-(a.currentTime||0);try{a.pause()}catch(e){}}
 const ct=now-a.__v,end=a.effect&&a.effect.getComputedTiming().endTime;
 try{a.currentTime=(end!==undefined&&end!==Infinity&&ct>end)?end:ct}catch(e){}}}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars"])
    ctx = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=float(os.environ.get("DSF","1")))
    pg = ctx.new_page()
    base = URL.split("/?")[0]
    pg.goto(base + "/"); pg.wait_for_timeout(800)
    print("login:", pg.evaluate("""(async()=>{await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:'test-admin-123'})});
      await fetch('/api/admin/users',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'film',password:'film-12345678',days:3})});
      return (await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'film',password:'film-12345678'})})).status})()"""))
    pg.evaluate("try{localStorage.setItem('lab-help-seen','1');sessionStorage.clear()}catch(e){}")
    ctx.add_init_script(VA)
    pg.clock.install()
    pg.goto(URL); pg.clock.pause_at(int(time.time() * 1000) + 1000)
    dt = 1000.0 / FPS * K
    n = 0; vt = 0.0; end_at = None; t0 = time.time()
    while True:
        try:
            pg.clock.run_for(int(round(dt)))
            vt += dt
            pg.evaluate("window.__va&&__va()")
            ph = pg.evaluate("sessionStorage.getItem('laboclass-demo')")
        except Exception as e:
            pg.wait_for_timeout(200); continue
        if ph == "3" and end_at is None: end_at = vt; print("plansza od", round(vt / 1000, 2), "s"); sys.stdout.flush()
        if not PROBE:
            try: pg.screenshot(path=f"{OUT}/f{n:05d}.jpg", type="jpeg", quality=93)
            except Exception: pg.wait_for_timeout(200); continue
        n += 1
        if n % 150 == 0: print(n, "klatek,", round(vt / 1000, 1), "s czasu filmu,", round(time.time() - t0), "s pracy"); sys.stdout.flush()
        if end_at is not None and vt - end_at > HOLD * 1000 * K: break
        if vt > 120000: print("przerwano"); break
    print("koniec:", n, "klatek, czas wirtualny", round(vt / 1000, 2), "s")
    b.close()
