"""Build content-addressed public media from the portfolio's original assets."""
import base64
import hashlib
import io
import json
import os
from pathlib import Path
import subprocess
import tempfile

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
OUT = PUBLIC / "optimized"
OUT.mkdir(exist_ok=True)
Image.init()


def publish(data, suffix):
    name = hashlib.sha256(data).hexdigest()[:20] + "." + suffix
    target = OUT / name
    if not target.exists():
        target.write_bytes(data)
    return "/optimized/" + name


def encode(image, fmt, quality):
    buf = io.BytesIO()
    image.save(buf, format=fmt, quality=quality)
    return buf.getvalue()


def make_image(path):
    slide = path.name.startswith(("robotics-", "iot-brochure-")) and path.suffix == ".png"
    original = next((p for p in (path.with_suffix(".jpg"), path.with_suffix(".png")) if p.exists()), path)
    with Image.open(original) as opened:
        oriented = ImageOps.exif_transpose(opened)
        image = oriented.convert("RGBA" if "A" in oriented.getbands() or "transparency" in oriented.info else "RGB")
    image.info.clear()
    variants = {"webp": [], "avif": []}
    for width in sorted({min(image.width, w) for w in (480, 960, 2400 if slide else 1920)}):
        resized = image.resize((width, max(1, round(image.height * width / image.width))), Image.Resampling.LANCZOS)
        for fmt, quality in (("webp", 90 if slide else 81), ("avif", 82 if slide else 67)):
            url = publish(encode(resized, fmt.upper(), quality), fmt)
            variants[fmt].append(f"{url} {width}w")
    image.thumbnail((32, 32))
    return {
        "url": variants["webp"][-1].split()[0],
        "width": resized.width,
        "height": resized.height,
        "srcSet": ", ".join(variants["webp"]),
        "avifSrcSet": ", ".join(variants["avif"]),
        "placeholder": "data:image/webp;base64," + base64.b64encode(encode(image, "WEBP", 36)).decode(),
    }


def make_video(path, preview):
    bounds = (1280, 720) if preview else (1920, 1080)
    scale = f"scale=w='min(iw,{bounds[0]})':h='min(ih,{bounds[1]})':force_original_aspect_ratio=decrease:force_divisible_by=2"
    filters = scale + (",fps=24" if preview else "")
    with tempfile.TemporaryDirectory() as directory:
        output = Path(directory) / "video.mp4"
        subprocess.run([os.environ.get("FFMPEG", "ffmpeg"), "-loglevel", "error", "-i", str(path),
                        "-vf", filters, "-c:v", "libx264", "-preset", "medium", "-crf", "26" if preview else "27",
                        "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                        *(["-an"] if preview else ["-maxrate", "365k", "-bufsize", "730k", "-c:a", "aac", "-b:a", "64k"]), str(output)], check=True)
        return {"url": publish(output.read_bytes(), "mp4")}


def build():
    manifest = {}
    for directory in ("competitions", "hobbies", "socials", "practice"):
        for path in sorted((PUBLIC / directory).rglob("*")):
            key = "/" + path.relative_to(PUBLIC).as_posix()
            if path.suffix == ".mp4":
                manifest[key] = make_video(path, True)
            elif path.suffix == ".webp" or (path.suffix in (".png", ".jpg") and not path.with_suffix(".webp").exists()):
                manifest[key] = make_image(path)
    for filename in ("about-profile-2026.webp", "about-background.webp", "contact-background.webp"):
        manifest["/" + filename] = make_image(PUBLIC / filename)
    manifest["/media/embedded-intro.mp4"] = make_video(ROOT / "media/embedded-intro.mp4", False)
    (ROOT / "src/media-manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Built {len(manifest)} media entries.")


if __name__ == "__main__":
    build()
