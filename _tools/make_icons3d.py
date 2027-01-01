"""PT노트용 3D 아이콘 시안 (Blender bpy, Cycles CPU)
python3 make_icons3d.py [아이콘이름 ...]  -> out/<이름>.png (투명 배경)
"""
import bpy, bmesh, math, sys, os
from mathutils import Vector

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
os.makedirs(OUT, exist_ok=True)
SIZE = 512
SAMPLES = 64


def hexc(h):
    h = h.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (f(r), f(g), f(b), 1)


def mat(name, color, rough=0.38, metal=0.0, coat=0.25):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = hexc(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.15
    return m


def finish(o, m, bevel=0.05, seg=5, subsurf=0):
    o.data.materials.append(m)
    for p in o.data.polygons:
        p.use_smooth = True
    if bevel:
        bv = o.modifiers.new("bv", "BEVEL")
        bv.width = bevel
        bv.segments = seg
        bv.limit_method = "ANGLE"
        bv.angle_limit = math.radians(40)
    if subsurf:
        s = o.modifiers.new("ss", "SUBSURF")
        s.levels = s.render_levels = subsurf
    else:
        w = o.modifiers.new("wn", "WEIGHTED_NORMAL")
        w.keep_sharp = True
    return o


def cyl(r, d, loc=(0, 0, 0), rot=(0, 0, 0), v=64):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=loc, rotation=rot, vertices=v)
    return bpy.context.object


def box(sx, sy, sz, loc=(0, 0, 0), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(scale=True)
    return o


def sphere(r, loc=(0, 0, 0), seg=64, rings=32):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=rings)
    return bpy.context.object


def torus(R, r, loc=(0, 0, 0), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot,
                                     major_segments=64, minor_segments=24)
    return bpy.context.object


def group(objs, rot=(0, 0, 0), loc=(0, 0, 0), scale=1.0):
    bpy.ops.object.empty_add()
    e = bpy.context.object
    for o in objs:
        o.parent = e
    e.rotation_euler = rot
    e.location = loc
    e.scale = (scale,) * 3
    return e


def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = SAMPLES
    sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.render.resolution_x = sc.render.resolution_y = SIZE
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (1, 1, 1, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.55
    sc.world = w
    cam = bpy.data.cameras.new("cam")
    cam.lens = 90
    co = bpy.data.objects.new("cam", cam)
    sc.collection.objects.link(co)
    co.location = (0, -7.2, 1.5)
    d = Vector((0, 0, 0)) - co.location
    co.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    sc.camera = co

    def light(loc, energy, size, color=(1, 1, 1)):
        l = bpy.data.lights.new("l", "AREA")
        l.energy = energy
        l.size = size
        l.color = color
        o = bpy.data.objects.new("l", l)
        sc.collection.objects.link(o)
        o.location = loc
        dd = Vector((0, 0, 0)) - Vector(loc)
        o.rotation_euler = dd.to_track_quat("-Z", "Y").to_euler()

    light((-3, -4, 5), 900, 5)            # 키
    light((4, -3, 1), 250, 4)             # 필
    light((2, 4, 3), 500, 3, (1, .9, .85))  # 림
    return sc


RED, RED_D = "#F0344A", "#C81E35"
DARK, STEEL = "#2A2D34", "#C9CED6"


def dumbbell():
    red, dark = mat("red", RED), mat("dark", DARK, 0.45)
    steel = mat("steel", STEEL, 0.25, 1.0, 0)
    ry = (0, math.pi / 2, 0)
    objs = [finish(cyl(0.13, 1.5, rot=ry), steel, 0.02)]
    for s in (-1, 1):
        objs.append(finish(cyl(0.62, 0.30, (s * 0.62, 0, 0), ry), red, 0.09, 6))
        objs.append(finish(cyl(0.46, 0.24, (s * 0.92, 0, 0), ry), dark, 0.08, 6))
        objs.append(finish(cyl(0.18, 0.10, (s * 1.08, 0, 0), ry), steel, 0.03))
    group(objs, rot=(math.radians(8), math.radians(-24), math.radians(32)), scale=0.92)


def kettlebell():
    dark, red = mat("dark", DARK, 0.42), mat("red", RED)
    body = sphere(0.78, (0, 0, -0.28))
    for v in body.data.vertices:                     # 바닥 평평하게
        if v.co.z < -0.6:
            v.co.z = -0.6 - (v.co.z + 0.6) * 0.15
    finish(body, dark, 0, subsurf=1)
    handle = finish(torus(0.40, 0.105, (0, 0, 0.52), (math.pi / 2, 0, 0)), dark, 0)
    handle.scale = (1.0, 1.0, 1.0)
    plate = finish(cyl(0.40, 0.12, (0, -0.72, -0.28), (math.pi / 2, 0, 0)), red, 0.05, 6)
    group([body, handle, plate], rot=(math.radians(-6), 0, math.radians(-22)), loc=(0, 0, -0.05), scale=0.95)


def star_obj(R, r, depth):
    me = bpy.data.meshes.new("star")
    bm = bmesh.new()
    vs = []
    for i in range(10):
        a = math.pi / 2 + i * math.pi / 5
        rr = R if i % 2 == 0 else r
        vs.append(bm.verts.new((rr * math.cos(a), 0, rr * math.sin(a))))
    bm.faces.new(vs)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new("star", me)
    bpy.context.scene.collection.objects.link(o)
    s = o.modifiers.new("so", "SOLIDIFY")
    s.thickness = depth
    s.offset = 0
    return o


def medal():
    gold = mat("gold", "#FFC53D", 0.28, 1.0, 0)
    gold2 = mat("gold2", "#FFAE1F", 0.35, 1.0, 0)
    red, red_d = mat("red", RED), mat("redd", RED_D)
    rx = (math.pi / 2, 0, 0)
    objs = [finish(cyl(0.66, 0.16, (0, 0, -0.42), rx), gold, 0.06, 6),
            finish(cyl(0.50, 0.06, (0, -0.09, -0.42), rx), gold2, 0.03)]
    st = star_obj(0.33, 0.15, 0.10)
    st.location = (0, -0.14, -0.42)
    objs.append(finish(st, gold, 0.02, 3))
    for s, m in ((-1, red), (1, red_d)):             # 리본
        objs.append(finish(box(0.34, 0.07, 0.95, (s * 0.24, 0.06 + (0.04 if s > 0 else 0), 0.50),
                               (0, math.radians(-s * 22), 0)), m, 0.025, 4))
    objs.append(finish(torus(0.13, 0.04, (0, 0, 0.22), (0, 0, 0)), gold, 0))
    group(objs, rot=(math.radians(-4), 0, math.radians(-20)), loc=(0, 0, -0.03))


def teardrop(r, height, bend, m, loc):
    o = sphere(r, seg=64, rings=48)
    for v in o.data.vertices:
        if v.co.z > 0:
            t = v.co.z / r
            k = max(0.0, 1 - t) ** 0.75
            v.co.x *= k
            v.co.y *= k
            v.co.z = t ** 0.85 * height
            v.co.x += bend * t * t
    o.location = loc
    return finish(o, m, 0, subsurf=1)


def flame():
    outer = mat("fo", "#FF4D2E", 0.35)
    mid = mat("fm", "#FF9A1F", 0.35)
    inner = mat("fi", "#FFD84D", 0.35)
    objs = [teardrop(0.62, 1.45, 0.20, outer, (0, 0, -0.62)),
            teardrop(0.44, 0.95, -0.12, mid, (0.02, -0.30, -0.72)),
            teardrop(0.25, 0.60, 0.05, inner, (0.02, -0.50, -0.80))]
    group(objs, rot=(0, 0, math.radians(-14)), loc=(0, 0, 0.02))


def apple():
    green = mat("green", "#34C77B", 0.3)
    brown = mat("brown", "#7A4B2A", 0.5)
    leaf = mat("leaf", "#1FA35F", 0.35)
    b = sphere(0.78, seg=64, rings=48)
    for v in b.data.vertices:
        r = math.hypot(v.co.x, v.co.y)
        if v.co.z > 0 and r < 0.45:                  # 위 꼭지 홈
            v.co.z -= (0.45 - r) ** 1.3 * 1.1
        if v.co.z < 0:                               # 아래로 갈수록 살짝 좁게
            v.co.x *= 1 + v.co.z * 0.07
            v.co.y *= 1 + v.co.z * 0.07
    b.location = (0, 0, -0.18)
    finish(b, green, 0, subsurf=1)
    stem = finish(cyl(0.045, 0.42, (0.03, 0, 0.62), (0, math.radians(10), 0), 24), brown, 0.015, 3)
    lf = sphere(0.26, seg=32, rings=16)
    lf.scale = (1.0, 0.22, 0.5)
    lf.location = (0.30, -0.02, 0.72)
    lf.rotation_euler = (0, math.radians(-28), 0)
    finish(lf, leaf, 0, subsurf=1)
    group([b, stem, lf], rot=(math.radians(-8), 0, math.radians(-16)))


def calendar():
    white = mat("white", "#E3E8EF", 0.4)
    red = mat("red", RED)
    steel = mat("steel", STEEL, 0.25, 1.0, 0)
    green = mat("ok", "#2FC56F", 0.3)
    objs = [finish(box(1.45, 0.26, 1.40, (0, 0, -0.08)), white, 0.14, 8),
            finish(box(1.47, 0.28, 0.40, (0, 0, 0.44)), red, 0.13, 8)]
    for s in (-1, 1):
        objs.append(finish(cyl(0.065, 0.34, (s * 0.38, -0.02, 0.66), (0, 0, 0), 32), steel, 0.03, 4))
    # 체크 표시
    objs.append(finish(box(0.16, 0.10, 0.42, (-0.26, -0.15, -0.38), (0, math.radians(-42), 0)), green, 0.045, 5))
    objs.append(finish(box(0.16, 0.10, 0.78, (0.10, -0.15, -0.22), (0, math.radians(38), 0)), green, 0.045, 5))
    group(objs, rot=(math.radians(-10), 0, math.radians(-22)), loc=(0, 0, -0.02), scale=1.02)


# ===== v2: 그라데이션 재질 · 복셀 리메시 합치기 · 애니메이션 =====
ANIM = None  # 애니메이션 위상(라디안). None이면 정지 그림


def grad_mat(name, c0, c1, rough=0.35, emis=0.0, coat=0.25):
    """아래(c0)→위(c1) 세로 그라데이션 재질"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = hexc(c0)
    ramp.color_ramp.elements[1].color = hexc(c1)
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.15
    if emis:
        nt.links.new(ramp.outputs["Color"], b.inputs["Emission Color"])
        b.inputs["Emission Strength"].default_value = emis
    return m


def merge(objs, m, voxel=0.03, smooth=14):
    """여러 덩어리를 하나로 녹여 붙이기 (복셀 리메시 + 스무스)"""
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.join()
    o = bpy.context.object
    r = o.modifiers.new("rm", "REMESH")
    r.mode = "VOXEL"
    r.voxel_size = voxel
    r.use_smooth_shade = True
    sm = o.modifiers.new("sm", "SMOOTH")
    sm.factor = 0.6
    sm.iterations = smooth
    o.data.materials.clear()
    o.data.materials.append(m)
    return o


def group(objs, rot=(0, 0, 0), loc=(0, 0, 0), scale=1.0):
    if ANIM is not None:
        rot = (rot[0], rot[1], rot[2] + math.radians(13) * math.sin(ANIM))
        loc = (loc[0], loc[1], loc[2] + 0.045 * math.sin(ANIM + 1.2))
    bpy.ops.object.empty_add()
    e = bpy.context.object
    for o in objs:
        o.parent = e
    e.rotation_euler = rot
    e.location = loc
    e.scale = (scale,) * 3
    return e


def drop(r, height, bend, loc, sway=0.0, taper=0.6, ys=0.55):
    """불꽃 한 갈래: 통통한 밑동 → 오목하게 가늘어지는 끝, S자로 휨"""
    f = 1 + 0.30 * math.sin(2 * ANIM) if ANIM is not None else 1
    g = 1 + 0.05 * math.sin(2 * ANIM + 1) if ANIM is not None else 1
    o = sphere(r, seg=64, rings=64)
    for v in o.data.vertices:
        if v.co.z > 0:
            t = min(v.co.z / r, 1.0)
            k = (1 - t) ** taper
            v.co.x *= k
            v.co.y *= k
            v.co.z = t * height * g
            v.co.x += bend * f * t ** 2.2 + sway * f * math.sin(math.pi * t)
    o.location = loc
    o.scale = (1, ys, 1)
    return o


def flame():
    outer = grad_mat("fo", "#FF7A12", "#EE1F2B", 0.32, emis=0.12)
    mid = grad_mat("fm", "#FFD83A", "#FF9414", 0.32, emis=0.30)
    core = grad_mat("fc", "#FFF1A0", "#FFD23A", 0.32, emis=0.35)
    body = merge([drop(0.66, 1.75, 0.34, (0.04, 0, -0.62), sway=-0.17),
                  drop(0.42, 0.95, -0.55, (-0.42, 0, -0.86), taper=0.45),
                  drop(0.34, 0.72, 0.45, (0.50, 0, -0.94), taper=0.45)], outer, voxel=0.02, smooth=6)
    inner = finish(drop(0.42, 0.80, 0.10, (0.03, -0.30, -0.82), sway=-0.05), mid, 0, subsurf=1)
    c = finish(drop(0.21, 0.42, 0.04, (0.03, -0.50, -0.96)), core, 0, subsurf=1)
    group([body, inner, c], rot=(0, 0, math.radians(-12)), loc=(0, 0, 0.06), scale=0.88)


def kettlebell():
    dark = grad_mat("dark", "#1F2227", "#3D424C", 0.42)
    red = mat("red", RED)
    b = sphere(0.78, (0, 0, -0.28))
    for v in b.data.vertices:
        if v.co.z < -0.6:
            v.co.z = -0.6 - (v.co.z + 0.6) * 0.15
    h = torus(0.40, 0.11, (0, 0, 0.50), (math.pi / 2, 0, 0))
    body = merge([b, h], dark, voxel=0.025, smooth=10)
    plate = finish(cyl(0.40, 0.12, (0, -0.72, -0.28), (math.pi / 2, 0, 0)), red, 0.05, 6)
    ring = finish(torus(0.40, 0.035, (0, -0.76, -0.28), (math.pi / 2, 0, 0)), mat("rd", RED_D), 0)
    group([body, plate, ring], rot=(math.radians(-6), 0, math.radians(-22)), loc=(0, 0, -0.05), scale=0.95)


def apple():
    green = grad_mat("green", "#1FB067", "#63E6A0", 0.28)
    brown = mat("brown", "#7A4B2A", 0.5)
    leaf = grad_mat("leaf", "#149A55", "#3FD488", 0.32)
    b = sphere(0.78, seg=64, rings=48)
    for v in b.data.vertices:
        r = math.hypot(v.co.x, v.co.y)
        if v.co.z > 0 and r < 0.45:
            v.co.z -= (0.45 - r) ** 1.3 * 1.1
        if v.co.z < 0:
            v.co.x *= 1 + v.co.z * 0.10
            v.co.y *= 1 + v.co.z * 0.10
            if r < 0.30:
                v.co.z += (0.30 - r) ** 1.3 * 0.7
    b.location = (0, 0, -0.18)
    finish(b, green, 0, subsurf=1)
    stem = finish(cyl(0.045, 0.42, (0.03, 0, 0.62), (0, math.radians(10), 0), 24), brown, 0.015, 3)
    lf = sphere(0.26, seg=32, rings=16)
    for v in lf.data.vertices:                      # 잎 끝 뾰족하게
        v.co.y *= 1 - 0.75 * abs(v.co.x / 0.26) ** 1.5
        v.co.z *= 1 - 0.75 * abs(v.co.x / 0.26) ** 1.5
    lf.scale = (1.15, 0.22, 0.55)
    lf.location = (0.32, -0.02, 0.74)
    lf.rotation_euler = (0, math.radians(-28), 0)
    finish(lf, leaf, 0, subsurf=1)
    group([b, stem, lf], rot=(math.radians(-8), 0, math.radians(-16)))


_medal0 = medal
def medal():
    _medal0()
    e = [o for o in bpy.data.objects if o.type == "EMPTY"][-1]
    white = mat("w", "#FFFFFF", 0.4)
    for s in (-1, 1):                                # 리본 흰 줄
        st = finish(box(0.09, 0.078, 0.95, (s * 0.24, 0.056 + (0.04 if s > 0 else 0), 0.50),
                        (0, math.radians(-s * 22), 0)), white, 0.02, 3)
        st.parent = e
    rim = finish(torus(0.60, 0.035, (0, -0.085, -0.42), (math.pi / 2, 0, 0)), mat("g3", "#FFD76A", 0.25, 1.0, 0), 0)
    rim.parent = e


# ===== v3 (2027-01-01): 기록·나 탭용 =====
def aim(d):
    return Vector(d).normalized().to_track_quat("Z", "Y").to_euler()


def chart():
    base = mat("base", "#DDE2EA", 0.4)
    cols = [mat("b1", "#AEB6C2", 0.35), grad_mat("b2", "#1F2227", "#454B56", 0.4), grad_mat("b3", "#D81E38", "#FF5468", 0.3)]
    objs = [finish(box(1.75, 0.62, 0.14, (0, 0, -0.78)), base, 0.06, 6)]
    for i, h in enumerate((0.55, 0.95, 1.42)):
        objs.append(finish(box(0.40, 0.40, h, (-0.54 + i * 0.54, 0, -0.71 + h / 2)), cols[i], 0.10, 8))
    group(objs, rot=(math.radians(-6), 0, math.radians(-26)), loc=(0, 0, 0.02), scale=0.98)


def scale():
    dark = grad_mat("dark", "#1F2227", "#3D424C", 0.42)
    top = mat("top", "#E3E8EF", 0.22, 0, 0.6)
    scr = mat("scr", "#15171B", 0.2)
    red = mat("red", RED)
    objs = [finish(box(1.62, 1.62, 0.22, (0, 0, 0)), dark, 0.16, 8),
            finish(box(1.40, 1.40, 0.08, (0, 0, 0.11)), top, 0.13, 8),
            finish(box(0.66, 0.30, 0.06, (0, 0.38, 0.16)), scr, 0.09, 6),
            finish(box(0.34, 0.07, 0.03, (-0.08, 0.38, 0.20)), red, 0.025, 4)]
    for sx in (-1, 1):                                # 발 자리
        objs.append(finish(box(0.30, 0.62, 0.03, (sx * 0.34, -0.26, 0.155)), mat("ft", "#C6CDD7", 0.3), 0.10, 6))
    group(objs, rot=(math.radians(58), 0, math.radians(-24)), loc=(0, 0, 0.0), scale=0.98)


def clipboard():
    board = grad_mat("bd", "#D81E38", "#FF5468", 0.35)
    paper = mat("pp", "#F4F6F9", 0.45, 0, 0.1)
    steel = mat("steel", STEEL, 0.25, 1.0, 0)
    line = mat("ln", "#B9C1CC", 0.4)
    dark = mat("dk", DARK, 0.4)
    objs = [finish(box(1.28, 0.14, 1.66, (0, 0, -0.04)), board, 0.10, 8),
            finish(box(1.06, 0.06, 1.36, (0, -0.08, -0.10)), paper, 0.05, 6),
            finish(box(0.56, 0.16, 0.22, (0, -0.10, 0.74)), steel, 0.06, 6),
            finish(cyl(0.11, 0.18, (0, -0.10, 0.86), (math.pi / 2, 0, 0), 32), steel, 0.03, 4)]
    for i, (w, m) in enumerate(((0.50, dark), (0.78, line), (0.78, line), (0.56, line))):
        objs.append(finish(box(w, 0.04, 0.10, (-0.39 + w / 2, -0.12, 0.30 - i * 0.26)), m, 0.04, 5))
    group(objs, rot=(math.radians(-8), 0, math.radians(-24)), loc=(0, 0, -0.02), scale=0.98)


def target():
    red, white = mat("red", RED), mat("wh", "#F4F6F9", 0.4)
    dark, steel = mat("dk", DARK, 0.4), mat("steel", STEEL, 0.25, 1.0, 0)
    rx = (math.pi / 2, 0, 0)
    objs = []
    for i, (r, m) in enumerate(((0.92, red), (0.68, white), (0.44, red), (0.19, white))):
        objs.append(finish(cyl(r, 0.16, (0, -0.07 * i, 0), rx, 72), m, 0.05, 6))
    d = Vector((0.55, -0.78, 0.42)).normalized()       # 꽂힌 화살
    tip = Vector((0, -0.22, 0))
    objs.append(finish(cyl(0.04, 1.0, tuple(tip + d * 0.5), tuple(aim(d)), 24), steel, 0.01, 2))
    objs.append(finish(sphere(0.09, tuple(tip + d * 1.0), 24, 12), dark, 0, subsurf=1))
    group(objs, rot=(math.radians(-4), 0, math.radians(-18)), loc=(-0.06, 0, -0.04), scale=0.92)


def arm():
    skin = grad_mat("arm", "#D81E38", "#FF5A6C", 0.34)
    band = mat("band", DARK, 0.45)
    parts = []
    def seg(a, b, r0, r1, n=7):
        a, b = Vector(a), Vector(b)
        for i in range(n):
            t = i / (n - 1)
            parts.append(sphere(r0 + (r1 - r0) * t, tuple(a.lerp(b, t)), 32, 16))
    seg((-0.80, 0, -0.56), (0.42, 0, -0.60), 0.31, 0.30)     # 위팔
    seg((0.42, 0, -0.60), (0.30, 0, 0.26), 0.29, 0.23)       # 아래팔
    bi = sphere(0.40, (-0.16, 0, -0.30), 32, 16); bi.scale = (1.3, 0.85, 0.9); parts.append(bi)     # 이두
    fist = sphere(0.31, (0.12, 0, 0.52), 32, 16); fist.scale = (1.3, 1.0, 1.0); parts.append(fist)
    body = merge(parts, skin, voxel=0.025, smooth=6)
    group([body], rot=(0, 0, math.radians(-16)), loc=(0.12, 0, 0.03), scale=1.0)


def musclemap():
    """근육 지도: 카드 위 사람 픽토그램 + 빨간 자극 부위"""
    card = mat("card", "#E8ECF1", 0.4)
    edge = grad_mat("edge", "#1F2227", "#3D424C", 0.42)
    body = mat("body", "#7F8A9A", 0.45, 0, 0)
    red = grad_mat("hot", "#D81E38", "#FF5468", 0.3)
    rx = (math.pi / 2, 0, 0)
    y = -0.10
    objs = [finish(box(1.30, 0.16, 1.66, (0, 0.03, 0)), edge, 0.12, 8),
            finish(box(1.16, 0.10, 1.52, (0, -0.04, 0)), card, 0.10, 8),
            finish(cyl(0.155, 0.07, (0, y, 0.53), rx, 48), body, 0.03, 4),
            finish(box(0.46, 0.07, 0.52, (0, y, 0.10)), body, 0.09, 6)]
    for sx in (-1, 1):
        objs.append(finish(box(0.13, 0.07, 0.50, (sx * 0.355, y, 0.12), (0, math.radians(sx * 10), 0)), body, 0.06, 6))
        objs.append(finish(box(0.20, 0.07, 0.58, (sx * 0.125, y, -0.46)), body, 0.08, 6))
        objs.append(finish(box(0.20, 0.06, 0.17, (sx * 0.115, y - 0.035, 0.235)), red, 0.06, 6))       # 가슴
        objs.append(finish(box(0.16, 0.06, 0.26, (sx * 0.125, y - 0.035, -0.34)), red, 0.06, 6))       # 허벅지
    group(objs, rot=(math.radians(-8), 0, math.radians(-22)), loc=(0, 0, -0.02), scale=0.98)


def pumping():
    """펌핑이 3D 시안: 덤벨 몸통 + 악마 뿔 빨간 얼굴"""
    face = grad_mat("face", "#D81424", "#FF3B45", 0.32)
    dark = grad_mat("dark", "#17181C", "#34373F", 0.42)
    steel = mat("steel", STEEL, 0.25, 1.0, 0)
    horn = grad_mat("horn", "#B00F1E", "#7A0A15", 0.3)
    black = mat("bk", "#15161A", 0.25)
    white = mat("wh", "#FFFFFF", 0.3)
    cheek = mat("ck", "#FF8A8F", 0.5, 0, 0)
    ry = (0, math.pi / 2, 0)
    R = 0.62
    objs = [finish(sphere(R, (0, 0, 0)), face, 0, subsurf=1), finish(cyl(0.10, 2.3, rot=ry), steel, 0.02)]
    for s in (-1, 1):
        objs.append(finish(cyl(0.54, 0.24, (s * 0.80, 0, 0), ry), dark, 0.08, 6))
        objs.append(finish(cyl(0.40, 0.20, (s * 1.02, 0, 0), ry), dark, 0.07, 6))
        h = drop(0.15, 0.42, s * 0.16, (s * 0.30, 0, 0.50), ys=1.0)         # 뿔
        h.rotation_euler = (0, math.radians(s * 22), 0)
        objs.append(finish(h, horn, 0, subsurf=1))
        def on(x, z, lift=0.0):
            return (x, -math.sqrt(max(0.0, R * R - x * x - z * z)) - lift, z)
        e = sphere(0.085, on(s * 0.21, 0.10, -0.03), 24, 16); e.scale = (1, 0.6, 1.45)
        objs.append(finish(e, black, 0, subsurf=1))
        g = sphere(0.028, on(s * 0.21 + 0.03, 0.16, 0.025), 12, 8)
        objs.append(finish(g, white, 0))
        c = sphere(0.09, on(s * 0.36, -0.10, -0.05), 24, 12); c.scale = (1.2, 0.5, 0.8)
        objs.append(finish(c, cheek, 0, subsurf=1))
    mouth = []
    for i in range(25):                                   # 웃는 입
        a = math.radians(205 + i * 130 / 24)
        x, z = 0.20 * math.cos(a), -0.02 + 0.20 * math.sin(a)
        mouth.append(sphere(0.03, (x, -math.sqrt(R * R - x * x - z * z) - 0.004, z), 12, 8))
    objs.append(merge(mouth, black, voxel=0.008, smooth=3))
    tail = []
    for i in range(22):                                   # 꼬리
        t = i / 21
        a = math.radians(-80 + 150 * t)
        tail.append(sphere(0.05 - 0.012 * t, (0.30 + 0.52 * t + 0.10 * math.sin(a), 0.15, -0.58 - 0.16 * math.sin(math.pi * t) + 0.30 * t * t), 12, 8))
    tl = merge(tail, black, voxel=0.015, smooth=4)
    objs.append(tl)
    tip = drop(0.09, 0.20, 0, (0.93, 0.15, -0.30), ys=0.6); tip.rotation_euler = (0, math.radians(35), 0)
    objs.append(finish(tip, black, 0, subsurf=1))
    group(objs, rot=(math.radians(-4), 0, math.radians(-14)), loc=(0, 0, 0.02), scale=0.78)


ICONS = {"dumbbell": dumbbell, "kettlebell": kettlebell, "medal": medal,
         "flame": flame, "apple": apple, "calendar": calendar,
         "chart": chart, "scale": scale, "clipboard": clipboard, "target": target, "arm": arm, "musclemap": musclemap, "pumping": pumping}

if __name__ == "__main__":
    names = [a for a in sys.argv[1:] if a in ICONS] or list(ICONS)
    anim = "anim" in sys.argv
    if anim:
        SIZE, SAMPLES, N = 256, 32, 24
        os.makedirs(os.path.join(OUT, "anim"), exist_ok=True)
    for n in names:
        for f in (range(N) if anim else [None]):
            ANIM = None if f is None else 2 * math.pi * f / N
            sc = setup()
            ICONS[n]()
            sc.render.filepath = os.path.join(OUT, n + ".png") if f is None else os.path.join(OUT, "anim", f"{n}_{f:02d}.png")
            bpy.ops.render.render(write_still=True)
        print("OK", n, flush=True)
