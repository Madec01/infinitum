"""Blender 4.3. Blast furnace, railway trolley and cargo for the Infinitum mill."""
import bpy,math,random,os
from math import pi,cos,sin
from mathutils import Vector
D=os.path.dirname(os.path.abspath(__file__))
random.seed(54)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.fps=30
sc.frame_start=1;sc.frame_end=61
def mat(name,rgb,m=.65,r=.36,glow=0):
 a=bpy.data.materials.new(name);a.use_nodes=True
 p=a.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*rgb,1)
 p.inputs['Metallic'].default_value=m;p.inputs['Roughness'].default_value=r
 if glow:
  p.inputs['Emission Color'].default_value=(*rgb,1)
  p.inputs['Emission Strength'].default_value=glow
 return a
iron=mat('Gunmetal',(.09,.11,.123))
dark=mat('Coal',(.018,.021,.023),.4,.65)
bronze=mat('Bronze cast',(.49,.225,.063),.78,.31)
copper=mat('Annealed',(.53,.139,.058),.75,.31)
red=mat('Oxblood',(.22,.038,.015),.43)
silver=mat('Steel',(.47,.52,.57),.88,.25)
glass=mat('Molten', (1,.105,.006),.15,.22,4)
light=mat('Hot metal',(1,.41,.035),.05,.26,5)
blue=mat('Azurite',(.022,.25,.27),.44)
green=mat('Crystal',(.018,.6,.51),.21,.2,1.6)
items=[]
def add(m,b=.3):
 o=bpy.context.object;o.data.materials.append(m)
 if b:
  mod=o.modifiers.new('Machined edges','BEVEL');mod.width=b;mod.segments=2
  bpy.ops.object.modifier_apply(modifier=mod.name)
 items.append(o);return o
def cube(x,y,z,a,b,h,m,bevel=.35,angle=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
 o=bpy.context.object;o.scale=(a,b,h)
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.rotation_euler.z=angle
 return add(m,bevel)
def drum(x,y,z,r,h,m,b=.3,n=32,rot=0):
 bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h,location=(x,y,z),rotation=(rot,0,0))
 return add(m,b)
def pipe(points,r,m):
 c=bpy.data.curves.new('Tube','CURVE');c.dimensions='3D';c.resolution_u=4;c.bevel_depth=r;c.bevel_resolution=1
 s=c.splines.new('POLY');s.points.add(len(points)-1)
 for p,co in zip(s.points,points):p.co=(*co,1)
 o=bpy.data.objects.new('Copper',c);sc.collection.objects.link(o)
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
 bpy.ops.object.convert(target='MESH');add(m,0)
def merge(name):
 bpy.ops.object.select_all(action='DESELECT')
 for o in items:o.select_set(True)
 bpy.context.view_layer.objects.active=items[0]
 if len(items)>1:bpy.ops.object.join()
 o=bpy.context.object;o.name=name
 bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
 items.clear();return o
# Blast furnace
cube(0,0,3,80,89,6,iron,2)
cube(0,0,7,75,84,3,bronze)
for z,r,h,m in [(12,35,7,iron),(17,33,3,copper),(32,30,30,red),(46,33,4,iron),(49,34,2,bronze),(59,28,18,iron),(69,31,4,bronze),(72,29,3,dark),(77,24,7,copper),(82,22,4,iron),(85,19,3,bronze),(87,16,2,glass),(88,12,1,light)]:
 drum(0,0,z,r,h,m)
for i in range(16):
 a=i*pi/8
 cube(31*cos(a),31*sin(a),31,3,2,28,iron,.45,a)
 cube(28*cos(a),28*sin(a),59,2.4,1.6,15,bronze,.15,a)
 drum(31*cos(a),31*sin(a),50.5,1.4,1.4,silver,.1,6)
 if i%2==0:cube(29*cos(a+.19),29*sin(a+.19),59,1,4,10,glass,.15,a+.19)
for d in [-1,1]:
 pipe([(21*d,-18,24),(36*d,-20,24),(39*d,-17,24),(39*d,9,24),(39*d,13,28),(39*d,13,53),(36*d,13,56),(22*d,13,56)],2.6,copper)
 drum(d*39,13,42,3.8,4,bronze,.2,14)
 drum(22*d,24,69,6.6,78,iron)
 for z in [38,52,84,101,108]:drum(22*d,24,z,7.8,2.6,copper)
 drum(22*d,24,109.5,6.3,1,dark)
cube(0,-29,26,34,11,29,iron,2)
cube(0,-35,26,28,3,23,bronze)
cube(0,-37,26,24,2,20,glass)
cube(0,-38.1,24,20,.4,14,light)
for x in [-9,-3,3,9]:cube(x,-39,26,1.5,1.3,21,iron)
cube(0,-50,12,34,34,7,iron)
cube(0,-50,16,22,32,1,glass)
for x in [-14,14]:cube(x,-50,18,3,34,6,bronze)
merge('Smelter')
for d,name in [(-1,'DoorL'),(1,'DoorR')]:
 cube(6*d,-41,26,12,3,22,iron,.7)
 for z in [18,34]:cube(6*d,-43,z,12,1.6,2,copper)
 o=merge(name)
 for frame,dx in [(1,0),(12,10),(28,10),(53,0),(61,0)]:
  o.location.x=dx*d;o.keyframe_insert(data_path='location',frame=frame)
# Cargo on the turntable. Origins at ground level.
for i in range(10):
 a=i*pi/3.5
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=random.uniform(3.9,6.6),location=(6*cos(a),6*sin(a),3+i*.72))
 o=add([iron,silver,dark][i%3],.24);o.rotation_euler.y=a
merge('Ore')
for i in range(3):
 cube(0,(i-1)*6,3,19,5.6,6,silver,.65)
cube(0,0,8,7,17,5,silver,.65)
merge('Billet')
for i in range(4):cube(0,0,1.4+2.6*i,17,17,2.4,iron if i%2 else silver,.45)
merge('Sheet')
drum(0,0,4,13,8,iron)
drum(0,0,9,12,3,bronze)
drum(0,0,10.7,10,1,glass)
drum(0,0,11.3,7,.6,light)
merge('Crucible')
for z in [1,13]:drum(0,0,z,10,2,bronze)
for i in range(6):drum(0,0,3+1.6*i,8,1.5,copper)
merge('Cable')
for i in range(5):drum(6*cos(i*1.257),6*sin(i*1.257),6,2.8,8+2*i,green,.2,6)
merge('Gems')
for x in [-8,8]:cube(x,0,8,3,9,15,bronze)
cube(0,0,17,20,12,4,iron)
cube(0,0,10,12,9,6,silver)
merge('Stamp')
for i in range(8):
 a=pi*i/4
 cube(7*cos(a),7*sin(a),4,10,4,4,blue,.7,a+.42)
drum(0,0,5,4,8,bronze)
merge('Fan')
for i in [-1,1]:
 cube(7*i,0,5,3,9,10,iron)
 cube(7*i,0,10,3,9,2,bronze)
cube(0,0,7,11,9,10,blue)
cube(0,-5,9,8,2,2,green)
merge('Automaton')
sc.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=D+'/foundry.blend',compress=True)
bpy.ops.export_scene.gltf(filepath=D+'/foundry.glb',export_format='GLB',export_animations=True,export_force_sampling=True)
