"""움직이는 3D 아이콘: python3 make_icons3d.py anim <이름…> (out/anim/<이름>_NN.png 20장) 뒤에 이 파일 → out/i3d_a/<이름>.webp (112px, 같은 자리로 잘라 이어 붙임)"""
from PIL import Image
import glob, os, sys
os.makedirs("out/i3d_a", exist_ok=True)
for k in sys.argv[1:]:
    fs = [Image.open(f).convert("RGBA") for f in sorted(glob.glob(f"out/anim/{k}_*.png"))]
    bx = [fs[0].width, fs[0].height, 0, 0]
    for f in fs:
        b = f.getbbox(); bx = [min(bx[0], b[0]), min(bx[1], b[1]), max(bx[2], b[2]), max(bx[3], b[3])]
    s = max(bx[2] - bx[0], bx[3] - bx[1]) + 4; cx, cy = (bx[0] + bx[2]) // 2, (bx[1] + bx[3]) // 2
    box = (cx - s // 2, cy - s // 2, cx - s // 2 + s, cy - s // 2 + s)
    out = [f.crop(box).resize((112, 112), Image.LANCZOS) for f in fs]
    out[0].save(f"out/i3d_a/{k}.webp", save_all=True, append_images=out[1:], duration=110, loop=0, quality=70, method=6)
