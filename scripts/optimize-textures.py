"""Extract and optimize 512x512 WebP PBR maps from staged ambientCG sources.
Preserves subtle micro-bump normal variance (lossless WebP) and normalizes
satin roughness contrast for physical gold rendering in Three.js.
"""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path.cwd()
OUT = ROOT / "public" / "assets" / "textures"
OUT.mkdir(parents=True, exist_ok=True)

# 1. Metal048B Roughness: subtle autocontrast remapped to [55..125] (~0.22..0.49 roughness range when roughness=1.0)
src_r48 = ROOT / "assets-source/textures/Metal048B_1K-JPG/Metal048B_1K-JPG_Roughness.jpg"
with Image.open(src_r48) as im:
    im = im.convert("L").resize((512, 512), Image.Resampling.LANCZOS)
    im = ImageOps.autocontrast(im, cutoff=1)
    # Remap 0..255 -> 60..118 so gold reads brushed satin champagne (never wet plastic, never chalky matte)
    im = im.point(lambda v: int(60 + (v / 255.0) * 58))
    dst = OUT / "metal048b_rough.webp"
    im.save(dst, format="WEBP", quality=88, method=6)
    print(f"[TEX] {dst.name}: {dst.stat().st_size/1024:.1f} KB extrema={im.getextrema()}")

# 2. Metal048B NormalGL: lossless WebP preserves subtle low-amplitude micro-imperfections
src_n48 = ROOT / "assets-source/textures/Metal048B_1K-JPG/Metal048B_1K-JPG_NormalGL.jpg"
with Image.open(src_n48) as im:
    im = im.convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)
    dst = OUT / "metal048b_normal.webp"
    im.save(dst, format="WEBP", lossless=True, method=6)
    print(f"[TEX] {dst.name}: {dst.stat().st_size/1024:.1f} KB extrema={im.getextrema()}")

# 3. Metal034 Roughness: subtle alternate fine metal grain
src_r34 = ROOT / "assets-source/textures/Metal034_1K-JPG/Metal034_1K-JPG_Roughness.jpg"
with Image.open(src_r34) as im:
    im = im.convert("L").resize((512, 512), Image.Resampling.LANCZOS)
    im = ImageOps.autocontrast(im, cutoff=1)
    im = im.point(lambda v: int(52 + (v / 255.0) * 44))
    dst = OUT / "metal034_rough.webp"
    im.save(dst, format="WEBP", quality=88, method=6)
    print(f"[TEX] {dst.name}: {dst.stat().st_size/1024:.1f} KB extrema={im.getextrema()}")
