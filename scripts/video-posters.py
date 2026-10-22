"""Compress poster PNGs to hashed JPEGs and write the typed video manifest.

Usage: python3 scripts/video-posters.py <png-dir> <meta.json> public/images/theatre src/config/theatre-videos.ts [exportName] [videoUrlDir]
  e.g. ... public/images/film src/config/film-videos.ts filmVideos /videos/film
"""
import base64, hashlib, io, json, os, sys
from PIL import Image
raw_dir, meta_file, img_dir, out_ts = sys.argv[1:5]
export_name = sys.argv[5] if len(sys.argv) > 5 else "theatreVideos"
video_dir = sys.argv[6] if len(sys.argv) > 6 else "/videos/theatre"
img_url = "/" + os.path.relpath(img_dir, "public").replace(os.sep, "/")
meta = json.load(open(meta_file))
entries = {}
for name, info in meta.items():
    im = Image.open(os.path.join(raw_dir, name + ".png")).convert("RGB")
    buf = io.BytesIO(); im.save(buf, "JPEG", quality=82, progressive=True, optimize=True)
    # Content hash in the filename so browsers / the image optimizer never serve a stale poster.
    digest = hashlib.sha1(buf.getvalue()).hexdigest()[:8]
    for old in os.listdir(img_dir):
        if old.startswith(name + "-poster"):
            os.remove(os.path.join(img_dir, old))
    filename = f"{name}-poster-{digest}.jpg"
    out = os.path.join(img_dir, filename)
    open(out, "wb").write(buf.getvalue())
    t = im.copy(); t.thumbnail((16, 16)); buf = io.BytesIO(); t.save(buf, "JPEG", quality=60)
    entries[name] = {
        "src": f"{img_url}/{filename}", "video": f"{video_dir}/{name}.mp4",
        "width": info["width"], "height": info["height"], "duration": round(info["duration"]),
        "blur": "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode(),
    }
    print(name, im.size, os.path.getsize(out)//1024, "KB poster,", round(info["duration"]), "s")
with open(out_ts, "w") as f:
    f.write("// Generated from the videos' metadata + poster frames. Do not edit by hand.\n\n")
    f.write(f"export const {export_name} = " + json.dumps(entries, indent=2) + " as const;\n")
print("wrote", out_ts)
