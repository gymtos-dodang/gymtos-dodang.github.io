# 렌더(out/pump_<표정>.png) → 사이트 SVG 틀(viewBox -58 -54 116 104, 얼굴 가운데 0,0)에 맞춰 같은 자리로 잘라 webp (out/pump3d/)
from PIL import Image
import numpy as np, os, glob
os.makedirs("out/pump3d", exist_ok=True)
b = np.array(Image.open("out/pump_base.png").convert("RGBA")).astype(int)
red = (b[..., 0] > 170) & (b[..., 1] < 120) & (b[..., 2] < 130) & (b[..., 3] > 200)
cc = red.sum(0); xs = np.nonzero(cc > cc.max() * 0.25)[0]; l, r = xs.min(), xs.max()
rc = red.sum(1); ys = np.nonzero(rc > rc.max() * 0.25)[0]; t, bt = ys.min(), ys.max()
# 세로는 0.93배 눌린 머리라 가로 폭으로 반지름을 잡고, 위아래는 25% 문턱에서 잘린 만큼 가운데만 씀
cx, rad, cy = (l + r) / 2, (r - l) / 2 / 0.97, (t + bt) / 2
k = rad / 26.0                                   # 1단위 = k 픽셀 (얼굴 반지름 26단위 — 꼬리 하트까지 틀 안에)
print("center", cx, cy, "rad", rad, "k", round(k, 2))
box = (round(cx - 58 * k), round(cy - 54 * k), round(cx + 58 * k), round(cy + 50 * k))
for f in sorted(glob.glob("out/pump_*.png")):
    m = os.path.basename(f)[5:-4]
    im = Image.open(f).convert("RGBA").crop(box).resize((348, 312), Image.LANCZOS)
    im.save(f"out/pump3d/{m}.webp", quality=90, method=6)
