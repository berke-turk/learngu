"""VO + synthesized SFX (Never Knew nk_sfx kinds) + music ducked under the voice -> mix.wav (48 kHz stereo, -14 LUFS)."""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
sys.path.insert(0, r"D:\apps\neverknewshorts\scripts\tools")
import nk_sfx  # synthesized, no samples / licences

d = Path(sys.argv[1]); SR = 48000
tl = json.loads((d / "timeline.json").read_text(encoding="utf-8")); T = {l["id"]: l for l in tl["lines"]}
dur = tl["duration"]
REEL = d.name.startswith("reel")
if REEL:
    W = lambda i, k: T[i]["words"][k]["start"]
    ev = [(T[i]["start"] - 0.2, "whoosh", -18) for i in ["reveal", "plan", "coach", "lesson", "cards", "free", "langs", "cta"]]
    ev += [(W("hook", 0) - 0.02, "boom", -14), (W("reveal", 4) - 0.02, "stamp", -16), (W("cta", 1) - 0.02, "boom", -15)]
    ev += [(w["start"] - 0.02, "stamp", -16) for w in T["free"]["words"] if "yok" in w["w"].lower()]
    ev += [(W("coach", 2), "tick", -20), (W("coach", 3) + .1, "tick", -20), (W("cards", 2), "whoosh", -22)]
    MUSIC_VOL = 0.32
    FADE = 1.0
else:
    ev = [(T[i]["start"] - 0.55, "whoosh", -20) for i in ["intro", "plan", "coach", "lesson", "read", "select", "cards", "progress", "profiles", "langs", "alphabet", "private", "api", "outro"]]
    ev += [(T["intro"]["start"] - 0.1, "rise", -22), (T["outro"]["start"] - 0.1, "rise", -22)]
    pd = T["plan"]["end"] - T["plan"]["start"]
    ev += [(T["plan"]["start"] + pd * (0.42 + k * 0.13), "tick", -24) for k in range(4)]
    ad = T["api"]["end"] - T["api"]["start"]
    ev += [(T["api"]["start"] + ad * (0.2 + k * 0.18), "tick", -24) for k in range(3)]
    ev += [(T["typing"]["start"] - 0.4, "whoosh", -24), (T["coach2"]["start"] - 0.45, "whoosh", -24)]
    MUSIC_VOL = 0.065
    FADE = 3.2
n = int((dur + 1) * SR); fx = np.zeros(n)
for t0, kind, db in ev:
    s = nk_sfx.KINDS[kind](); s = s / (np.abs(s).max() + 1e-9) * 10 ** (db / 20)
    i = max(0, int(t0 * SR)); fx[i:i + len(s)] += s[:n - i]
with wave.open(str(d / "sfx.wav"), "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(fx, -1, 1) * 32767).astype(np.int16).tobytes())
music = d / "music.mp3"
fc = (f"[0:a]aresample={SR},aformat=channel_layouts=stereo,asplit=2[vo][sc];"
      f"[1:a]aresample={SR},aformat=channel_layouts=stereo,volume=0.9[fx];"
      f"[2:a]aresample={SR},aformat=channel_layouts=stereo,atrim=0:{dur:.3f},volume={MUSIC_VOL},"
      f"afade=t=in:d={0.05 if REEL else 1.2},afade=t=out:st={dur - FADE:.3f}:d={FADE}[mu];"
      f"[mu][sc]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=450:makeup=1[duck];"
      f"[vo][fx][duck]amix=inputs=3:normalize=0,atrim=0:{dur:.3f}[m]")
tmp = d / "mix.raw.wav"
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(d / "vo_timed.wav"), "-i", str(d / "sfx.wav"), "-i", str(music),
                "-filter_complex", fc, "-map", "[m]", str(tmp)], check=True)
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                   capture_output=True, text=True).stderr
j = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
      f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(tmp), "-af", af, "-ar", str(SR), str(d / "mix.wav")], check=True)
tmp.unlink(); print("mix ok", j["input_i"], "LUFS in")
