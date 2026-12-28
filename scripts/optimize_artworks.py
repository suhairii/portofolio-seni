import glob
import os
from PIL import Image

folder = os.path.expanduser("~/Projects/Nextjs-projects/portofolio/public/artworks")
files = sorted(glob.glob(os.path.join(folder, "*.jpg")))
before = sum(os.path.getsize(f) for f in files)
for f in files:
    im = Image.open(f).convert("RGB")
    im.thumbnail((1500, 1500), Image.Resampling.LANCZOS)
    im.save(f, "JPEG", quality=80, optimize=True, progressive=True)
after = sum(os.path.getsize(f) for f in files)
print(f"Optimized {len(files)} artworks: {before / 1024 / 1024:.2f} MB -> {after / 1024 / 1024:.2f} MB")
