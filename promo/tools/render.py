"""Render scene.html frame by frame with Playwright, then encode with the voice + music.
  python render.py stills tr 1.0 5.5 ...      # PNG stills at given seconds -> qa/
  python render.py video tr [--music m.wav]   # all frames -> frames/ -> out/learngu-tanitim-tr.mp4
"""
import json, subprocess, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
GPU = ['--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist', '--allow-file-access-from-files']
mode, lang = sys.argv[1], sys.argv[2]
tl = json.loads((ROOT / lang / "timeline.json").read_text(encoding="utf-8"))
REEL = lang.startswith("reel")
SCENE, VW, VH = ("reel.html", 1080, 1920) if REEL else ("scene.html", 1920, 1080)


def page(pw):
    b = pw.chromium.launch(args=GPU)
    pg = b.new_page(viewport={"width": VW, "height": VH})
    pg.goto((ROOT / SCENE).as_uri() + "?noauto")
    n = pg.evaluate("tl => window.init(tl)", tl)
    return b, pg, n


with sync_playwright() as pw:
    b, pg, n = page(pw)
    if mode == "stills":
        out = ROOT / "qa" / lang; out.mkdir(parents=True, exist_ok=True)
        for s in sys.argv[3:]:
            pg.evaluate(f"window.seek({round(float(s) * 30)})")
            pg.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
            pg.screenshot(path=str(out / f"t{float(s):06.2f}.png"))
        print("stills", len(sys.argv) - 3)
    elif mode == "transitions":
        # re-render only the cross-fade frames (scene start .. start + 0.5 s)
        fr = ROOT / "frames" / lang
        starts = pg.evaluate("SC.map(s => s.a)")
        idx = sorted({f for a in starts[1:] for f in range(max(0, int(a * 30) - 1), min(n, int((a + 0.5) * 30) + 2))})
        for i in idx:
            pg.evaluate(f"window.seek({i})")
            pg.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
            pg.screenshot(path=str(fr / f"f_{i:05d}.jpg"), type="jpeg", quality=95)
        print("transition frames", len(idx))
    else:
        fr = ROOT / "frames" / lang; fr.mkdir(parents=True, exist_ok=True)
        t = time.time()
        for i in range(n):
            pg.evaluate(f"window.seek({i})")
            pg.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
            pg.screenshot(path=str(fr / f"f_{i:05d}.jpg"), type="jpeg", quality=95)
            if i % 300 == 0: print(f"frame {i}/{n} {time.time() - t:.0f}s", flush=True)
        print("frames done", n, f"{time.time() - t:.0f}s")
    b.close()
