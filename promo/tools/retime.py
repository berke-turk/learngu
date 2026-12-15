"""Cut each VO line out of vo.wav and lay them on a new timeline with chosen gaps -> vo_timed.wav + timeline.json."""
import json, sys, wave
from pathlib import Path
import numpy as np

d = Path(sys.argv[1])
tm = json.loads((d / "vo.timing.json").read_text(encoding="utf-8"))
GAPS = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
LEAD, TAIL, DEFAULT = [float(x) for x in (sys.argv[3].split(",") if len(sys.argv) > 3 else (0.8, 3.5, 0.35))]
with wave.open(str(d / "vo.wav")) as w:
    sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)
lines = tm["lines"]
out, t, timeline = [np.zeros(int(LEAD * sr), np.float32)], LEAD, []
for i, l in enumerate(lines):
    s = l["start"] - (0.04 if i else 0)
    e = (lines[i + 1]["start"] - 0.03) if i + 1 < len(lines) else tm["duration"]
    e = min(e, l["end"] + 0.25)
    seg = a[int(s * sr):int(e * sr)].copy()
    f = int(0.012 * sr); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    sh = t - s
    item = {"id": l["id"], "show": l["show"], "start": round(l["start"] + sh, 3), "end": round(l["end"] + sh, 3)}
    if "words" in l: item["words"] = [{"w": w["w"], "start": round(w["start"] + sh, 3), "end": round(w["end"] + sh, 3)} for w in l["words"]]
    timeline.append(item)
    out.append(seg); t += len(seg) / sr
    gap = GAPS.get(l["id"], DEFAULT) if i + 1 < len(lines) else TAIL
    out.append(np.zeros(int(gap * sr), np.float32)); t += gap
y = np.concatenate(out).clip(-32768, 32767).astype(np.int16)
with wave.open(str(d / "vo_timed.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(y.tobytes())
json.dump({"duration": round(len(y) / sr, 3), "lines": timeline}, open(d / "timeline.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("duration", round(len(y) / sr, 2))
