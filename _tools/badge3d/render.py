import bpy,json,math,sys,os
from svgelements import SVG,Path,Shape
import io
S=json.load(open('/home/claude/w/spec.json'));GLB=os.environ.get('GLB');OUT='/home/claude/w/glb0/' if GLB else '/home/claude/w/bg/';os.makedirs(OUT,exist_ok=True)
ids=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1]!='all' else list(S);PX=int(sys.argv[2]) if len(sys.argv)>2 else 360;SP=int(sys.argv[3]) if len(sys.argv)>3 else 40
E={ # 유약: 가운데 밝은 색, 가장자리 어두운 색, 금속
'R':('#FF3B46','#8E0713','gold'),'O':('#FA6E14','#8A2A03','gold'),'Y':('#FFFAEC','#CDA768','gold'),'G':('#1FC07A','#04583A','silver'),'T':('#18C2BC','#045C66','silver'),'B':('#2F86FF','#0A2F96','silver'),
'I':('#6D63FF','#22148A','silver'),'P':('#A04BFF','#471092','gold'),'K':('#FF4F98','#9A0F54','gold'),'N':('#2F49B8','#0A1238','gold'),'S':('#FF7A4A','#B3265C','gold'),'D':('#34343E','#0A0A0E','gold'),
'SPG':('#2A44B0','#080F33','gold'),'SPR':('#E0163A','#4E0212','gold'),'SPD':('#2B2B3A','#050509','plat'),'SP':('#2A2A33','#060608','gold')}
MET={'gold':((1.0,.70,.27),.17),'silver':((.86,.89,.95),.16),'plat':((.72,.90,1.0),.12),'ink':((.035,.030,.045),.16)}
def lin(h):
    r=[int(h[i:i+2],16)/255 for i in(1,3,5)];return tuple((c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4) for c in r)+(1,)
def outline(sh,r,n=120 if GLB else 240):
    P=[]
    def poly(k,rot,rr,r2=None):
        m=k*2 if r2 else k
        v=[(( r2 if r2 and i%2 else rr)*math.cos(math.radians(rot+i*360/m)),(r2 if r2 and i%2 else rr)*math.sin(math.radians(rot+i*360/m))) for i in range(m)]
        return rnd(v,.16 if not r2 else .10)
    def rnd(v,q):
        o=[];m=len(v)
        for i in range(m):
            a,b,c=v[i-1],v[i],v[(i+1)%m];la=math.dist(a,b);lc=math.dist(b,c);d=min(q*r*1.6,la*.45,lc*.45)
            p=(b[0]+(a[0]-b[0])*d/la,b[1]+(a[1]-b[1])*d/la);s=(b[0]+(c[0]-b[0])*d/lc,b[1]+(c[1]-b[1])*d/lc)
            for t in range(7 if GLB else 13):
                t/=(6 if GLB else 12);o.append(((1-t)**2*p[0]+2*t*(1-t)*b[0]+t*t*s[0],(1-t)**2*p[1]+2*t*(1-t)*b[1]+t*t*s[1]))
        return o
    if sh=='hex':return poly(6,90,r*1.04)
    if sh=='oct':return poly(8,22.5,r*1.03)
    if sh=='pent':return [(x,y-.05*r) for x,y in poly(5,90,r*1.1)]
    if sh=='diamond':return poly(4,90,r*1.16)
    if sh=='star':return poly(8,90,r*1.10,r*.90)
    if sh=='scallop':return [((r*(1+.05*math.cos(12*a)))*math.cos(a),(r*(1+.05*math.cos(12*a)))*math.sin(a)) for a in[i*2*math.pi/n for i in range(n)]]
    if sh=='shield':
        R=[(0,1.04),(.92,.78),(.92,-.06)];
        def bz(a,b,c,d):return[tuple((1-t)**3*a[k]+3*t*(1-t)**2*b[k]+3*t*t*(1-t)*c[k]+t**3*d[k] for k in(0,1)) for t in[i/24 for i in range(1,24)]]
        right=[(.0,1.04),(.16,.985),(.5,.88),(.80,.80),(.89,.76),(.92,.68)]+bz((.92,-.06),(.92,-.6),(.45,-.88),(.03,-1.07))
        left=[(-x,y) for x,y in right[::-1] if x>0]
        return [(x*r,y*r) for x,y in (right+[(0,-1.08)]+left)][::-1]
    return[(r*math.cos(i*2*math.pi/n),r*math.sin(i*2*math.pi/n)) for i in range(n)]
def curve(loops,ex,bv,z,mat,res=5,fill=True,name='c'):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='2D' if fill else '3D';c.fill_mode='BOTH' if fill else 'FULL'
    c.extrude=ex;c.bevel_depth=bv;c.bevel_resolution=2 if GLB else res
    for L,cy in loops:
        s=c.splines.new('POLY');s.points.add(len(L)-1);s.use_cyclic_u=cy
        for i,(x,y) in enumerate(L):s.points[i].co=(x,y,0,1)
    o=bpy.data.objects.new(name,c);o.location.z=z;o.data.materials.append(mat);bpy.context.collection.objects.link(o);o.parent=ROOT;return o
def metal(kind,rough=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];c,r=MET[kind]
    b.inputs['Base Color'].default_value=c+(1,);b.inputs['Metallic'].default_value=1;b.inputs['Roughness'].default_value=r+rough;return m
def enamel(c1,c2,pat,seed):
    m=bpy.data.materials.new('enamel');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    tc=n.new('ShaderNodeTexCoord');sx=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Object'],sx.inputs[0])
    def M(op,*a):
        q=n.new('ShaderNodeMath');q.operation=op
        for i,v in enumerate(a):
            if hasattr(v,'links'):l.new(v,q.inputs[i])
            else:q.inputs[i].default_value=v
        return q.outputs[0]
    X,Y=sx.outputs[0],sx.outputs[1];Rr=M('SQRT',M('ADD',M('MULTIPLY',X,X),M('MULTIPLY',Y,Y)));A=M('ARCTAN2',Y,X)
    rp=n.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].color=lin(c1);rp.color_ramp.elements[1].color=lin(c2);rp.color_ramp.elements[0].position=.12;rp.color_ramp.elements[1].position=.88;l.new(Rr,rp.inputs[0]);l.new(rp.outputs[0],b.inputs['Base Color'])
    if pat==0:h=M('SINE',M('MULTIPLY',A,48))
    elif pat==1:h=M('SINE',M('MULTIPLY',Rr,95))
    elif pat==2:h=M('SINE',M('ADD',M('MULTIPLY',A,36),M('MULTIPLY',Rr,16)))
    elif pat==3:h=M('MULTIPLY',M('SINE',M('ADD',M('MULTIPLY',A,24),M('MULTIPLY',Rr,18))),M('SINE',M('SUBTRACT',M('MULTIPLY',A,24),M('MULTIPLY',Rr,18))))
    elif pat==4:h=M('MULTIPLY',M('SINE',M('MULTIPLY',M('ADD',X,Y),42)),M('SINE',M('MULTIPLY',M('SUBTRACT',X,Y),42)))
    else:h=M('SINE',M('ADD',M('MULTIPLY',Rr,70),M('MULTIPLY',M('SINE',M('MULTIPLY',A,12)),2.4)))
    bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.55;bp.inputs['Distance'].default_value=.02;l.new(h,bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
    b.inputs['Metallic'].default_value=.72;b.inputs['Roughness'].default_value=.30;b.inputs['Coat Weight'].default_value=1;b.inputs['Coat Roughness'].default_value=.03;return m
def icon(svg):
    out=[]
    d=SVG.parse(io.StringIO('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">'+svg+'</svg>'))
    for e in d.elements():
        if not isinstance(e,Shape):continue
        for sp in Path(e).as_subpaths():
            p=Path(sp);
            L=p.length(error=1e-3)
            if L<.01:continue
            n=max(2,int(L/(.42 if GLB else .22)));pts=[p.point(i/n) for i in range(n+1)];q=[(t.x-12,12-t.y) for t in pts];cy=math.dist(q[0],q[-1])<.05
            if cy:q=q[:-1]
            # 모서리 보존: 원래 꼭짓점 추가 안 해도 0.22 간격이면 충분
            out.append((q,cy))
    return out
def area(L,cy):return cy and abs(sum(L[i-1][0]*L[i][1]-L[i][0]*L[i-1][1] for i in range(len(L)))/2)
def light(loc,size,sy,e,col=(1,1,1)):
    d=bpy.data.lights.new('l','AREA');d.shape='RECTANGLE';d.size=size;d.size_y=sy;d.energy=e;d.color=col
    o=bpy.data.objects.new('l',d);o.location=loc;from mathutils import Vector
    o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o)
FONT=None
for idx,k in enumerate(ids):
    s=S[k];bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
    ROOT=bpy.data.objects.new('root',None);sc.collection.objects.link(ROOT)
    c1,c2,mk=E[s['pal']];R=.80 if s.get('sp') else .93;mt=metal(mk);mi=metal(mk,.06);mrim=mi;mt.name='rim';mi.name='icon';sh=s['sh'];pat=sum(map(ord,k))%6
    o=outline(sh,R);q=outline(sh,R*.875)
    curve([(o,True)],.07,.045,0,mt)
    curve([(o,True),(q,True)],.055,.03,.12,mt)              # 테두리
    curve([(q,True)],.0,.012,.125,enamel(c1,c2,pat,idx))     # 유약
    if s['lv']>=3 or s.get('sp'):curve([(outline(sh,R*.815),True)],0,.011,.145,mi,fill=False)
    if s['lv']>=2 and sh in('circle','hex','oct','scallop','shield','star','pent','diamond'):   # 테두리 구슬
        import mathutils
        ring=outline(sh,R*.94);per=[0]
        for i in range(len(ring)):per.append(per[-1]+math.dist(ring[i],ring[(i+1)%len(ring)]))
        N={2:0,3:36,4:48}[s['lv']];me=None
        for j in range(N):
            t=per[-1]*j/N;i=max(0,next(a for a in range(len(per)) if per[a]>=t)-1) if t>0 else 0
            f=(t-per[i])/max(1e-6,per[i+1]-per[i]);a,b=ring[i],ring[(i+1)%len(ring)];x,y=a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f
            if me is None:
                bpy.ops.mesh.primitive_uv_sphere_add(segments=8 if GLB else 14,ring_count=5 if GLB else 8,radius=.030 if N>45 else .034);me=bpy.context.object.data;[setattr(p,'use_smooth',True) for p in me.polygons];me.materials.append(mi);bpy.data.objects.remove(bpy.context.object)
            ob=bpy.data.objects.new('b',me);ob.location=(x,y,.203);sc.collection.objects.link(ob);ob.parent=ROOT
    # 그림 + 숫자 (크림색 바탕은 금색이 안 보여서 검은 크롬으로)
    dk=s['pal']=='Y'
    if dk:mi.name='rim2';mi=metal('ink');mi.name='ink'
    num=s['num'];loops=icon(s['ic']);xs=[p[0] for L,_ in loops for p in L];ys=[p[1] for L,_ in loops for p in L];w=max(max(xs)-min(xs),max(ys)-min(ys));cx=(max(xs)+min(xs))/2;cyy=(max(ys)+min(ys))/2
    size=(R*.66 if num else R*(.88 if k=='att1' else 1.02))*(.80 if sh=='diamond' else 1);f=size/w*(1.2 if (max(ys)-min(ys))<.72*(max(xs)-min(xs)) else 1);dy=(R*(.31 if sh=='diamond' else .34) if num else 0)+(R*.01 if sh=='shield' else -R*.05 if sh=='pent' else 0)
    T=[([((x-cx)*f,(y-cyy)*f+dy) for x,y in L],c) for L,c in loops]
    fl=[(L,c) for L,c in T if area(L,c)>.004]
    big=sorted(fl,key=lambda t:-area(*t))[:1]
    if fl:
        ml=metal(mk,.05 if dk else .22);ml.name='fill';curve(fl,.018,.006,.165,ml)
    curve(T,0,.043 if num else .056,.20,mi,fill=False)
    for L,c in T:
        if c:continue
        for x,y in(L[0],L[-1]):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=8 if GLB else 16,ring_count=6 if GLB else 10,radius=.043 if num else .056,location=(x,y,.20));ob=bpy.context.object;ob.data.materials.append(mi);ob.parent=ROOT;[setattr(p,'use_smooth',True) for p in ob.data.polygons]
    if num:
        t=bpy.data.curves.new('t','FONT');t.body=num;t.font=bpy.data.fonts.load('/home/claude/w/num.ttf');t.align_x='CENTER';t.align_y='CENTER';t.extrude=.035;t.bevel_depth=.014;t.bevel_resolution=1 if GLB else 4;t.resolution_u=5 if GLB else 12
        t.size={1:1.02,2:.98,3:.80,4:.62}[len(num)]*R*(.74 if '%' in num and sh=='diamond' else .86 if '%' in num else .86 if sh=='diamond' else 1);t.space_character=.96;t.materials.append(mi);ob=bpy.data.objects.new('t',t);ob.location=(0,-R*(.24 if sh=='diamond' else .36)+(R*.07 if sh=='shield' else 0)-(0.0 if sh!='pent' else .02),.175);sc.collection.objects.link(ob);ob.parent=ROOT
    if s.get('sp'):   # 월계수
        ml=metal(mk,.08);ml.name='leaf'
        for sd in(-1,1):curve([([(sd*.915*math.cos(math.radians(d)),.915*math.sin(math.radians(d))) for d in range(-84,66,3)],False)],0,.014,.02,ml,fill=False)
        for sd in(-1,1):
            for i in range(12):
                a=math.radians(-74+i*12.2);
                for od in(-1,1):
                    rr=.915+od*.052;bpy.ops.mesh.primitive_uv_sphere_add(segments=8 if GLB else 18,ring_count=6 if GLB else 10,radius=1);ob=bpy.context.object;z=1-i*.035;ob.scale=(.118*z,.044*z,.024);ob.location=(sd*rr*math.cos(a),rr*math.sin(a)*1.0,.02+od*.015)
                    tan=a+math.pi/2+(-od)*.42;ob.rotation_euler=(0,0,tan if sd>0 else math.pi-tan);ob.data.materials.append(ml);ob.parent=ROOT;[setattr(p,'use_smooth',True) for p in ob.data.polygons]
    if GLB:
        dg=bpy.context.evaluated_depsgraph_get();grp={}
        for ob in list(sc.collection.all_objects):
            if ob.type in('CURVE','FONT','MESH'):
                me=bpy.data.meshes.new_from_object(ob.evaluated_get(dg));me.transform(ob.matrix_world);nm=(ob.data.materials[0].name if ob.data.materials else 'icon').split('.')[0];grp.setdefault({'rim2':'rim','leaf':'rim'}.get(nm,nm),[]).append(me)
        for ob in list(bpy.data.objects):bpy.data.objects.remove(ob)
        import bmesh
        for nm,L in grp.items():
            bm=bmesh.new();[bm.from_mesh(m) for m in L];bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0006);me=bpy.data.meshes.new(nm);bm.to_mesh(me);bm.free()
            [me.materials.clear()];o3=bpy.data.objects.new(nm,me);sc.collection.objects.link(o3);bpy.context.view_layer.objects.active=o3;bpy.ops.object.select_all(action='DESELECT');o3.select_set(True);bpy.ops.object.shade_smooth_by_angle(angle=math.radians(38))
        sc['c1']=c1;sc['c2']=c2;sc['mk']=mk;sc['pat']=pat
        bpy.ops.export_scene.gltf(filepath=OUT+k+'.glb',export_format='GLB',export_yup=False,export_extras=True,export_texcoords=False,export_materials='NONE',export_animations=False,use_selection=False)
        json.dump(dict(c1=c1,c2=c2,mk=mk,pat=pat,sh=sh,r=R),open(OUT+k+'.json','w'));print('DONE',k,flush=True);continue
    ROOT.rotation_euler=(math.radians(-15),math.radians(11),0)
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');cr=nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'],sp.inputs[0]);mm=nt.nodes.new('ShaderNodeMapRange');mm.inputs[1].default_value=-1;nt.links.new(sp.outputs[1],mm.inputs[0]);nt.links.new(mm.outputs[0],cr.inputs[0]);el=cr.color_ramp.elements;el[0].color=(.05,.05,.07,1);el[1].color=(.95,.97,1,1);e=el.new(.45);e.color=(.16,.16,.2,1);e=el.new(.62);e.color=(.62,.64,.7,1);nt.links.new(cr.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.75
    light((-2.6,3.2,4.2),2.4,1.2,230);light((3.6,.6,3.2),.6,3.4,95,(1,.95,.88));light((-.6,-3.4,3),3,.7,48,(.85,.9,1));light((0,0,6),1.2,1.2,40)
    cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);cam.location=(0,0,8);cd.type='PERSP';cd.lens=132;sc.collection.objects.link(cam);sc.camera=cam
    sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=SP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=PX;sc.view_settings.view_transform='AgX' if 0 else 'Standard'
    sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.filepath=OUT+k+'.png';sc.render.threads_mode='AUTO'
    bpy.ops.render.render(write_still=True);print('DONE',k,flush=True)
