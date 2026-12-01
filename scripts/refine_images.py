"""
refine_images.py  -  Dream Solar Energy Image Refinement
=========================================================
Requires only Pillow + numpy (both already installed).

For every product image in public/images/products/:
  1. Remove near-white background (vectorised numpy)
  2. Auto-trim transparent border
  3. Centre product on a 1000x1000 pure-white square (10% padding)
  4. Add soft drop shadow
  5. Save .webp (q=90) + .jpg (q=85) in-place
  6. Originals backed up to _originals/ before any change

Usage:
    python scripts/refine_images.py
"""

import sys
import shutil
import time
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

from PIL import Image, ImageFilter
import numpy as np

# ── Config ────────────────────────────────────────────────────────────────────
ROOT       = Path(__file__).resolve().parent.parent
IMG_DIR    = ROOT / "public" / "images" / "products"
BACKUP_DIR = IMG_DIR / "_originals"

SIZE          = 1000
PAD           = 100          # px each side  (100px -> subject max 800px)
WHITE         = (255, 255, 255)
WEBP_Q        = 90
JPG_Q         = 85
TOLERANCE     = 35           # Euclidean distance-to-white threshold
SHADOW_BLUR   = 14
SHADOW_OFFSET = (0, 8)
SHADOW_ALPHA  = 55           # 0-255

EXTS = {".jpg", ".jpeg", ".png", ".webp"}


# ── Helpers ───────────────────────────────────────────────────────────────────

def remove_white_bg(img: Image.Image) -> Image.Image:
    """Make near-white pixels transparent using numpy."""
    rgba = img.convert("RGBA")
    arr  = np.array(rgba, dtype=np.int32)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    dist = np.sqrt((255 - r)**2 + (255 - g)**2 + (255 - b)**2)
    arr[dist < TOLERANCE, 3] = 0
    return Image.fromarray(arr.astype(np.uint8), "RGBA")


def trim(img: Image.Image) -> Image.Image:
    """Crop fully-transparent border."""
    bbox = img.split()[3].getbbox()
    return img.crop(bbox) if bbox else img


def add_shadow(canvas: Image.Image, subject: Image.Image, pos: tuple) -> Image.Image:
    """Soft drop-shadow behind subject."""
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    alpha = subject.split()[3]
    tint  = Image.new("RGBA", subject.size, (0, 0, 0, SHADOW_ALPHA))
    tint.putalpha(alpha)
    sx = pos[0] + SHADOW_OFFSET[0]
    sy = pos[1] + SHADOW_OFFSET[1]
    layer.paste(tint, (sx, sy), mask=alpha)
    layer = layer.filter(ImageFilter.GaussianBlur(radius=SHADOW_BLUR))
    return Image.alpha_composite(canvas, layer)


def compose(subject: Image.Image) -> Image.Image:
    """Scale subject to fit padded canvas, add shadow, return RGBA canvas."""
    max_dim = SIZE - PAD * 2
    subject = subject.copy()
    subject.thumbnail((max_dim, max_dim), Image.LANCZOS)
    canvas = Image.new("RGBA", (SIZE, SIZE), (255, 255, 255, 255))
    px = (SIZE - subject.width)  // 2
    py = (SIZE - subject.height) // 2
    canvas = add_shadow(canvas, subject, (px, py))
    canvas.paste(subject, (px, py), mask=subject.split()[3])
    return canvas


def to_rgb(img: Image.Image) -> Image.Image:
    bg = Image.new("RGB", img.size, WHITE)
    bg.paste(img, mask=img.split()[3])
    return bg


def process(src: Path) -> bool:
    try:
        img = Image.open(src)

        # If already has real transparency use as-is, else remove white bg
        if img.mode == "RGBA":
            alpha_min = np.array(img)[:, :, 3].min()
            subject = img if alpha_min == 0 else remove_white_bg(img)
        else:
            subject = remove_white_bg(img)

        subject = trim(subject)
        if subject.width == 0 or subject.height == 0:
            print("    skip (empty after trim)")
            return False

        canvas   = compose(subject)
        stem     = src.with_suffix("").name
        webp_out = src.parent / f"{stem}.webp"
        jpg_out  = src.parent / f"{stem}.jpg"

        canvas.save(webp_out, "WEBP", quality=WEBP_Q, method=6)
        to_rgb(canvas).save(jpg_out, "JPEG", quality=JPG_Q, optimize=True, progressive=True)

        kw = webp_out.stat().st_size // 1024
        kj = jpg_out.stat().st_size  // 1024
        print(f"    OK  {stem}.webp ({kw}KB)  |  .jpg ({kj}KB)")
        return True

    except Exception as exc:
        print(f"    ERR  {exc}")
        return False


# ── Main ──────────────────────────────────────────────────────────────────────

def main():
    print("=" * 60)
    print("  Dream Solar - Image Refinement Pipeline")
    print("=" * 60)

    # Collect unique source images (prefer jpg/png over webp)
    all_files = [
        p for p in IMG_DIR.rglob("*")
        if p.suffix.lower() in EXTS and "_originals" not in p.parts
    ]

    seen = {}
    for p in all_files:
        key = str(p.parent / p.with_suffix("").name)
        ex  = seen.get(key)
        if ex is None:
            seen[key] = p
        elif ex.suffix.lower() == ".webp" and p.suffix.lower() in {".jpg", ".jpeg", ".png"}:
            seen[key] = p

    sources = sorted(seen.values())
    print(f"\nFound {len(sources)} images in {IMG_DIR.relative_to(ROOT)}\n")

    # Backup originals
    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    for src in sources:
        dest = BACKUP_DIR / src.relative_to(IMG_DIR)
        dest.parent.mkdir(parents=True, exist_ok=True)
        if not dest.exists():
            shutil.copy2(src, dest)
    print(f"Originals backed up to _originals/\n")

    # Process
    t0   = time.time()
    ok   = 0
    fail = 0
    for i, src in enumerate(sources, 1):
        rel = src.relative_to(IMG_DIR)
        print(f"[{i:02d}/{len(sources)}] {rel}")
        if process(src):
            ok += 1
        else:
            fail += 1

    elapsed = time.time() - t0
    print(f"\n{'=' * 60}")
    print(f"  Done: {ok} refined   {fail} failed   {elapsed:.1f}s")
    print(f"  Next: npm run seed")
    print(f"{'=' * 60}")


if __name__ == "__main__":
    main()
