"""Forge deck • run with blender -b -t 2 -P models/deck.py"""
import bpy
from math import pi,sin,cos,atan2
from mathutils import Vector
from pathlib import Path
from collections import defaultdict
import random
out=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(37)
Z=Vector((0,0,1)); X=Vector((1,0,0)); Y=Vector((0,1,0))
def metal(name,rgb,m=.72,r=.38,e=None):
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(*rgb,1)
    mat.use_nodes=True
    node=mat.node_tree.nodes.get('Principled BSDF')
    for k,v in [('Base Color',(*rgb,1)),('Metallic',m),('Roughness',r)]:
        node.inputs[k].default_value=v
    if e:
        node.inputs['Emission Color'].default_value=(*e,1)
        node.inputs['Emission Strength'].default_value=3
    return mat
void=metal('Coal black',(.015,.019,.024),.55,.53)
iron=metal('Gunmetal',(.067,.081,.088))
plate=metal('Mill scale',(.13,.152,.163),.65,.47)
plate2=metal('Hot rolled',(.109,.123,.128),.64,.49)
steel=metal('Machined steel',(.28,.33,.343),.78,.3)
brass=metal('Bronze',(.57,.292,.078),.83,.32)
edge=metal('Brass',(.85,.544,.183),.8,.29)
tube=metal('Copper',(.53,.159,.057),.78,.31)
patina=metal('Verdigris',(.082,.198,.176),.53,.48)
red=metal('Oxblood enamel',(.43,.033,.01),.39,.25)
glass=metal('Incandescent',(1,.68,.21),.04,.24,(1,.44,.085))
dial=metal('Porcelain',(.89,.81,.6),.1,.43)
# Groups combine all similar bevel treatments, then join into a single glTF mesh.
groups=defaultdict(lambda:[[],[],[],[]])
def solid(verts,faces,mat,b=0,smooth=0):
    vs,fs,ms,ss=groups[b]
    n=len(vs)
    vs.extend(verts)
    fs.extend([tuple(n+i for i in f) for f in faces])
    ms.extend([mat]*len(faces))
    ss.extend([i<smooth for i in range(len(faces))])
def between(n):
    return [(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
def extrude(lo,hi,m,b=0,smooth=False):
    n=len(lo)
    solid(lo+hi,between(n)+[tuple(reversed(range(n))),tuple(range(n,2*n))],m,b,n if smooth else 0)
def box(p,d,m,b=0,a=0):
    x,y,z=p; w,h,t=d
    def ring(k):
        return [(x+i*w*cos(a)-j*h*sin(a),y+i*w*sin(a)+j*h*cos(a),z+k*t) for i,j in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]]
    extrude(ring(-.5),ring(.5),m,b)
def cyl(p,r,h,m,axis=Z,n=12,b=0):
    a=axis.normalized()
    u=X if abs(a.x)<.8 else Y
    v=a.cross(u).normalized()
    u=v.cross(a)
    ring=[Vector(p)+r*(u*cos(i*pi*2/n)+v*sin(i*pi*2/n)) for i in range(n)]
    extrude([q-a*h*.5 for q in ring],[q+a*h*.5 for q in ring],m,b,n>=10)
def pipe(coords,r,m,n=10):
    # Round elbow sweeps computed on the bisector of successive tangents.
    pts=list(map(Vector,coords));vs=[];fs=[]
    for i,p in enumerate(pts):
        a=((p-pts[max(i-1,0)]).normalized()+(pts[min(i+1,len(pts)-1)]-p).normalized()).normalized()
        if not i:u=a.orthogonal()
        v=a.cross(u).normalized()
        u=v.cross(a)
        vs.extend([p+r*(u*cos(j*pi*2/n)+v*sin(j*pi*2/n)) for j in range(n)])
        if i:fs.extend([tuple(j+(i-1)*n for j in f) for f in between(n)])
    solid(vs,fs,m,0,len(fs))
def bolt(p,axis=Z,s=1):
    cyl(p,s,.92*s,steel,axis,6)
def slab(z,h,w,d,m,b):
    k=27
    def ring(z):
        return [(x,y,z) for x,y in [(w,-d+k),(w,d-k),(w-k,d),(-w+k,d),(-w,d-k),(-w,-d+k),(-w+k,-d),(w-k,-d)]]
    extrude(ring(z-h),ring(z),m,b)
slab(-3,58,230,205,void,1)
slab(-57,8,237,212,iron,1)
slab(-56,2,238,213,brass,.5)
slab(-1.8,8,240,215,iron,1)
slab(-8,3,239,214,brass,.5)
# Plate array and fasteners. Gratings take the place of four pairs of panels.
for i in range(8):
    for j in range(8):
        x=(i-3.5)*55;y=(j-3.5)*49
        if i in [0,7] and j in [1,2,5,6]:
            box((x,y,-1.6),(53,47,1),void)
            for k in [-24,24]:box((x+k,y,-.6),(4,48,1.2),brass)
            for k in [-21,21]:box((x,y+k,-.6),(44,4,1.2),iron)
            for k in range(-4,5):box((x,y+k*4.5,-.8),(44,2,1.3),steel)
            box((x,y,-.7),(3,42,1.4),iron)
        elif i in [0,7] and j in [0,7]:
            box((x,y,-1),(51,44,2),iron,.65)
        else:
            box((x,y,-1),(54.35,48.35,2),random.choice([plate,plate2]),.55)
            for u in (-1,1):
                for v in (-1,1):bolt((x+u*23,y+v*20,.02),s=.9)
for s in [-1,1]:
    box((s*226,0,-.8),(10,376,3),iron,.8)
    box((s*232,0,-1),(2,368,2.7),edge,.35)
    box((0,s*202,-.8),(418,10,3),iron,.8)
    box((0,s*209,-1),(416,2.5,3),edge,.35)
    for i in range(-6,7):
        bolt((i*32,s*202,.95),s=1.55)
        bolt((s*226,i*30,.95),s=1.55)
    for v in [-1,1]:
        box((s*224,v*199,-1),(33,8,3),brass,.6,-s*v*pi/4)
    # Main riveted trusses
    for i in range(-3,4):
        x=i*64
        box((x,s*207,-33),(58,5,40),plate2,1)
        box((x,s*211,-33),(46,4,29),void,1)
        for z in [-15,-52]:
            box((x,s*212,z),(63,5,4),steel,.65)
        for k in [-16,-8,0,8,16]:
            box((x+k,s*213,-33),(3,3,26),iron,.4)
    for i in range(-3,5):
        x=i*64-32
        if abs(x)>210:continue
        box((x,s*212,-33),(12,9,46),iron,1)
        for z in [-15,-50]:bolt((x,s*216.5,z),Y,2.4)
    for i in range(-3,4):
        box((s*232,i*52,-33),(10,12,46),iron,.8)
        for z in [-17,-49]:bolt((s*237,i*52,z),X,2.4)
        for z in [-28,-41]:cyl((s*234,i*52,z),5.3,8,brass,Y)
    for z in [-28,-41]:cyl((s*234,0,z),4.3,360,tube,Y,16)
# Copper bundles hug the front lip. At either end they descend into the machinery below.
for k in (0,1):
    z=-25-k*14;l=193-k*17
    pts=[(-l,-217,-64),(-l,-217,z-10)]
    pts += [(-l+10-10*cos(i*pi/10),-217,z-10+10*sin(i*pi/10)) for i in range(1,6)]
    pts += [(-x,y,z) for x,y,z in reversed(pts)]
    pipe(pts,4.7-k,tube,12)
    for x in range(-160,161,64):
        cyl((x,-217,z),6.5-k,9,brass,X,12,.55)
        cyl((x,-217,z),6.9-k,4,iron,X)
    for s in (-1,1):cyl((s*l,-217,-59),7-k,8,brass,Z,12,.65)
def valve(x,y,z,r):
    cyl((x,y,z-6),2,12,steel)
    cyl((x,y,z),r*.24,4,brass)
    pipe([(x+cos(i*pi/12)*r,y+sin(i*pi/12)*r,z) for i in range(25)],1.6,red,6)
    for i in range(3):
        a=i*pi/3
        cyl((x,y,z),1.1,r*2,red,Vector((cos(a),sin(a),0)),6)
    bolt((x,y,z+2),s=1.7)
def lamp(x,y,h):
    cyl((x,y,4),8,8,iron,Z,10,.6)
    cyl((x,y,h*.5),3.5,h,brass)
    for z in [7,h-3,h+17]:cyl((x,y,z),5,3,edge)
    cyl((x,y,h+7),5.6,14,glass)
    for z in [h,h+14]:cyl((x,y,z),8,3,iron,Z,12,.6)
    for i in range(6):
        a=i*pi/3
        cyl((x+6*cos(a),y+6*sin(a),h+7),.62,14,brass,Z,5)
    cyl((x,y,h+7),6.5,1,brass)
def meter(x,y,z):
    cyl((x,y,z),11,7,iron,Y,18,.7)
    cyl((x,y-4,z),10.7,2,brass,Y,18)
    cyl((x,y-5,z),9,1,dial,Y,18)
    for i in range(-4,5):
        a=i*pi/6
        cyl((x+7*sin(a),y-5.55,z+7*cos(a)),.44,2,void if i<3 else red,Vector((sin(a),0,cos(a))),5)
    cyl((x,y-6,z),1.3,1,void,Y,8)
    cyl((x+1.6,y-6,z+2),.52,8,red,Vector((.68,0,1)),5)
for s in [-1,1]:
    lamp(209*s,165,50)
    lamp(206*s,-174,13)
    for x in (76,134,186):
        cyl((x*s,189,16),2.8,32,iron)
        for z in (3,30):cyl((x*s,189,z),4.7,5,brass)
    for z in [14,30]:cyl((s*131,189,z),1.85,110,brass,X)
    # Pressure reservoirs with double seams, flanges and inspection dials
    for i in range(2):
        x=s*(141+i*36);y=145-i*7;h=55+i*16
        cyl((x,y,h*.5),15,h,tube if i else patina,Z,20,1.7)
        for z,rad,t,m in [(4,18,8,iron),(10,16,2,edge),(17,16.5,5,brass),(h-10,16.5,5,brass),(h,16,5,iron),(h+4,12,4,brass),(h+7,7,3,steel)]:
            cyl((x,y,z),rad,t,m,Z,16,.55)
        for z in [17,h-10]:
            for j in range(-2,3):
                a=j*pi/6
                bolt((x+16.5*sin(a),y-16.5*cos(a),z),Vector((sin(a),-cos(a),0)),1.2)
        if i:meter(x,y-16,h-27)
        else:valve(x,y,h+14,10)
    for j in range(3 if s>0 else 0):
        x=s*(133+16*j)
        pipe([(x,-162,-2),(x,-162,5),(x,-160,10),(x,-156,13),(x,-151,14),(x,-95,14),(x,-90,13),(x,-85,10),(x,-83,5),(x,-83,-2)],5.4,tube if j!=1 else steel,12)
        for y in [-145,-96]:cyl((x,y,14),7,6,brass,Y)
        for y in [-162,-83]:cyl((x,y,2),7.8,4,iron)
    if s>0:valve(s*149,-122,26,12)
    for j in range(2):
        x=s*(145+j*30)
        pipe([(x,78,-2),(x,78,16),(x,80,21),(x,85,24),(x,90,25),(x,140,25)],6,tube,12)
        for y in (96,109):cyl((x,y,25),8,5,brass,Y)
        cyl((x,78,3),9,6,iron)
# Rear header
for z in [12,25]:
    cyl((0,202,z),5,205,tube,X,14)
    for x in (-99,-52,0,52,99):cyl((x,202,z),7,6,brass,X)
for x in (-103,-52,0,52,103):
    box((x,202,15),(6,12,30),iron,.65)
    bolt((x,195,24),Y,1.8)
# Destructive bevels are baked only on assembly, keeping individual parts cheap.
objects=[]
for b,(vs,fs,ms,ss) in groups.items():
    mesh=bpy.data.meshes.new('Atelier')
    mesh.from_pydata(vs,[],fs)
    mesh.update()
    obj=bpy.data.objects.new('Plateau',mesh)
    bpy.context.collection.objects.link(obj)
    mats=list(dict.fromkeys(ms))
    for m in mats:mesh.materials.append(m)
    for f,m,s in zip(mesh.polygons,ms,ss):
        f.material_index=mats.index(m)
        f.use_smooth=s
    bpy.context.view_layer.objects.active=obj
    if b:
        bevel=obj.modifiers.new('Chamfrein','BEVEL')
        bevel.width=b
        bevel.segments=1
        bevel.angle_limit=.7
        bevel.use_clamp_overlap=False
        bevel.harden_normals=True
        bpy.ops.object.modifier_apply(modifier=bevel.name)
    objects.append(obj)
for obj in objects:obj.select_set(True)
bpy.ops.object.join()
obj=bpy.context.object
obj.name='Atelier • socle'
print('Triangles',sum(len(p.vertices)-2 for p in obj.data.polygons))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'deck.blend'))
bpy.ops.export_scene.gltf(filepath=str(out/'deck.glb'),export_format='GLB',export_yup=True)
