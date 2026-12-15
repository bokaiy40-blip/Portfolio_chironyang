#!/usr/bin/env python3
"""Generate versioned web media and a typed manifest. Original files are never modified."""
import base64, hashlib, io, json, os, pathlib, shutil, subprocess
from PIL import Image, ImageOps, features
ROOT=pathlib.Path(__file__).resolve().parents[1]
PUBLIC=ROOT/'public'
OUT=PUBLIC/'optimized'
OUT.mkdir(exist_ok=True)
manifest={}
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12]
def url(path): return '/'+path.relative_to(PUBLIC).as_posix()
def save_image(img, dest, fmt, quality):
    if not dest.exists(): img.save(dest,format=fmt,quality=quality)
def image(path):
    src=url(path)
    try:
        with Image.open(path) as im:
            im=ImageOps.exif_transpose(im)
            if getattr(im,'is_animated',False): return
            im=im.convert('RGBA' if 'A' in im.getbands() or 'transparency' in im.info else 'RGB')
            h=digest(path)
            # Text-heavy competition slides retain up to 2400px.
            limit=2400 if path.name.startswith(('robotics-','iot-brochure-')) else 1920
            widths=sorted({min(im.width,w) for w in (480,960,limit)})
            variants=[]; avif=[]
            for w in widths:
                copy=im.copy(); copy.thumbnail((w, round(im.height*w/im.width)),Image.Resampling.LANCZOS)
                p=OUT/f'{h}-{w}.webp'
                save_image(copy,p,'WEBP',90 if limit==2400 else 83)
                variants.append(f'{url(p)} {copy.width}w')
                if 'AVIF' in Image.SAVE and limit!=2400:
                    try:
                        p2=OUT/f'{h}-{w}.avif'; save_image(copy,p2,'AVIF',70)
                        avif.append(f'{url(p2)} {copy.width}w')
                    except (OSError,ValueError): pass
            tiny=im.copy(); tiny.thumbnail((32,32))
            buf=io.BytesIO(); tiny.save(buf,format='WEBP',quality=35)
            manifest[src]={'url':variants[-1].split()[0],'srcSet':', '.join(variants),'placeholder':'data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()}
            if avif: manifest[src]['avifSrcSet']=', '.join(avif)
    except (OSError,ValueError) as e: print('Image skipped:',src,e)
def video(path,src,preview):
    if not shutil.which('ffmpeg'):
        print('FFmpeg unavailable; retaining original:',src); return
    h=digest(path)
    p=OUT/f'{h}-video.mp4'
    if not p.exists():
        vf="scale=w='min(iw,1280)':h='min(ih,720)':force_original_aspect_ratio=decrease:force_divisible_by=2,fps=24" if preview else "scale=w='min(iw,1920)':h='min(ih,1080)':force_original_aspect_ratio=decrease:force_divisible_by=2"
        cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(path),'-vf',vf,'-c:v','libx264','-preset','medium','-crf','25' if preview else '22','-pix_fmt','yuv420p','-movflags','+faststart']
        cmd+=['-an'] if preview else ['-c:a','aac','-b:a','128k']
        tmp=p.with_suffix('.tmp.mp4')
        try: subprocess.run(cmd+[str(tmp)],check=True); tmp.replace(p)
        except subprocess.CalledProcessError: tmp.unlink(missing_ok=True); return
    manifest[src]={'url':url(p)}
Image.init()
for path in sorted(PUBLIC.rglob('*')):
    if not path.is_file() or OUT in path.parents: continue
    rel=path.relative_to(PUBLIC)
    if path.suffix.lower() in ('.png','.jpg','.jpeg','.webp') and (rel.parts[0] in ('hobbies','socials','competitions','practice') or path.name.startswith(('about-','profile','contact-background'))): image(path)
    elif path.suffix.lower()=='.mp4' and rel.parts[0] in ('hobbies','socials'): video(path,url(path),True)
embedded=ROOT/'media'/'embedded-intro.mp4'
if embedded.exists(): video(embedded,'https://raw.githubusercontent.com/bokaiy40-blip/Portfolio_chironyang/refs/heads/main/media/embedded-intro.mp4',False)
(ROOT/'src'/'media-manifest.ts').write_text('// Generated; do not edit.\nexport type MediaVariant = { url: string; srcSet?: string; avifSrcSet?: string; placeholder?: string }\nexport const optimizedMedia: Record<string, MediaVariant> = '+json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Generated {len(manifest)} media entries. Originals retained.')
