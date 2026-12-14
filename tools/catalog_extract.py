import json
import yt_dlp

SOURCES = [
    ("video", "https://www.youtube.com/@ZUTOMAYO/videos"),
    ("stream", "https://www.youtube.com/@ZUTOMAYO/streams"),
]

ydl_opts = {
    "extract_flat": True,
    "quiet": True,
    "extractor_args": {"youtube": {"lang": ["en"]}},
}

entries = {}

with yt_dlp.YoutubeDL(ydl_opts) as ydl:
    for tab, url in SOURCES:
        info = ydl.extract_info(url, download=False)
        for v in info.get("entries", []):
            vid = v.get("id")
            duration = v.get("duration")
            if not vid or not duration or v.get("live_status") == "is_live":
                continue

            entries[vid] = {
                "title": v.get("title"),
                "length": int(duration),
                "sourceTab": tab,
                "url": f"https://youtu.be/{vid}",
            }

with open("yt_dump_en.json", "w", encoding="utf-8") as f:
    json.dump(entries, f, ensure_ascii=False, indent="\t")

print(f"Exportados {len(entries)} elementos en total.")