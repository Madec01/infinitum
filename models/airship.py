"""Le Balbuzard • blender -b -t 2 -P models/airship.py"""
import bpy, os, json, struct
from math import pi, tau, radians, sin, cos, tan, acos
from pathlib import Path
folder=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.fps=30
scene.frame_start=0
scene.frame_end=60
bpy.context.preferences.filepaths.save_version=0
def material(name,rgb,metal,rough):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    m.diffuse_color=(*rgb,1)
    m.use_backface_culling=True
    n=m.node_tree.nodes.get('Principled BSDF')
    n.inputs['Base Color'].default_value=(*rgb,1)
    n.inputs['Metallic'].default_value=metal
    n.inputs['Roughness'].default_value=rough
    materials.append(m)
    return len(materials)-1
materials=[]
from mathutils import Vector
root=bpy.data.objects.new('Balbuzard',None)
scene.collection.objects.link(root)
gold=material('Bronze',(.96,.465,.108),.77,.31)
teal=material('Vert impérial',(.011,.095,.097),.25,.49)
red=material('Bordeaux',(.31,.022,.013),.22,.48)
linen=material('Lin vieilli',(.75,.474,.215),.02,.66)
sun=material('Lin clair',(.85,.57,.28),0,.7)
wood=material('Acajou',(.21,.055,.02),.12,.48)
dark=material('Acier bleui',(.028,.032,.041),.72,.38)
lamp=material('Hublots',(.87,.415,.056),.15,.34)
n=materials[lamp].node_tree.nodes.get('Principled BSDF')
n.inputs['Emission Color'].default_value=(1,.42,.08,1)
n.inputs['Emission Strength'].default_value=2.4
points=[];faces=[];metals=[]
def bake(name,location=(0,0,0)):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(points,[],faces)
    used=sorted(set(metals))
    for idx in used: mesh.materials.append(materials[idx])
    for p,m in zip(mesh.polygons,metals):
        p.material_index=used.index(m)
    mesh.update()
    mesh.shade_smooth()
    mesh.set_sharp_from_angle(angle=radians(36))
    item=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(item)
    item.parent=root;item.location=location
    points.clear();faces.clear();metals.clear()
    return item

def face(v,m):faces.append(tuple(v));metals.append(m)
def loft(rows,caps=True):
    start=len(points);n=len(rows[0][0])
    for i,(row,m) in enumerate(rows):
        a=len(points)
        points.extend(row)
        if i==len(rows)-1: break
        for j in range(n):
            k=(j+1)%n
            face((a+j,a+k,a+n+k,a+n+j),m[j] if type(m)==list else m)
    if caps:
        face(reversed(range(start,start+n)),rows[0][1])
        face(range(a,a+n),rows[-1][1])
def tube(p,q,r,m,n=6,t=None):
    v=Vector(q)-Vector(p)
    axis=v.normalized()
    h=axis.orthogonal().normalized()
    u=axis.cross(h)
    loft([([Vector(a)+rad*(h*cos(tau*j/n)+u*sin(tau*j/n)) for j in range(n)],m)
          for a,rad in [(p,r),(q,t if t else r)]])
def along(x,y,z,rows,n=12):
    loft([([(x+dx,y+r*cos(tau*i/n),z+r*sin(tau*i/n)) for i in range(n)],m)
          for dx,r,m in rows])
# Longitudinal gores, sewn in shallow lobes between the meridian cables.
Z=67
def radius(x): return 30.3*(1-((x-1)/84)**2)**.55*(1+.0017*x)
def skin(x,i,dh=0):
    a=tau*i/48
    r=radius(x)*(1 if i%3 else .975)+dh
    return (x,r*cos(a),Z+r*sin(a))
xs=[-82,-80,-76,-70,-63,-55,-48,-46,-44,-41,-36,-30,-20,-10,0,11,21,31,41,45,48,50,52,59,66,72,77,80,82,83.5,84.4]
rows=[]
for x in xs:
    def tint(i):
        if x in [-48,-44,45,50]: return gold
        if -44<x<-30 or 31<=x<45:return red
        if x<-55 or x>=59 or x==-46 or x==48:return teal
        if i//3 in [0,7,8,15]:return teal
        return linen if i//3%2 else sun
    rows.append(([skin(x,i) for i in range(48)],[tint(i) for i in range(48)]))
loft(rows,False)
for x in [-64,-50,-30,-10,11,31,52,66]:
    loft([([skin(x+d,i,r) for i in range(48)],m)
          for d,r,m in [(-.76,-.1,dark),(-.59,.55,gold),(.59,.55,wood),(.76,-.1,wood)]],False)
for i in range(0,48,3):
    parts=[skin(x,i,.08) for x in xs if x not in [-46,-44,45,48,50]]
    for a,b in zip(parts,parts[1:]):
        tube(a,b,.245,gold if i in [3,21,27,45] else wood,3)
along(0,0,Z,[(-89,.7,gold),(-83,3,gold),(-81,6.1,teal),(-78,7.6,gold)],24)
along(0,0,Z,[(81.9,8,gold),(82.5,8.7,dark),(84.7,6,gold),(87,4,gold),(88,1,gold)],24)
# Four canvas tail fins braced by brass spars.
for j in range(4):
    a=tau*j/4
    def fin(x,r,d=0):return x,r*cos(a)-d*sin(a),Z+r*sin(a)+d*cos(a)
    outline=[(-87,27),(-79,30),(-68,29),(-43,16),(-77,4)]
    loft([([fin(x,r,d) for x,r in reversed(outline)],teal) for d in [-1,1]])
    for i,p in enumerate(outline):
        tube(fin(*p),fin(*outline[(i+1)%len(outline)]),1.22,gold)
    for x in [-79,-72]:
        tube(fin(x,9),fin(x,29),1.37,red)
# Curved hull, double promenade decks, stained timber strakes.
def deck(rows,n=24):
    loft([([(3+a*cos(tau*i/n),b*sin(tau*i/n),z) for i in range(n)],m)
          for z,a,b,m in rows])
deck([(0,13,2,gold),(1.4,19,4,wood),(3,24,6,gold),(3.6,25,6.4,wood),
      (6,29,8,dark),(7.2,29.8,8.6,gold),(7.9,30,8.8,wood),
      (13,28,8,teal),(14.6,28,8.5,gold),(15.2,30,9,dark),
      (16.5,30,9,teal),(19,24,6,gold)])
deck([(19,18,5.4,wood),(22,17,5,dark),(23,18,5.7,gold),(24,16,5,teal)])
for side in [-1,1]:
    for i in range(-5,6):
        x=3+i*4.65
        y=side*8.35*(1-(i*4.65/29)**2)**.5
        tube((x,y-side*1.3,10.6),(x,y+side*.76,10.6),1.97,gold,10)
        tube((x,y+side*.72,10.6),(x,y+side*.93,10.6),1.42,lamp,10)
    for i in range(-3,4):
        x=3+4*i
        y=side*5.2*(1-(i*4/17)**2)**.5
        tube((x,y-side*.9,20.7),(x,y+side*.32,20.7),1.05,lamp,8)
    for i,x in enumerate([-50,-30,-10,11,31,52]):
        anchor=(x,side*radius(x)*.86,Z-radius(x)*.5)
        post=(x/2+3,side*7,16)
        tube(post,anchor,.38,dark)
        tube(post,(x,side*radius(x)*.455,Z-radius(x)*.88),.4,gold)
        tube(post,(1+x*.27,side*4,23),.65,gold)
        if i<5:tube(post,(x+20,side*radius(x+20)*.86,Z-radius(x+20)*.5),.16,dark,4)
    # Twin outboard steam drives
    y=19*side
    for x in [-21,-10]:
        tube((x+7,side*5,9),(x,y,21),1.23,wood)
        tube((x+7,side*5,17),(x,y,20),.72,gold)
    along(-16,y,21,[(-13,1.25,gold),(-9,2,dark),(-7,3.6,gold),(-6,4.2,teal),
                    (4,4.2,gold),(5,4,dark),(7,3,gold),(9,.5,gold)])
    for x in [-21,-18,-15]:tube((x,y,21),(x+.6,y,21),4.46,gold,12)
bake('Aérostat')
for side in [-1,1]:
    along(0,0,0,[(-4,.35,gold),(-2,2.25,gold),(1,2.25,wood),(2,1,wood)])
    for j in range(3):
        a=tau*j/3
        loft([([(u*cos(.55)+v*sin(.55),r*cos(a)-(v*cos(.55)-u*sin(.55))*sin(a),
                 r*sin(a)+(v*cos(.55)-u*sin(.55))*cos(a))
              for u,v in [(-.46,w),(.46,w),(.46,-w),(-.46,-w)]],m)
              for r,w,m in [(1,.65,gold),(3,.8,wood),(9,1.75,wood),(11,1.5,gold),(12,.67,gold)]])
    obj=bake('Hélice',(-28,side*19,21))
    for k in range(9):
        obj.rotation_euler.x=side*k*tau/4
        obj.keyframe_insert(data_path='rotation_euler',index=0,frame=7.5*k)
    act=obj.animation_data.action
    act.name='Bâbord' if side<0 else 'Tribord'
    for curve in act.fcurves:
        for key in curve.keyframe_points:key.interpolation='LINEAR'
        curve.modifiers.new('CYCLES')
    track=obj.animation_data.nla_tracks.new()
    track.name="Propulsion"
    track.strips.new("Propulsion",0,act)
    obj.animation_data.action=None
scene.frame_set(0)
for a in bpy.context.screen.areas:
    if a.type=='VIEW_3D':
        a.spaces.active.region_3d.view_distance=265
        a.spaces.active.overlay.show_overlays=False
        a.spaces.active.shading.color_type='MATERIAL'
bpy.ops.wm.save_as_mainfile(filepath=str(folder/'airship.blend'),compress=True)
file=folder/'airship.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=True,
    export_animation_mode="NLA_TRACKS",export_frame_range=True,export_force_sampling=True,export_yup=True,
    export_optimize_animation_size=False)
data=file.read_bytes()
length=struct.unpack_from('<I',data,12)[0]
g=json.loads(data[20:20+length])
prims=[p for m in g["meshes"] for p in m["primitives"]]
print('Draws',len(prims),'Triangles',sum(g['accessors'][p['indices']]['count']//3 for p in prims))
print('Animations',g['animations'])
