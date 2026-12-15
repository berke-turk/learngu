"""Capture crisp Learngu screens (1440x900 @2x) from the promo dev server for the video."""
import sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3490"
OUT = Path(__file__).resolve().parents[1] / "shots"
SHOTS = [(a.split("|") + [""])[:4] for a in sys.argv[1:]]  # name|profile|path|actions (;-separated: key=X, click=text, wait=ms, scroll=px)

with sync_playwright() as pw:
    b = pw.chromium.launch()
    for name, prof, path, actions in SHOTS:
        ctx = b.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=2, locale="tr-TR",
                            color_scheme="light")
        ctx.add_cookies([{"name": "lg_profile", "value": prof, "url": BASE}])
        pg = ctx.new_page()
        t = time.time()
        pg.goto(BASE + path, wait_until="networkidle", timeout=180000)
        pg.add_style_tag(content="nextjs-portal{display:none!important}")
        pg.wait_for_timeout(1200)
        for act in filter(None, actions.split(";")):
            k, v = act.split("=", 1)
            if k == "key": pg.keyboard.press(v)
            elif k == "click": pg.get_by_text(v, exact=False).first.click()
            elif k == "wait": pg.wait_for_timeout(int(v))
            elif k == "scroll": pg.mouse.wheel(0, int(v))
            pg.wait_for_timeout(700)
        pg.screenshot(path=str(OUT / f"{name}.png"))
        print(name, path, pg.url, f"{time.time()-t:.1f}s", flush=True)
        ctx.close()
    b.close()
