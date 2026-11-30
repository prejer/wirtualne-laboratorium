import sys,io
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=Path("/home/claude/lab")
cam=sys.argv[1] if len(sys.argv)>1 else ""
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
    ctx=b.new_context(viewport={"width":1400,"height":900},device_scale_factor=2)
    ctx.add_init_script("try{localStorage.clear();localStorage.setItem('lab-help-seen','1')}catch(e){}")
    pg=ctx.new_page();pg.goto((ROOT/"index.html").as_uri()+"#lo-charakterystyka/4242");pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelectorAll('#startOv,.ov').forEach(e=>e.remove())")
    # napięcie: żarówka świeci
    pg.evaluate("""(()=>{const L=[...document.querySelectorAll('#sliders label')].find(l=>/Pokrętło U/.test(l.textContent));const i=L.querySelector('input')||L.nextElementSibling;i.value=i.min*1+(i.max-i.min)*0.55;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))})()""")
    pg.evaluate("document.querySelectorAll('#views button')[0].click()");pg.wait_for_timeout(1800)
    if cam: pg.evaluate(f"(()=>{{const k=LAB.camGet();LAB.camSet({cam})}})()")
    pg.evaluate("LAB._T().table=null;LAB._draw()")
    pg.add_style_tag(content="#stage>*:not(canvas){visibility:hidden!important}html,body,#stage,#app{background:transparent!important}")
    pg.wait_for_timeout(1200)
    print(pg.evaluate("JSON.stringify(LAB.camGet())"))
    pg.locator("#stage").first.screenshot(path="/tmp/hr/a.png",omit_background=True)
    b.close()
