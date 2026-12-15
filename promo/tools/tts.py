"""One billed ElevenLabs request for the whole VO -> 44.1 kHz WAV + per-line timings (vo.timing.json)."""
import base64, json, subprocess, sys, wave
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from el import call

plan_path, out = Path(sys.argv[1]), Path(sys.argv[2])
plan = json.loads(plan_path.read_text(encoding="utf-8"))
lines = plan["lines"]
text, ranges = "", []
for l in lines:
    if text: text += " "
    ranges.append((len(text), len(text) + len(l["say"]) - 1)); text += l["say"]
vs = {"stability": plan.get("stability", 0.5), "similarity_boost": 0.8, "use_speaker_boost": True}
if plan["model"] != "eleven_v3": vs.update({"style": 0.3, "speed": plan.get("speed", 1.0)})
body = {"text": text, "model_id": plan["model"], "voice_settings": vs}
r = call(f"/v1/text-to-speech/{plan['voice']}/with-timestamps?output_format=mp3_44100_128", body)
mp3 = out.with_suffix(".mp3"); mp3.write_bytes(base64.b64decode(r["audio_base64"]))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-ac", "1", "-ar", "44100", str(out)], check=True)
al = r.get("alignment") or r["normalized_alignment"]
st, en = al["character_start_times_seconds"], al["character_end_times_seconds"]
assert len(al["characters"]) == len(text), (len(al["characters"]), len(text))
import re
def spoken(a, b):  # first/last character of the line that is not an [audio tag] or space
    idx = [i for i in range(a, b + 1) if not text[i].isspace()]
    tags = set()
    for m in re.finditer(r"\[[^\]]*\]", text): tags.update(range(m.start(), m.end()))
    idx = [i for i in idx if i not in tags]
    return idx[0], idx[-1]
timing = []
for l, (a, b) in zip(lines, ranges):
    a2, b2 = spoken(a, b)
    words = []
    for m in re.finditer(r"\[[^\]]*\]|\S+", text[a:b + 1]):
        if m.group().startswith("["): continue
        i, j = a + m.start(), a + m.end() - 1
        words.append({"w": m.group(), "start": round(st[i], 3), "end": round(en[j], 3)})
    sw = l["show"].split()
    if len(sw) == len(words):
        for w, d in zip(words, sw): w["w"] = d  # caption spelling (Learngu, not the phonetic Lörngu)
    timing.append({"id": l["id"], "show": l["show"], "start": round(st[a2], 3), "end": round(en[b2], 3), "words": words})
with wave.open(str(out)) as w: dur = w.getnframes() / w.getframerate()
json.dump({"duration": round(dur, 3), "lines": timing}, open(out.with_suffix(".timing.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("duration", round(dur, 2))
for t in timing: print(f'{t["start"]:6.2f} {t["end"]:6.2f} {t["id"]}')
