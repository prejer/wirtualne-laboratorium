"""Miniatury do katalogu: python3 tools/miniatury.py [id ...]
Renderuje każde widoczne doświadczenie (bez interfejsu) i zapisuje img/zadania/<id>.jpg 960×600."""
import sys, json, io
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
# kamera: t (cel), yaw, pitch, dist; None — pierwszy widok zadania
CAM = {
 "of56-2-led-cd":      {"v":0,"dz":0.1,"dm":1.05,"dp":-0.08},   # cały statyw z diodą
 "of72-2-brewster":    {"v":0,"dm":0.8,"dp":-0.1},
 "of59-2-brzeszczot":  {"v":1},                               # widok 3D
 "of65-2-kulka":       None,
 "of75-2-tarcie":      (0.0, 0.05, 0.28, 3.14159-0.42, 0.22, 1.35),   # od przodu: rurka w ściskach, wstążka, nakrętka, statyw
 "lo-wahadlo":         (0.0, 0.0, 0.2, 2.55, 0.16, 2.1),              # wyżej i dalej: cały statyw z kulką
 "lo-zalamanie":       None,
 "lo-charakterystyka": {"v":0,"dm":1.12},
}
ids = sys.argv[1:] or list(CAM)
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width": 1200, "height": 750}, device_scale_factor=2)
    ctx.add_init_script("try{localStorage.clear();localStorage.setItem('lab-help-seen','1')}catch(e){}")
    for tid in ids:
        pg = ctx.new_page(); pg.goto((ROOT / "index.html").as_uri() + f"#{tid}/4242"); pg.wait_for_timeout(1500)
        pg.evaluate("document.querySelectorAll('#startOv,.ov').forEach(e=>e.remove())")
        c = CAM.get(tid)
        if not c: pg.evaluate("(()=>{const b=document.querySelector('#views button');b&&b.click()})()"); pg.wait_for_timeout(1800)
        if isinstance(c, dict):   # widok nr c["v"] z poprawkami: wyżej o dz, dalej ×dm, obrót dyaw, pitch dp
            pg.evaluate(f"(()=>{{const b=document.querySelectorAll('#views button')[{c.get('v',0)}];b&&b.click()}})()"); pg.wait_for_timeout(1800)
            pg.evaluate(f"(()=>{{const k=LAB.camGet();LAB.camSet({{t:LAB.V(k.t.x,k.t.y,k.t.z+{c.get('dz',0)}),yaw:k.yaw+{c.get('dyaw',0)},pitch:k.pitch+{c.get('dp',0)},dist:k.dist*{c.get('dm',1)}}})}})()")
        elif c: pg.evaluate(f"LAB.camSet({{t:LAB.V({c[0]},{c[1]},{c[2]}),yaw:{c[3]},pitch:{c[4]},dist:{c[5]}}})")
        pg.add_style_tag(content="#stage>*:not(canvas){visibility:hidden!important}")
        pg.wait_for_timeout(900)
        png = pg.locator("#stage canvas").first.screenshot()
        im = Image.open(io.BytesIO(png)).convert("RGB"); W, H = im.size; r = 960 / 600
        if W / H > r: nw = int(H * r); im = im.crop(((W - nw) // 2, 0, (W - nw) // 2 + nw, H))
        else: nh = int(W / r); im = im.crop((0, (H - nh) // 2, W, (H - nh) // 2 + nh))
        im.resize((960, 600), Image.LANCZOS).save(ROOT / f"img/zadania/{tid}.jpg", quality=86)
        print("ok", tid); pg.close()
    b.close()
