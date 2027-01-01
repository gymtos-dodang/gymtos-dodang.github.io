"""PT노트 나 탭 밤하늘(출석 별자리)용 3D 별·달 그림 — python3 make_sky3d.py -> out/sky3d/*.webp (96px)"""
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_icons3d as K
from make_icons3d import mat, grad_mat, finish, sphere
from PIL import Image
OUT = os.path.join(K.OUT, "sky3d"); os.makedirs(OUT, exist_ok=True)
R = math.radians


def orb(c0, c1, emis=0.12):
    o = sphere(0.85, (0, 0, 0), 64, 32)
    finish(o, grad_mat("orb", c0, c1, 0.22, emis=emis, coat=0.6), 0, subsurf=1)


def star():
    s = K.star_obj(0.95, 0.47, 0.42)
    m = mat("gold", "#FFC531", 0.22, 0.85, 0.3)
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Emission Color"].default_value = K.hexc("#FFB81F"); b.inputs["Emission Strength"].default_value = 0.15
    finish(s, m, 0.13, 6, subsurf=2)
    s.rotation_euler = (R(-8), 0, R(-14))


def moon():
    a = sphere(0.85, (0, 0, 0), 64, 32); a.scale = (1, 0.55, 1)
    c = sphere(0.80, (0.42, 0, 0.20), 64, 32); c.scale = (1, 1.4, 1)
    bm = a.modifiers.new("b", "BOOLEAN"); bm.operation = "DIFFERENCE"; bm.object = c
    c.hide_render = True; c.hide_viewport = True
    a.data.materials.append(grad_mat("moon", "#F4D98A", "#FFF6D0", 0.35, emis=0.2, coat=0.2))
    for p in a.data.polygons:
        p.use_smooth = True
    a.rotation_euler = (0, R(20), R(-10))


SPR = {"orb_w": lambda: orb("#AEBBE6", "#FFFFFF"), "orb_s": lambda: orb("#7F98DA", "#EAF0FF"), "orb_b": lambda: orb("#E09A5A", "#FFE3C2"),
       "me_M": lambda: orb("#C80F1F", "#FF5C66", 0.18), "me_F": lambda: orb("#D6204F", "#FF8DB0", 0.18), "star": star, "moon": moon}
for n, fn in SPR.items():
    K.SIZE, K.SAMPLES = 256, 64
    sc = K.setup(); fn()
    for l in bpy.data.lights:
        l.energy *= 0.38
    sc.world.node_tree.nodes["Background"].inputs[1].default_value = 0.25
    p = os.path.join(OUT, n + ".png"); sc.render.filepath = p
    bpy.ops.render.render(write_still=True)
    im = Image.open(p).convert("RGBA"); im = im.crop(im.getbbox()); s = max(im.size)
    c = Image.new("RGBA", (s, s), (0, 0, 0, 0)); c.paste(im, ((s - im.width) // 2, (s - im.height) // 2))
    c.resize((96, 96), Image.LANCZOS).save(os.path.join(OUT, n + ".webp"), quality=92, method=6); os.remove(p)
    print("OK", n, flush=True)
