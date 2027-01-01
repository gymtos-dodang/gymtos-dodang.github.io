"""PT노트 식단 음식 3D 그림 (Blender bpy) — python3 make_food3d.py [id ...] -> out/food/<id>.png
make_icons3d.py의 도구(재질·모양·합치기)를 같이 씀. 음식은 바닥(z=0)에 놓고 그림자 받이 바닥을 깖."""
import bpy, math, os, sys, random
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_icons3d as K
from make_icons3d import mat, grad_mat, finish, cyl, box, sphere, torus, merge, drop, hexc

OUT = os.path.join(K.OUT, "food")
os.makedirs(OUT, exist_ok=True)
R = math.radians


def setup():
    K.SIZE, K.SAMPLES = 320, 56
    sc = K.setup()
    cam = sc.camera
    cam.location = (0, -6.4, 3.3)
    d = Vector((0, 0, 0.48)) - cam.location
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    for l in bpy.data.lights:
        l.energy *= 0.42
    sc.world.node_tree.nodes["Background"].inputs[1].default_value = 0.32
    return sc


def stripe_mat(name, base, stripe, n=6, width=0.22, diag=0.6, rough=0.45, axis="X"):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    a = nt.nodes.new("ShaderNodeMath"); a.operation = "MULTIPLY"; a.inputs[1].default_value = diag
    nt.links.new(sep.outputs["Y" if axis == "X" else "X"], a.inputs[0])
    add = nt.nodes.new("ShaderNodeMath"); add.operation = "ADD"
    nt.links.new(sep.outputs[axis], add.inputs[0]); nt.links.new(a.outputs[0], add.inputs[1])
    mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = n
    nt.links.new(add.outputs[0], mul.inputs[0])
    fr = nt.nodes.new("ShaderNodeMath"); fr.operation = "FRACT"
    nt.links.new(mul.outputs[0], fr.inputs[0])
    lt = nt.nodes.new("ShaderNodeMath"); lt.operation = "LESS_THAN"; lt.inputs[1].default_value = width
    nt.links.new(fr.outputs[0], lt.inputs[0])
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
    mix.inputs[6].default_value = hexc(base); mix.inputs[7].default_value = hexc(stripe)
    nt.links.new(lt.outputs[0], mix.inputs[0])
    nt.links.new(mix.outputs[2], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = 0.1
    return m


def glass(name="glass", color="#FFFFFF", alpha=0.26):
    m = mat(name, color, 0.08, 0, 0.5)
    m.node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = alpha
    return m


def lumpy(o, amp=0.06, size=0.5):
    t = bpy.data.textures.new("n", "CLOUDS")
    t.noise_scale = size
    d = o.modifiers.new("d", "DISPLACE")
    d.texture = t
    d.strength = amp
    d.mid_level = 0.5
    return o


def ell(r, sc, loc=(0, 0, 0), rot=(0, 0, 0), seg=48, rings=24):
    o = sphere(r, loc, seg, rings)
    o.scale = sc
    o.rotation_euler = rot
    return o


def taper(o, r, axis=0, p=0.45, lo=True, hi=True):
    """양 끝(또는 한쪽)을 뾰족하게"""
    for v in o.data.vertices:
        c = v.co[axis] / r
        if (c > 0 and hi) or (c < 0 and lo):
            k = max(0.0, 1 - abs(c)) ** p
            for i in range(3):
                if i != axis:
                    v.co[i] *= k
    return o


def bowl(color, rim=None):
    b = sphere(0.82, (0, 0, 0.62), 64, 32)
    for v in b.data.vertices:
        if v.co.z > 0:
            v.co.z = 0
        v.co.z *= 0.74
        if v.co.z < -0.55:
            v.co.z = -0.55
    objs = [finish(b, grad_mat("bowl", color[0], color[1], 0.25, coat=0.5), 0, subsurf=1),
            finish(torus(0.80, 0.05, (0, 0, 0.62)), mat("rim", rim or color[1], 0.25, 0, 0.5), 0)]
    for o in objs:
        o.location.z -= 0.05
    return objs


def mound(color, h=0.42, lump=0.05):
    m = sphere(0.70, (0, 0, 0.55), 48, 24)
    for v in m.data.vertices:
        v.co.z = max(v.co.z, 0) * h / 0.70
    return finish(lumpy(m, lump, 0.25), color, 0, subsurf=1)


def on_mound(n, h=0.42, rmax=0.62, seed=1):
    rnd = random.Random(seed)
    for _ in range(n):
        a, rr = rnd.uniform(0, 2 * math.pi), rmax * math.sqrt(rnd.uniform(0, 1))
        z = 0.55 + h * math.sqrt(max(0.0, 1 - (rr / 0.70) ** 2))
        yield (rr * math.cos(a), rr * math.sin(a), z), rnd


def grains(mats, n=110, seed=1, r=0.036, sc=(2.0, 1, 0.9)):
    out = []
    for p, rnd in on_mound(n, seed=seed):
        g = ell(r, sc, p, (rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), rnd.uniform(0, 3.14)), 10, 6)
        out.append(finish(g, rnd.choice(mats), 0))
    return out


def lemon(loc, rot=(R(70), 0, R(20))):
    a = finish(cyl(0.22, 0.05, loc, rot, 40), mat("lm", "#F2CF3A", 0.4), 0.02, 3)
    b = finish(cyl(0.18, 0.054, loc, rot, 40), mat("lm2", "#FBEA8A", 0.35), 0)
    return [a, b]


def leaf(loc, rot=(0, 0, 0), s=1.0, color="#3E9B4F"):
    l = ell(0.16 * s, (1.6, 0.8, 0.18), loc, rot, 20, 10)
    return finish(l, mat("leaf", color, 0.45), 0)


# ---------- 탄수화물 ----------
def rice_white():
    return bowl(("#2F4FA8", "#5577D6")) + [mound(mat("r", "#F4F1E8", 0.55, 0, 0))] + grains([mat("g", "#FFFFFF", 0.5, 0, 0)])


def rice_brown():
    return bowl(("#7A5A3C", "#A9825A")) + [mound(mat("r", "#D2B088", 0.6, 0, 0))] + \
        grains([mat("g", "#E3C9A4", 0.55, 0, 0), mat("g2", "#C49B6C", 0.55, 0, 0)], seed=2)


def rice_mixed():
    ms = [mat("g", "#FBF8F0", 0.5, 0, 0)] * 4 + [mat("g2", "#6A3F63", 0.5, 0, 0), mat("g3", "#2E2A2A", 0.5, 0, 0), mat("g4", "#E2B24A", 0.5, 0, 0)]
    return bowl(("#2E7D6B", "#52B39C")) + [mound(mat("r", "#E9DDD6", 0.55, 0, 0))] + grains(ms, seed=3)


def oatmeal():
    objs = bowl(("#E9E4DA", "#FFFFFF"), "#F4F1EA") + [mound(mat("o", "#DCC096", 0.6, 0, 0), 0.34, 0.07)]
    fl = [mat("f", "#EBD7B2", 0.6, 0, 0), mat("f2", "#D3B482", 0.6, 0, 0)]
    for p, rnd in on_mound(70, 0.34, seed=4):
        objs.append(finish(ell(0.06, (1.2, 0.9, 0.25), p, (rnd.uniform(-.6, .6), rnd.uniform(-.6, .6), rnd.uniform(0, 3)), 10, 6), rnd.choice(fl), 0))
    for x, y in ((-0.22, -0.28), (0.1, -0.38), (0.3, -0.12)):
        objs.append(finish(sphere(0.085, (x, y, 0.86), 16, 10), mat("bb", "#3B4A8F", 0.35), 0))
    return objs


def sweet_potato():
    sp = sphere(1.0, (0, 0, 0), 48, 24)
    taper(sp, 1.0, 0, 0.5)
    sp.scale = (0.98, 0.40, 0.36)
    sp.location = (-0.12, 0.18, 0.36)
    sp.rotation_euler = (0, R(-8), R(12))
    objs = [finish(lumpy(sp, 0.05, 0.4), grad_mat("sp", "#7A2F52", "#A04A72", 0.5, coat=0.1), 0, subsurf=1)]
    rx = (R(78), 0, R(-18))
    objs.append(finish(cyl(0.30, 0.16, (0.50, -0.42, 0.30), rx, 40), mat("sk", "#8A3A5E", 0.5), 0.04, 4))
    objs.append(finish(cyl(0.26, 0.17, (0.495, -0.435, 0.30), rx, 40), grad_mat("in", "#EFB73E", "#F8D66A", 0.5, coat=0.1), 0.03, 4))
    return objs


def potato():
    skin = grad_mat("p", "#C9A468", "#E3C58C", 0.6, coat=0)
    eye = mat("e", "#9A7440", 0.6, 0, 0)
    objs = []
    for (loc, sc, rz) in (((-0.32, 0.12, 0.40), (0.62, 0.46, 0.40), 0.3), ((0.42, -0.26, 0.32), (0.50, 0.40, 0.32), -0.5)):
        o = ell(1.0, sc, loc, (0, 0, rz))
        objs.append(finish(lumpy(o, 0.10, 0.6), skin, 0, subsurf=1))
    for p in ((-0.45, -0.30, 0.50), (-0.15, -0.32, 0.30), (0.30, -0.62, 0.38), (0.62, -0.55, 0.26)):
        objs.append(finish(ell(0.04, (1, 0.5, 0.8), p, seg=10, rings=6), eye, 0))
    return objs


def pumpkin():
    p = sphere(0.78, (0, 0, 0), 96, 32)
    for v in p.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        k = 1 - 0.07 * abs(math.cos(5 * a)) ** 2.5
        v.co.x *= k; v.co.y *= k
        v.co.z *= 0.72
        r = math.hypot(v.co.x, v.co.y)
        if r < 0.3 and v.co.z > 0:
            v.co.z -= (0.3 - r) * 0.35
    p.location = (0, 0, 0.56)
    objs = [finish(p, grad_mat("pk", "#285C33", "#3F8A4C", 0.42), 0, subsurf=1),
            finish(cyl(0.09, 0.26, (0.02, 0, 1.12), (0, R(12), 0), 12), mat("st", "#B9A36A", 0.6, 0, 0), 0.03, 3)]
    w = sphere(0.36, (0.62, -0.62, 0.18), 32, 16)                      # 잘라 낸 조각
    w.scale = (1.0, 0.55, 0.5)
    objs.append(finish(w, grad_mat("cut", "#F2A03A", "#F8C15A", 0.5, coat=0.1), 0, subsurf=1))
    return objs


def bagel():
    t = torus(0.52, 0.27, (0, 0, 0))
    t.scale = (1, 1, 0.78)
    objs = [finish(t, grad_mat("bg", "#D9A55E", "#B87434", 0.5, coat=0.15), 0)]
    rnd = random.Random(5)
    seed = mat("sd", "#F4E6C2", 0.5, 0, 0)
    for _ in range(46):
        a, rr = rnd.uniform(0, 6.28), rnd.uniform(0.36, 0.68)
        z = 0.21 * math.sqrt(max(0, 1 - ((rr - 0.52) / 0.27) ** 2))
        objs.append(finish(ell(0.03, (1.7, 0.9, 0.6), (rr * math.cos(a), rr * math.sin(a), z), (0, 0, rnd.uniform(0, 3)), 8, 5), seed, 0))
    e = K.group(objs, rot=(R(48), 0, R(-14)), loc=(0, 0, 0.56), scale=1.12)
    return None


def bread():
    crust = grad_mat("cr", "#B9783A", "#9A5E28", 0.55, coat=0)
    inner = mat("in", "#F3E1BC", 0.65, 0, 0)
    objs = []
    for (x, y, rz) in ((-0.16, 0.20, R(10)), (0.16, -0.14, R(-6))):
        parts = [box(1.0, 0.16, 0.78, (0, 0, 0.45)), cyl(0.30, 0.16, (-0.24, 0, 0.84), (R(90), 0, 0), 32), cyl(0.30, 0.16, (0.24, 0, 0.84), (R(90), 0, 0), 32),
                 box(0.5, 0.16, 0.3, (0, 0, 0.93))]
        c = merge(parts, crust, voxel=0.03, smooth=4)
        f = [box(0.88, 0.05, 0.70, (0, -0.075, 0.46)), cyl(0.245, 0.05, (-0.235, -0.075, 0.835), (R(90), 0, 0), 32), cyl(0.245, 0.05, (0.235, -0.075, 0.835), (R(90), 0, 0), 32),
             box(0.46, 0.05, 0.26, (0, -0.075, 0.90))]
        fi = merge(f, inner, voxel=0.025, smooth=3)
        K.group([c, fi], rot=(R(-14), 0, rz), loc=(x, y, 0.02), scale=1.05)
    return None


def banana():
    peel = grad_mat("bn", "#F0C22E", "#FADF57", 0.45, coat=0.1)
    tipm = mat("tp", "#6B4A2A", 0.6, 0, 0)
    for (y, z, ry, s) in ((0.16, 0.50, 0, 1.0), (-0.16, 0.30, R(0), 0.92)):
        b = sphere(1.0, (0, 0, 0), 48, 24)
        taper(b, 1.0, 0, 0.32)
        parts = []
        for v in b.data.vertices:
            x = v.co.x
            v.co.y *= 0.19; v.co.z *= 0.19
            v.co.z += 0.42 * x * x
        o = finish(b, peel, 0, subsurf=1)
        e1 = finish(sphere(0.05, (-0.97, 0, 0.40), 10, 6), tipm, 0)
        e2 = finish(cyl(0.045, 0.16, (1.0, 0, 0.44), (0, R(60), 0), 10), tipm, 0.01, 2)
        K.group([o, e1, e2], rot=(R(-20), 0, R(8)), loc=(0, y, z - 0.18), scale=0.98 * s)
    return None


def pasta():
    objs = [finish(cyl(0.95, 0.06, (0, 0, 0.05), v=64), mat("pl", "#F4F6F9", 0.3, 0, 0.4), 0.03, 4),
            finish(torus(0.90, 0.05, (0, 0, 0.09)), mat("pl2", "#E3E8EF", 0.3, 0, 0.4), 0)]
    nd = [grad_mat("n", "#E9BF5A", "#F7DD8A", 0.45, coat=0.2)]
    rnd = random.Random(7)
    for i in range(16):
        t = i / 15
        o = torus(0.50 - 0.34 * t + rnd.uniform(-.03, .03), 0.045, (rnd.uniform(-.05, .05), rnd.uniform(-.05, .05), 0.15 + 0.36 * t),
                  (rnd.uniform(-.28, .28), rnd.uniform(-.28, .28), 0))
        objs.append(finish(o, nd[0], 0))
    objs.append(finish(ell(0.13, (1, 1, 0.9), (0.42, -0.42, 0.20)), mat("tm", "#E2402F", 0.3, 0, 0.4), 0))
    objs.append(leaf((0.02, -0.10, 0.58), (0.2, 0.2, 0.6), 0.9))
    objs.append(leaf((-0.48, -0.36, 0.14), (0, 0, 2.2), 0.8))
    return objs


def tteok():
    w = grad_mat("tk", "#EFE9DC", "#FFFFFF", 0.55, coat=0.1)
    objs = []
    for (x, y, z, rz) in ((0, 0.22, 0.17, R(8)), (0.03, -0.14, 0.17, R(4)), (0.0, 0.05, 0.46, R(12))):
        objs.append(finish(cyl(0.17, 1.5, (x, y, z), (0, R(90), rz), 32), w, 0.16, 8))
    return objs


# ---------- 단백질 ----------
def chicken():
    c = ell(1.0, (0.92, 0.58, 0.26), (0, 0, 0.27), (0, 0, R(8)))
    objs = [finish(lumpy(c, 0.05, 0.6), stripe_mat("ck", "#E2B470", "#8A5A2B", 6, 0.2, 0.5), 0, subsurf=1),
            leaf((0.72, -0.36, 0.14), (0, 0, 0.5), 0.8), leaf((0.82, -0.18, 0.12), (0, 0, -0.3), 0.7)]
    return objs


def tender():
    m = stripe_mat("td", "#E6BE80", "#946433", 7, 0.2, 0.5)
    objs = []
    for (y, z, rz) in ((0.30, 0.16, R(6)), (0.0, 0.26, R(0)), (-0.30, 0.36, R(-6))):
        o = ell(1.0, (0.80, 0.24, 0.15), (0, y, z), (R(-12), 0, rz))
        objs.append(finish(lumpy(o, 0.03, 0.5), m, 0, subsurf=1))
    objs.append(finish(sphere(0.09, (0.85, 0.30, 0.45), 16, 8), mat("lm", "#EBD75A", 0.4), 0))
    return objs


def thigh():
    t = ell(1.0, (0.88, 0.70, 0.22), (0, 0, 0.24), (0, 0, R(-10)))
    objs = [finish(lumpy(t, 0.14, 0.8), stripe_mat("th", "#D49A62", "#7E4E26", 4, 0.18, 0.4), 0, subsurf=1),
            leaf((-0.70, -0.44, 0.13), (0, 0, 2.4), 0.8)]
    return objs


def steak(base, stripe, fat):
    s = ell(1.0, (0.95, 0.62, 0.21), (0.04, 0, 0.23), (0, 0, R(6)))
    f = ell(1.0, (0.98, 0.64, 0.17), (-0.05, 0.03, 0.20), (0, 0, R(6)))
    return [finish(lumpy(f, 0.04, 0.6), mat("fat", fat, 0.5, 0, 0.1), 0, subsurf=1),
            finish(lumpy(s, 0.04, 0.6), stripe_mat("stk", base, stripe, 4, 0.15, 0.55), 0, subsurf=1)]


def beef():
    return steak("#B9493C", "#7A2E24", "#F1E2CF") + [leaf((0.80, -0.32, 0.13), (0, 0, 0.6), 0.8, "#4C8F45")]


def pork():
    pm, top = grad_mat("pk", "#D98C86", "#EDAAA2", 0.45), mat("pt", "#F2BDB4", 0.45)
    objs = []
    for (x, y, z, rx) in ((-0.36, 0.14, 0.42, R(64)), (0.28, -0.12, 0.40, R(58))):
        objs.append(finish(cyl(0.48, 0.26, (x, y, z), (rx, 0, R(-10)), 40), pm, 0.10, 6))
        d = Vector((0, -math.sin(rx), math.cos(rx))) * 0.135
        objs.append(finish(cyl(0.36, 0.02, (x + d.x, y + d.y * 1.0, z + d.z), (rx, 0, R(-10)), 40), top, 0.008, 2))
    return objs


def fish():
    f = sphere(1.0, (0, 0, 0), 48, 24)
    taper(f, 1.0, 0, 0.5, lo=False)
    f.scale = (0.95, 0.50, 0.19)
    f.location = (0, 0.05, 0.22)
    f.rotation_euler = (0, 0, R(8))
    objs = [finish(f, stripe_mat("wf", "#F6EEDF", "#E2D3BA", 8, 0.16, -0.5, 0.45), 0, subsurf=1)]
    objs += lemon((0.55, -0.42, 0.18))
    objs.append(leaf((-0.62, -0.42, 0.12), (0, 0, 2.5), 0.8))
    return objs


def salmon():
    s = finish(box(1.5, 0.82, 0.36, (0, 0.05, 0.24), (0, 0, R(6))), stripe_mat("sm", "#F37A4A", "#FBD3BE", 7, 0.14, 0.55, 0.38), 0.14, 8)
    sk = finish(box(1.52, 0.84, 0.07, (0, 0.05, 0.05), (0, 0, R(6))), mat("skn", "#5C6670", 0.35, 0.3), 0.03, 4)
    return [s, sk] + lemon((0.58, -0.50, 0.20)) + [leaf((-0.66, -0.50, 0.12), (0, 0, 2.6), 0.8)]


def fishbody(sx=1.0):
    b = sphere(1.0, (0, 0, 0), 64, 32)
    for v in b.data.vertices:
        x = v.co.x
        k = (1 - abs(x)) ** (0.42 if x > 0 else 0.75)          # 머리(+x) 뭉툭, 꼬리(-x) 가늘게
        v.co.y *= 0.17 * k; v.co.z *= 0.30 * k
    return b


def mackerel():
    body = finish(fishbody(), grad_mat("mk", "#E6EBF0", "#1F4F73", 0.28, coat=0.4), 0, subsurf=1)
    dark, eye, wh = mat("fin", "#264B66", 0.4), mat("e", "#111111", 0.2), mat("w", "#FFFFFF", 0.3)
    objs = [body]
    for s in (-1, 1):
        t = ell(0.2, (1.5, 0.12, 0.55), (-1.08, 0, s * 0.14), (0, R(-s * 32), 0), 16, 8)
        objs.append(finish(t, dark, 0))
    objs.append(finish(ell(0.16, (1.6, 0.12, 0.5), (0.0, 0, 0.30), (0, R(-14), 0), 16, 8), dark, 0))
    objs.append(finish(ell(0.12, (1.5, 0.12, 0.5), (0.25, -0.04, -0.20), (0, R(20), 0), 16, 8), mat("f2", "#C9D3DD", 0.3), 0))
    objs.append(finish(ell(0.06, (1, 0.4, 1), (0.74, -0.085, 0.05), seg=12, rings=8), wh, 0))
    objs.append(finish(ell(0.035, (1, 0.4, 1), (0.75, -0.105, 0.05), seg=12, rings=8), eye, 0))
    for i in range(6):                                           # 등 무늬
        objs.append(finish(ell(0.05, (0.5, 0.25, 1.6), (-0.55 + i * 0.2, -0.125 + 0.012 * abs(i - 2.5), 0.155), (0, R(25), 0), 8, 6), dark, 0))
    K.group(objs, rot=(R(-14), 0, R(14)), loc=(0.06, 0, 0.50), scale=0.98)
    return None


def shrimp():
    body = grad_mat("sh", "#FF7A5C", "#FFB199", 0.35, coat=0.3)
    parts = []
    n = 10
    for i in range(n):
        t = i / (n - 1)
        a = R(205 - 235 * t)
        rr = 0.27 - 0.15 * t
        parts.append(ell(rr, (1, 0.8, 1), (0.52 * math.cos(a), 0, 0.52 * math.sin(a)), seg=24, rings=12))
    b = merge(parts, body, voxel=0.025, smooth=3)
    red, eye = mat("tl", "#E8503F", 0.35), mat("e", "#111111", 0.2)
    a = R(-30)
    tx, tz = 0.52 * math.cos(a), 0.52 * math.sin(a)
    objs = [b]
    for s in (-1, 1):
        objs.append(finish(ell(0.16, (1.5, 0.25, 0.6), (tx + 0.20, 0, tz - 0.12 + s * 0.09), (0, R(35 - s * 25), 0), 16, 8), red, 0))
    objs.append(finish(sphere(0.04, (-0.58, -0.17, -0.16), 10, 6), eye, 0))
    K.group(objs, rot=(R(-10), 0, R(-10)), loc=(-0.05, 0, 0.78), scale=1.0)
    return None


def squid():
    pink = grad_mat("sq", "#EFA2AB", "#F8C9CE", 0.38, coat=0.3)
    parts = [drop(0.40, 0.95, 0, (0, 0, 0.78), ys=0.85)]
    for s in (-1, 1):
        parts.append(ell(0.30, (1.0, 0.25, 0.75), (s * 0.34, 0, 1.40), (0, R(s * 28), 0), 24, 12))
        for j, x0 in enumerate((0.07, 0.19, 0.31)):
            for i in range(9):
                t = i / 8
                parts.append(sphere(0.06 - 0.02 * t, (s * (x0 + (0.10 + 0.10 * j) * t * t), 0.02 * j, 0.50 - 0.42 * t), 12, 6))
    b = merge(parts, pink, voxel=0.022, smooth=3)
    objs = [b]
    for s in (-1, 1):
        objs.append(finish(ell(0.05, (1, 0.5, 1.2), (s * 0.15, -0.31, 0.70), seg=12, rings=8), mat("e", "#1A1A1A", 0.2), 0))
    K.group(objs, rot=(R(-6), 0, R(-10)), loc=(0, 0, -0.12), scale=1.02)
    return None


def tofu():
    objs = [finish(box(1.15, 0.95, 0.64, (0, 0, 0.33), (0, 0, R(-24))), grad_mat("tf", "#EFE0B8", "#FBF3DC", 0.5, coat=0.1), 0.07, 6)]
    g = mat("go", "#58A84E", 0.45)
    for (x, y) in ((-0.2, -0.1), (0.05, 0.12), (0.22, -0.16), (-0.02, -0.28), (0.28, 0.1)):
        objs.append(finish(torus(0.045, 0.02, (x, y, 0.665)), g, 0))
    return objs


def eggshape(r, color):
    e = sphere(r, (0, 0, 0), 48, 32)
    for v in e.data.vertices:
        t = v.co.z / r
        v.co.z *= 1.28
        if t > 0:
            v.co.x *= 1 - 0.20 * t; v.co.y *= 1 - 0.20 * t
    return e


def halfegg(loc, rot, yolk=True):
    w = eggshape(0.36, None)
    for v in w.data.vertices:
        if v.co.y < 0:
            v.co.y *= 0.12
    objs = [finish(w, mat("ew", "#FBF8F0", 0.35, 0, 0.3), 0, subsurf=1)]
    y = ell(0.17, (1, 0.35, 1), (0, -0.05, -0.04), seg=32, rings=16)
    objs.append(finish(y, grad_mat("yk", "#F2A81E", "#FAD04A", 0.35, coat=0.3) if yolk else mat("hol", "#EDE6D6", 0.5, 0, 0), 0, subsurf=1))
    K.group(objs, rot=rot, loc=loc)


def egg():
    e = eggshape(0.40, None)
    e.location = (0.36, 0.12, 0.50)
    e.rotation_euler = (0, R(14), 0)
    finish(e, grad_mat("eg", "#C98E5E", "#E5B58A", 0.42), 0, subsurf=1)
    halfegg((-0.42, -0.25, 0.44), (R(-16), R(-10), R(-14)))
    return None


def egg_white():
    halfegg((-0.36, 0.05, 0.44), (R(-16), R(-8), R(-16)), yolk=False)
    halfegg((0.40, -0.22, 0.42), (R(-20), R(10), R(12)), yolk=False)
    return None


def shaker():
    objs = [finish(cyl(0.38, 0.62, (0, 0, 0.35), v=48), grad_mat("lq", "#6E452C", "#9B6A48", 0.4), 0.04, 4),
            finish(cyl(0.44, 1.18, (0, 0, 0.60), v=48), glass(), 0.05, 4),
            finish(cyl(0.48, 0.24, (0, 0, 1.28), v=48), mat("lid", K.RED, 0.35), 0.06, 5),
            finish(cyl(0.16, 0.16, (0.12, 0, 1.46), v=32), mat("lid2", K.RED_D, 0.35), 0.04, 4)]
    for i in range(3):
        objs.append(finish(box(0.14, 0.02, 0.025, (0.22, -0.40, 0.45 + i * 0.22), (0, 0, R(28))), mat("mk", "#FFFFFF", 0.4), 0))
    K.group(objs, rot=(0, 0, 0), loc=(0, 0, 0), scale=0.92)
    return None


# ---------- 지방 ----------
def almond():
    m = stripe_mat("al", "#B5733F", "#9C5E31", 11, 0.35, 0.0, 0.55)
    objs = []
    for (x, y, z, rz, ry) in ((-0.42, 0.22, 0.17, R(25), 0), (0.40, 0.18, 0.17, R(-35), 0), (0.0, -0.32, 0.17, R(80), 0)):
        a = sphere(1.0, (0, 0, 0), 32, 16)
        taper(a, 1.0, 0, 0.55, lo=False)
        a.scale = (0.46, 0.27, 0.16)
        a.location = (x, y, z); a.rotation_euler = (0, ry, rz)
        objs.append(finish(a, m, 0, subsurf=1))
    return objs


def walnut():
    m = grad_mat("wn", "#B98A55", "#D9B483", 0.6, coat=0)
    objs = []
    for (x, y, r) in ((-0.38, 0.12, 0.42), (0.42, -0.18, 0.36)):
        w = ell(r, (1, 0.92, 0.9), (x, y, r * 0.88))
        objs.append(finish(lumpy(w, 0.16, 0.16), m, 0, subsurf=1))
        objs.append(finish(torus(r * 0.93, 0.03, (x, y, r * 0.88), (R(90), 0, R(70))), mat("sm", "#9A6E3E", 0.6, 0, 0), 0))
    return objs


def avocado():
    def pear(r):
        p = sphere(r, (0, 0, 0), 48, 32)
        for v in p.data.vertices:
            t = v.co.z / r
            if t > 0:
                v.co.x *= 1 - 0.36 * t; v.co.y *= 1 - 0.36 * t
                v.co.z *= 1.35
        return p
    sk = pear(0.58)
    for v in sk.data.vertices:
        if v.co.y < 0:
            v.co.y *= 0.05
        else:
            v.co.y *= 0.75
    fl = pear(0.51)
    for v in fl.data.vertices:
        v.co.y *= 0.06
    fl.location = (0, -0.04, 0.02)
    pit = ell(0.21, (1, 0.8, 1), (0, -0.09, -0.12))
    objs = [finish(sk, grad_mat("ask", "#2F5A27", "#4A7D3A", 0.45), 0, subsurf=1),
            finish(fl, grad_mat("afl", "#C9DD6E", "#EDF2A6", 0.45, coat=0.15), 0, subsurf=1),
            finish(pit, grad_mat("pit", "#6E4324", "#9A6638", 0.35, coat=0.4), 0, subsurf=1)]
    K.group(objs, rot=(R(-18), 0, R(-14)), loc=(0, 0, 0.62), scale=1.02)
    return None


def olive_oil():
    oil = grad_mat("oil", "#C9A92E", "#E6CF52", 0.12, coat=0.6)
    objs = [finish(cyl(0.34, 0.98, (-0.12, 0, 0.50), v=48), oil, 0.10, 6),
            finish(cyl(0.13, 0.34, (-0.12, 0, 1.12), v=32), oil, 0.03, 4),
            finish(cyl(0.16, 0.14, (-0.12, 0, 1.34), v=32), mat("cap", "#2A2D34", 0.4), 0.03, 4),
            finish(cyl(0.345, 0.36, (-0.12, 0, 0.48), v=48), mat("lb", "#F6F1E2", 0.5, 0, 0), 0.01, 2),
            finish(ell(0.13, (1, 1, 1.3), (-0.12, -0.345, 0.48), seg=16, rings=10), mat("ol", "#6F8F3A", 0.35), 0)]
    objs.append(finish(ell(0.15, (1, 1, 1.25), (0.52, -0.30, 0.18), (R(70), 0, 0.5), 24, 12), mat("ol2", "#6F8F3A", 0.3, 0, 0.4), 0))
    objs.append(leaf((0.66, -0.10, 0.10), (0, 0, 0.9), 0.9, "#4F7A3A"))
    return objs


def peanut_butter():
    objs = [finish(cyl(0.44, 0.70, (-0.10, 0, 0.38), v=48), grad_mat("pb", "#A8682E", "#C98A45", 0.45), 0.05, 4),
            finish(cyl(0.49, 0.80, (-0.10, 0, 0.42), v=48), glass(alpha=0.22), 0.08, 5),
            finish(cyl(0.50, 0.18, (-0.10, 0, 0.90), v=48), mat("lid", K.RED, 0.35), 0.05, 5),
            finish(cyl(0.495, 0.30, (-0.10, 0, 0.40), v=48), mat("lb", "#F6F1E2", 0.5, 0, 0), 0.01, 2)]
    pn = merge([sphere(0.15, (0.58, -0.36, 0.15), 24, 12), sphere(0.13, (0.78, -0.26, 0.14), 24, 12)], grad_mat("pn", "#C9A06A", "#E2C08C", 0.6, coat=0), voxel=0.02, smooth=4)
    objs.append(pn)
    return objs


FOODS = {f.__name__: f for f in (rice_white, rice_brown, rice_mixed, sweet_potato, potato, pumpkin, oatmeal, bagel, bread, banana, pasta, tteok,
                                 chicken, tender, thigh, beef, pork, fish, salmon, mackerel, shrimp, squid, tofu, egg, egg_white, shaker,
                                 almond, walnut, avocado, olive_oil, peanut_butter)}

if __name__ == "__main__":
    names = [a for a in sys.argv[1:] if a in FOODS] or list(FOODS)
    for n in names:
        sc = setup()
        objs = FOODS[n]()
        if objs:
            K.group(objs)
        sc.render.filepath = os.path.join(OUT, n + ".png")
        bpy.ops.render.render(write_still=True)
        print("OK", n, flush=True)
