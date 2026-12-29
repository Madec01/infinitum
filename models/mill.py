"""Background of the machine hall. Orthographic camera matches the realtime rail."""
import bpy,math,random,os
from math import pi
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
d=os.path.dirname(os.path.abspath(__file__))
random.seed(18)
def material(name,rgb,m=.65,light=0):
 a=bpy.data.materials.new(name);a.use_nodes=True
 p=a.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*rgb,1)
 p.inputs['Metallic'].default_value=m;p.inputs['Roughness'].default_value=.38
 if light:
  p.inputs['Emission Color'].default_value=(*rgb,1);p.inputs['Emission Strength'].default_value=light
 return a
steel=material('Steel',(.084,.116,.13))
rust=material('Rust',(.18,.056,.021))
tin=material('Tin',(.28,.29,.26))
black=material('Oil',(.014,.019,.023))
lamp=material('Heat',(1,.17,.03),0,6)
ice=material('Voltage',(.2,.6,.78),0,2)
shapes={}
def obj(mat,x,y,z,sizes,ax=None):
 key=(mat.name,ax)
 if key in shapes:
  o=shapes[key].copy();sc.collection.objects.link(o)
 else:
  if ax is None:bpy.ops.mesh.primitive_cube_add(size=1)
  else:bpy.ops.mesh.primitive_cylinder_add(vertices=18,depth=1,radius=1)
  o=bpy.context.object;o.data.materials.append(mat);shapes[key]=o
 o.location=(x,y,z);o.scale=sizes
 o.rotation_euler=(pi/2 if ax=='y' else 0,pi/2 if ax=='x' else 0,0)
 return o
def pipe(mat,x,y,z,r,l,a):
 obj(mat,x,y,z,(r,r,l),a)
 for j in range(1,8):
  f=l*(j/8-.5)
  obj(tin,x+(f if a=='x' else 0),y+(f if a=='y' else 0),z+(f if a=='z' else 0),(r*1.14,r*1.14,5),a)
def point(x,y,z,c,strength):
 bpy.ops.object.light_add(type='POINT',location=(x,y,z))
 l=bpy.context.object.data;l.color=c;l.energy=strength;l.shadow_soft_size=36
obj(black,0,0,-580,(3000,3500,20))
for j in range(-5,6):
 x=j*215+38
 for i in range(3):pipe([rust,steel,steel][i],x+35*i,0,-245,14,2800,'y')
 for y in range(-6,7):
  h=y*205
  if random.random()>.4:
   r=random.randint(42,72)
   obj(steel,x,h,-331,(r,r,375),'z')
   for z in [-190,-171,-140]:obj(tin,x,h,z,(r+2,r+2,4),'z')
   obj(black,x,h,-137,(r*.86,r*.86,7),'z')
   obj(rust,x,h,-130,(r*.7,r*.7,6),'z')
   if random.random()>.62:
    obj(lamp,x,h,-126,(r*.65,r*.65,3),'z')
    point(x,h,-86,(1,.25,.07),30000)
   for a in range(8):
    obj(steel,x,h,-124,(r*1.52,4,8)).rotation_euler.z=pi*a/8
for y in [-730,-410,-210,116,465,803]:
 for j in range(3):pipe([rust,tin,steel][j],0,y+23*j,-96,9,2300,'x')
 for z in [-82,-64]:obj(steel,0,y,z,(2300,42,5))
 obj(black,0,y,-73,(2300,9,20))
 for j in range(-36,37):obj(tin,26*j,y,-60,(2,24,1))
for x in [-689,-482,-257,243,492,751]:
 for j in [-1,1]:
  obj(steel,x+j*30,0,-27,(8,2200,35))
  obj(tin,x+j*30,0,-8,(15,2200,4))
 for i in range(-21,22):
  y=i*49
  obj(steel,x,y,-23,(76,7,10)).rotation_euler.z=(-1)**i*.69
  if i%4==0:
   obj(rust,x,y,-12,(72,18,8))
   obj(ice if x<0 else lamp,x,y,-6,(45,3,4))
   point(x,y,-4,(.18,.59,.78) if x<0 else (1,.36,.13),18000)
for x in [-630,570]:
 for j in range(3):pipe([steel,rust,steel][j],x+j*32,0,-47,13,2100,'y')
bpy.ops.object.light_add(type='AREA',location=(-570,390,590))
l=bpy.context.object.data;l.energy=6000000;l.size=640;l.color=(.56,.74,1)
bpy.ops.object.light_add(type='AREA',location=(480,70,380))
l=bpy.context.object.data;l.energy=2300000;l.size=470;l.color=(1,.56,.27)
bpy.ops.object.camera_add(location=(125,-870,1050))
sc.camera=bpy.context.object;sc.camera.rotation_euler=(-sc.camera.location).to_track_quat('-Z','Y').to_euler()
sc.camera.data.type='ORTHO';sc.camera.data.ortho_scale=1420;sc.camera.data.clip_end=4000
sc.render.engine='CYCLES';sc.cycles.samples=6;sc.cycles.max_bounces=2;sc.cycles.use_denoising=False
sc.render.resolution_x=1500;sc.render.resolution_y=1400;sc.render.resolution_percentage=100
sc.world=bpy.data.worlds.new('Mill');sc.world.color=(.15,.18,.22)
sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=93;sc.render.filepath=d+'/mill.jpg'
sc.use_nodes=True;nt=sc.node_tree;nt.nodes.clear()
a=nt.nodes.new('CompositorNodeRLayers')
g=nt.nodes.new('CompositorNodeGlare');g.glare_type='FOG_GLOW';g.size=7;g.threshold=.72
blur=nt.nodes.new('CompositorNodeBlur');blur.filter_type='GAUSS';blur.size_x=6;blur.size_y=6
o=nt.nodes.new('CompositorNodeComposite')
for i,j in [(a,g),(g,blur),(blur,o)]:nt.links.new(i.outputs[0],j.inputs[0])
bpy.ops.wm.save_as_mainfile(filepath=d+'/mill.blend',compress=True)
bpy.ops.render.render(write_still=True)
