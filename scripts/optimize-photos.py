"""Build small web delivery copies. Originals remain unchanged. Requires Pillow."""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
NAMES = ['IMG_2423.JPG', 'IMG_2729.jpg', 'IMG_4168.JPG', 'IMG_4219.JPG', 'IMG_4293.JPG', 'IMG_4712.jpeg']
OUT = ROOT / 'assets' / 'sunnie'
OUT.mkdir(parents=True, exist_ok=True)
before = after = pixels_before = pixels_after = 0
for name in NAMES:
    source = ROOT / 'SunniePhoto' / name
    target = OUT / (source.stem.lower() + '.webp')
    with Image.open(source) as original:
        pixels_before += original.width * original.height
        photo = ImageOps.exif_transpose(original).convert('RGB')
        photo.thumbnail((640, 640), Image.Resampling.LANCZOS)
        photo.save(target, 'WEBP', quality=80, method=6)
        pixels_after += photo.width * photo.height
    before += source.stat().st_size
    after += target.stat().st_size
    print(f'{target.name}: {target.stat().st_size:,} bytes')
print(f'Photos: {before:,} -> {after:,} bytes ({100 * (1-after/before):.1f}% smaller)')
print(f'Decoded pixels: {pixels_before:,} -> {pixels_after:,}')
