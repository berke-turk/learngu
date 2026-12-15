"""ElevenLabs helpers for the Learngu promo. Key: read from D:\\apps\\editmark\\.env (ELEVENLABS_API_KEY), never printed."""
import json, sys, urllib.request, urllib.error
from pathlib import Path

API = "https://api.elevenlabs.io"
ENV = Path(r"D:\apps\editmark\.env")


def key():
    for ln in ENV.read_text(encoding="utf-8").splitlines():
        if ln.startswith("ELEVENLABS_API_KEY=") and ln.split("=", 1)[1].strip():
            return ln.split("=", 1)[1].strip().strip('"')
    sys.exit("ELEVENLABS_API_KEY missing")


def call(path, body=None, raw=False, timeout=600):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"xi-api-key": key(), "Content-Type": "application/json"},
                                 method="POST" if body is not None else "GET")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            data = r.read()
            return data if raw else json.loads(data)
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs HTTP {e.code}: {e.read().decode(errors='replace')[:500]}")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    if sys.argv[1] == "voices":
        for v in call("/v1/voices")["voices"]:
            print(v["voice_id"], "|", v["name"], "|", v.get("category"), "|", json.dumps(v.get("labels"), ensure_ascii=False),
                  "|", [l.get("language") for l in (v.get("verified_languages") or [])][:8])
    elif sys.argv[1] == "user":
        s = call("/v1/user/subscription")
        print({k: s.get(k) for k in ("tier", "character_count", "character_limit", "next_character_count_reset_unix")})
