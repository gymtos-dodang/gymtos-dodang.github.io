# 렌더(out/food/*.png) → 여백 자르고 부드러운 바닥 그림자 붙여 240px webp (out/food3d/)
from PIL import Image, ImageDraw, ImageFilter
import os, glob
os.makedirs("out/food3d", exist_ok=True)
for f in sorted(glob.glob("out/food/*.png")):
    k = os.path.basename(f)[:-4]
    im = Image.open(f).convert("RGBA"); im = im.crop(im.getbbox())
    w, h = im.size; S = 480; sc = min(456 / w, 436 / h)
    im = im.resize((round(w * sc), round(h * sc)), Image.LANCZOS); w, h = im.size
    c = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    x, y = (S - w) // 2, (S - h) // 2 - 10
    sh = Image.new("L", (S, S), 0)
    ImageDraw.Draw(sh).ellipse([x + w * 0.10, y + h - 26, x + w * 0.90, y + h + 22], fill=70)
    sh = sh.filter(ImageFilter.GaussianBlur(12))
    c.paste(Image.new("RGBA", (S, S), (40, 44, 52, 255)), (0, 0), sh)
    c.alpha_composite(im, (x, y))
    c.resize((240, 240), Image.LANCZOS).save(f"out/food3d/{k}.webp", quality=88, method=6)
