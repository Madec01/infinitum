"""Engrenage d'atelier • blender -b -t 2 -P models/gear.py"""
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
rotor=bpy.data.objects.new('Rotor',None)
scene.collection.objects.link(rotor)
rotor.empty_display_size=5
# Linear sRGB material colours. Use separate edge stock for worn surfaces.
materials=[]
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
brass=material('Bronze',(.79,.378,.098),.81,.35)
gold=material('Laiton poli',(.98,.641,.254),.86,.21)
iron=material('Fonte',(.077,.096,.113),.74,.45)
patina=material('Émail de cuivre',(.016,.208,.195),.46,.31)
steel=material('Acier',(.453,.494,.518),.88,.24)
black=material('Acier bruni',(.017,.025,.032),.58,.46)
tarnish=material('Patine',(.27,.102,.037),.81,.54)

verts=[]; faces=[]; stock=[]
def ring(rows,closed=True):
    # Quadrilateral loft. Each row is a ring of points with its own finish.
    base=len(verts)
    count=len(rows[0][0])
    for i,(points,mat) in enumerate(rows):
        verts.extend(points)
        if not closed and i==len(rows)-1: break
        a=base+i*count
        b=base+((i+1)%len(rows))*count
        for j in range(count):
            k=(j+1)%count
            faces.append((a+j,a+k,b+k,b+j))
            stock.append(mat)
def turn(profile,n=48,x=0,y=0,a=0):
    ring([([(x+r*cos(a+tau*i/n),y+r*sin(a+tau*i/n),z)
            for i in range(n)],m) for r,z,m in profile])

# Module 5, pressure angle 20°, addendum 4.8, clearance for its mating wheel.
alpha=radians(20)
rb=60*cos(alpha)
def flank(r):
    a=acos(rb/max(rb,r))
    return pi/48+tan(alpha)-alpha-(tan(a)-a)-.003
side=[(54.1,.099),(54.5,.082),(rb,flank(rb)),(58,flank(58)),
      (60.6,flank(60.6)),(63.8,flank(63.8)),(64.8,flank(64.8)-.009)]
profile=[]
for i in range(24):
    for r,ang in [(r,-a) for r,a in side]+side[::-1]:
        profile.append((r,tau*i/24+ang))
def outline(z,inset,m):
    return ([( (r-inset)*cos(a), (r-inset)*sin(a),z ) for r,a in profile],m)
def circle(r,z,m):
    return ([(r*cos(a),r*sin(a),z) for _,a in profile],m)
ring([outline(3,.55,tarnish), outline(3.7,0,brass),outline(13.25,0,gold),
      outline(14,.65,brass),circle(51.4,14,gold),circle(50.8,13.3,tarnish),
      circle(50.8,3,brass)])
turn([(51.1,3.4,iron),(51.1,13.2,iron),(50,13.2,patina),(46.6,13.2,brass),
      (46.2,13.5,gold),(45,13.5,tarnish),(44.3,12.6,iron),(44.3,4,iron)],96)

# Tapered forged spokes, engraved inlays and central flanged bearing.
def rib(a,r0,r1,w0,w1,low,high,m,b):
    cs,sn=cos(a),sin(a)
    def cut(shrink,z,color):
        p=w0-shrink; q=w1-shrink
        data=[(r0,-p),(r1,-q),(r1,q),(r0,p)]
        return ([(r*cs-v*sn,r*sn+v*cs,z) for r,v in data],color)
    start=len(verts)
    ring([cut(b,low,m),cut(0,low+b,m),cut(0,high-b,m),cut(b,high,m)],False)
    faces.extend([tuple(start+i for i in [3,2,1,0]),tuple(start+i for i in [12,13,14,15])])
    stock.extend([m,m])
for i in range(8):
    a=tau*i/8
    if i%2:
        rib(a,19,46,6.5,4.2,5,12.2,iron,1)
        rib(a,20,45,4.2,2.6,11.7,12.9,brass,.4)
        rib(a,20,44.5,3.1,1.6,12.7,13.1,patina,.14)
    else:
        rib(a,18,46,11,8,4.1,11,iron,.9)
turn([(22,3,iron),(22,12.5,steel),(21,13.4,iron),(20,13.4,brass),
      (19.6,14,gold),(18.8,14,patina),(13.4,14,iron),(13.4,3,iron)],64)
turn([(13.9,3,tarnish),(13.9,14,brass),(13.2,15,gold),(11.6,15,tarnish),
      (11.6,14,black),(10.2,14,steel),(10.2,16,steel),(9.5,16.7,iron),
      (7,16.7,steel),(6.6,16,black),(6.6,3,iron)],48)
turn([(6.5,4,black),(6.5,14.4,steel),(6,15,iron),(.12,15,black),(.12,4,iron)],12)
rib(0,-4,4,.75,.75,14.95,15.08,black,.05)
def nut(x,y,r,z,a):
    turn([(r*1.21,z-.1,black),(r*1.21,z+.28,steel),(r,z+.3,iron),
          (r,z,black)],12,x,y)
    turn([(r,z,steel),(r,z+.9,steel),(.84*r,z+1.2,brass),
          (.4*r,z+1.2,black),(.38*r,z,black)],6,x,y,a)
for i in range(8):
    a=tau*i/8+pi/8
    nut(16.5*cos(a),16.5*sin(a),1.75,14,a)
for i in range(24):
    a=tau*i/24
    if i%6 in (0,1,5): continue
    nut(48.3*cos(a),48.3*sin(a),1.33,13.2,a)
    for d in [-.065,.065]:
        rib(a+d,47.4,49.2,.2,.2,13.15,13.42,gold,.05)
# Four equidistant counterbored sockets. Clear floor at Z=13.65.
for i in range(4):
    a=tau*i/4
    x=38*cos(a); y=38*sin(a)
    turn([(13.7,4,iron),(13.7,13,brass),(13.1,13.8,tarnish),
          (13.1,15.4,gold),(12.6,16,brass),(11,16,gold),(10.5,15.4,tarnish),
          (10.5,13.65,black),(7,13.65,iron),(7,13.45,black),
          (.08,13.45,black),(.08,4,iron)],40,x,y)
    for j in range(4):
        angle=tau*j/4+pi/4
        turn([(.72,15.95,black),(.72,16.16,steel),(.19,16.16,iron),
              (.19,15.95,iron)],8,x+11.77*cos(angle),y+11.77*sin(angle))
mesh=bpy.data.meshes.new('Calibre 24')
mesh.from_pydata(verts,[],faces)
for mat in materials: mesh.materials.append(mat)
for p,m in zip(mesh.polygons,stock):
    p.material_index=m
mesh.update()
mesh.shade_smooth()
mesh.set_sharp_from_angle(angle=radians(32))
assembly=bpy.data.objects.new('Calibre 24',mesh)
scene.collection.objects.link(assembly)
assembly.parent=rotor
rotor.rotation_mode='XYZ'
for i in range(5):
    rotor.rotation_euler.z=-i*tau/4
    rotor.keyframe_insert(data_path='rotation_euler',index=2,frame=15*i)
action=rotor.animation_data.action
action.name='Rotor clockwise 30 rpm'
for curve in action.fcurves:
    for k in curve.keyframe_points: k.interpolation='LINEAR'
    curve.modifiers.new('CYCLES')
scene.frame_set(0)
for a in bpy.context.screen.areas:
    if a.type=='VIEW_3D':
        a.spaces.active.region_3d.view_distance=185
        a.spaces.active.overlay.show_overlays=False
        a.spaces.active.shading.color_type='MATERIAL'
bpy.ops.wm.save_as_mainfile(filepath=str(folder/'gear.blend'),compress=True)
file=folder/'gear.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=True,
    export_frame_range=True,export_force_sampling=True,export_yup=True,
    export_optimize_animation_size=False)
data=file.read_bytes()
length=struct.unpack_from('<I',data,12)[0]
g=json.loads(data[20:20+length])
prims=g['meshes'][0]['primitives']
print('Draws',len(prims),'Triangles',sum(g['accessors'][p['indices']]['count']//3 for p in prims))
print('Animations',g['animations'])
