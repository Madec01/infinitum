"""Interchangeable 1.8 module spur gears. Local Z is the output shaft."""
import bpy,math,pathlib
from math import cos,sin,pi,tau,acos,tan
D=pathlib.Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
sc=bpy.context.scene
sc.frame_start=0;sc.frame_end=60;sc.render.fps=30
def material(name,color,metallic=.77):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*color,1)
 node=m.node_tree.nodes.get('Principled BSDF')
 node.inputs['Base Color'].default_value=m.diffuse_color
 node.inputs['Metallic'].default_value=metallic
 node.inputs['Roughness'].default_value=.31
 return m
bronze=material('Bronze',(.91,.42,.092))
steel=material('Acier bleui',(.38,.57,.63))
iron=material('Fonte',(.062,.075,.078))
gold=material('Laiton poli',(.92,.56,.14))
marker=material('Repère',(.95,.83,.49),.25)
def pinion(n):
 verts=[];faces=[];mats=[]
 r=.9*n
 def loft(rows):
  count=len(rows[0][0]);base=len(verts)
  for i,(row,mat) in enumerate(rows):
   verts.extend(row)
   a=base+i*count;b=base+(i+1)%len(rows)*count
   for j in range(count):
    k=(j+1)%count;faces.append((a+j,a+k,b+k,b+j));mats.append(mat)
 def ring(x,y,r,z,m,count=32):
  return ([(x+r*cos(tau*j/count),y+r*sin(tau*j/count),z) for j in range(count)],m)
 alpha=pi/9;rb=r*cos(alpha)
 def flank(radius):
  v=acos(rb/max(rb,radius))
  return pi/(2*n)+tan(alpha)-alpha-(tan(v)-v)-.003
 side=[(r-2.22,pi*.82/n),(r-1.97,flank(r-1.97)),(r-1,flank(r-1)),(r,flank(r)),(r+1,flank(r+1)),(r+1.69,flank(r+1.69))]
 points=[(rad,tau*i/n+a) for i in range(n) for rad,a in [(rr,-aa) for rr,aa in side]+side[::-1]]
 def contour(z,b,m):
  return ([((rr-b)*cos(a),(rr-b)*sin(a),z) for rr,a in points],m)
 def circle(z,b,m):
  return ([(b*cos(a),b*sin(a),z) for _,a in points],m)
 loft([contour(0,.35,0),contour(.4,0,0),contour(6,0,3),contour(6.45,.38,0),circle(6.45,r-4,0),circle(6,r-4.5,2),circle(0,r-4.5,2)])
 loft([ring(0,0,a,z,m,48) for a,z,m in [(r-4.4,.1,2),(r-4.4,5.5,2),(r-5.3,5.5,1),(r-5.8,5.1,2),(6,5.1,3),(6,7,3),(5.4,7.6,1),(3,7.6,2),(3,8.5,2),(.01,8.5,2),(.01,.1,2)]])
 for j in range(6):
  a=tau*j/6;x=(r-1)*.5*cos(a);y=(r-1)*.5*sin(a)
  loft([ring(x,y,v,z,m,12) for v,z,m in [(r*.112,5,0),(r*.112,5.65,0),(r*.092,5.65,2),(r*.085,5.78,2),(.01,5.78,2)]])
 loft([ring(r-3.1,0,v,z,m,12) for v,z,m in [(1.4,6.1,2),(1.4,6.6,4),(.01,6.6,4)]])
 mesh=bpy.data.meshes.new('Dents %d'%n);mesh.from_pydata(verts,[],faces)
 for m in [bronze,steel,iron,gold,marker]:mesh.materials.append(m)
 for p,m in zip(mesh.polygons,mats):p.material_index=m
 mesh.update()
 obj=bpy.data.objects.new('P%d'%n,mesh);sc.collection.objects.link(obj)
 obj.location.x=(n-30)*13
 for i in range(5):
  obj.rotation_euler.z=-i*pi/2
  obj.keyframe_insert(data_path='rotation_euler',index=2,frame=i*15)
 for f in obj.animation_data.action.fcurves:
  for k in f.keyframe_points:k.interpolation='LINEAR'
for teeth in [20,24,30,36,40]:pinion(teeth)
sc.frame_set(0)
bpy.ops.wm.save_as_mainfile(filepath=str(D/'pinions.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'pinions.glb'),export_format='GLB',export_animations=True,export_force_sampling=True)
