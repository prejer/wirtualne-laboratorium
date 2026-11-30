"""Kadry do sekcji „Jak to działa”: python3 tools/kroki.py → img/krok-1.jpg, krok-2.jpg, krok-3.jpg (1280×800, z interfejsem)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import io
ROOT=Path(__file__).resolve().parent.parent
SL="""(re,f)=>{const L=[...document.querySelectorAll('#sliders label')].find(l=>re.test(l.textContent));if(!L)return;const i=L.querySelector('input')||L.nextElementSibling;i.value=i.min*1+(i.max-i.min)*f;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}"""
def shot(pg,n):
    pg.wait_for_timeout(1200);im=Image.open(io.BytesIO(pg.screenshot())).convert("RGB")
    im.resize((1280,800),Image.LANCZOS).save(ROOT/f"img/krok-{n}.jpg",quality=84)
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
    ctx=b.new_context(viewport={"width":1280,"height":800},device_scale_factor=2)
    ctx.add_init_script("try{localStorage.clear();localStorage.setItem('lab-help-seen','1')}catch(e){}")
    # 1: przewodnik 3D na płycie CD
    pg=ctx.new_page();pg.goto((ROOT/"index.html").as_uri()+"#of56-2-led-cd/4242");pg.wait_for_timeout(1500)
    pg.click("#goTour");pg.wait_for_timeout(1500);pg.click("#tNext");pg.wait_for_timeout(1800)
    a=pg.query_selector("#tAct")
    if a and a.is_enabled(): a.click();pg.wait_for_timeout(2500)
    shot(pg,1);pg.close()
    # 2: pomiar przyrządami — charakterystyka, mierniki z bliska
    pg=ctx.new_page();pg.goto((ROOT/"index.html").as_uri()+"#lo-charakterystyka/4242");pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelectorAll('#startOv,.ov').forEach(e=>e.remove())")
    pg.evaluate(f"({SL})(/Pokrętło U/,0.5)");pg.wait_for_timeout(300)
    pg.evaluate("[...document.querySelectorAll('#views button')].find(b=>/Mierniki/.test(b.textContent))?.click()");pg.wait_for_timeout(1800)
    shot(pg,2);pg.close()
    # 3: tryb Nauka — załamanie światła
    pg=ctx.new_page();pg.goto((ROOT/"index.html").as_uri()+"#lo-zalamanie/4242");pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelectorAll('#startOv,.ov').forEach(e=>e.remove())")
    pg.evaluate("[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Nauka')?.click()");pg.wait_for_timeout(1500)
    shot(pg,3);pg.close();b.close()
