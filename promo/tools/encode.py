"""frames/<lang>/f_%05d.jpg + <lang>/mix.wav -> out/learngu-tanitim-<lang>.mp4 (1080p30 H.264, AAC 320k)."""
import subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]; lang = sys.argv[1]; name = sys.argv[2] if len(sys.argv) > 2 else f"learngu-tanitim-{lang}"
(ROOT / "out").mkdir(exist_ok=True)
enc = subprocess.run(["ffmpeg", "-hide_banner", "-encoders"], capture_output=True, text=True).stdout
v = (["-c:v", "h264_nvenc", "-preset", "p7", "-tune", "hq", "-rc", "vbr", "-cq", "16", "-b:v", "0", "-maxrate", "40M", "-bufsize", "80M", "-profile:v", "high"]
     if "h264_nvenc" in enc else ["-c:v", "libx264", "-preset", "slow", "-crf", "15", "-profile:v", "high"])
out = ROOT / "out" / f"{name}.mp4"
subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", "30", "-i", str(ROOT / "frames" / lang / "f_%05d.jpg"), "-i", str(ROOT / lang / "mix.wav"),
                *v, "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-shortest", "-movflags", "+faststart", str(out)], check=True)
print(out, round(out.stat().st_size / 1e6, 1), "MB")
