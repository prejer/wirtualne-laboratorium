"""Grafika na stronę główną: python3 tools/hero.py → img/hero-cd.jpg (1280×800), widok jak w miniaturze, bliżej."""
import io
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
    ctx=b.new_context(viewport={"width":1280,"height":800},device_scale_factor=2)
    ctx.add_init_script("try{localStorage.clear();localStorage.setItem('lab-help-seen','1')}catch(e){}")
    pg=ctx.new_page();pg.goto((ROOT/"index.html").as_uri()+"#of56-2-led-cd/4242");pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelectorAll('#startOv,.ov').forEach(e=>e.remove())")
    print(pg.evaluate("[...document.querySelectorAll('#sliders label')].map(l=>l.textContent.trim()).join(' | ')"))
    pg.evaluate("""(()=>{const L=[...document.querySelectorAll('#sliders label')].find(l=>/napi|Pokrętło U|U\\b/i.test(l.textContent));if(!L)return;const i=L.querySelector('input')||L.nextElementSibling;i.value=i.min*1+(i.max-i.min)*0.45;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))})()""")
    pg.evaluate("document.querySelectorAll('#views button')[0].click()");pg.wait_for_timeout(1800)
    pg.evaluate("(()=>{const k=LAB.camGet();LAB.camSet({t:LAB.V(k.t.x,k.t.y,k.t.z+0.08),yaw:k.yaw+0.12,pitch:k.pitch-0.06,dist:k.dist*0.86})})()")
    pg.add_style_tag(content="#stage>*:not(canvas){visibility:hidden!important}");pg.wait_for_timeout(900)
    im=Image.open(io.BytesIO(pg.locator("#stage canvas").first.screenshot())).convert("RGB");W,H=im.size;r=1.6
    if W/H>r: nw=int(H*r);im=im.crop(((W-nw)//2,0,(W-nw)//2+nw,H))
    else: nh=int(W/r);im=im.crop((0,(H-nh)//2,W,(H-nh)//2+nh))
    im.resize((1280,800),Image.LANCZOS).save(ROOT/"img/hero-cd.jpg",quality=84);b.close()
