"""Run with blender -b -t 2 -P models/engine.py"""
import bpy as b, math, os
from mathutils import Vector as V, Matrix as M
from math import pi, cos, sin, sqrt
out=os.path.dirname(os.path.realpath(__file__))
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
sc=b.context.scene
sc.frame_start=1;sc.frame_end=49;sc.render.fps=24
Z=V((0,0,1));Y=V((0,1,0));X=V((1,0,0))
T=2*pi
def mat(name,h,m,r):
 a=b.data.materials.new(name)
 a.use_nodes=True
 s=a.node_tree.nodes.get('Principled BSDF')
 s.inputs['Base Color'].default_value=[(v/255)**2.2 for v in bytes.fromhex(h)]+[1]
 s.inputs['Metallic'].default_value=m;s.inputs['Roughness'].default_value=r
 return a
iron=mat('Graphite cast iron','424451',.6,.38)
black=mat('Blackened recess','191822',.38,.52)
teal=mat('Marine enamel','177573',.28,.235)
brass=mat('Milled brass','f0b353',.8,.25)
aged=mat('Oxidised bronze','9b5e28',.7,.41)
cu=mat('Burnished copper','de7442',.78,.31)
steel=mat('Steel','bac5ca',.81,.215)
red=mat('Valve vermilion','b33621',.33,.25)
ivory=mat('Porcelain','fff1c4',.06,.39)
def new(name,base):
 global obj,verts,faces,mi,smooth,mats
 verts=[];faces=[];mi=[];smooth=[];mats=[]
 mesh=b.data.meshes.new(name)
 obj=b.data.objects.new(name,mesh)
 sc.collection.objects.link(obj);obj.location=base
alloy=mat('Mechanism polished alloy','ffffff',.72,.28)
def finish():
 mesh=obj.data;mesh.from_pydata(verts,[],faces)
 for m in mats:mesh.materials.append(m)
 for i,p in enumerate(mesh.polygons):p.material_index=mi[i];p.use_smooth=smooth[i]
 if obj.name!='Bedplate and steam circuit':
  # Moving metal assemblies share a shader, retaining face colours.
  col=mesh.color_attributes.new(name='Alloy',type='BYTE_COLOR',domain='CORNER')
  for p in mesh.polygons:
   color=mats[p.material_index].node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value
   for i in p.loop_indices:col.data[i].color=color
  mesh.materials.clear()
  mesh.materials.append(alloy)
 mesh.update()
 return obj
def face(ids,m,s=False):
 if m not in mats:mats.append(m)
 mi.append(mats.index(m));smooth.append(s);faces.append(ids)
def ringjoin(a,d,n,m,s):
 for i in range(n):
  j=(i+1)%n
  face([a+i,a+j,d+j,d+i],m,s)
def lathe(pos,axis,profile,m,n=32,openring=False):
 p=V(pos);k=V(axis).normalized();u=k.orthogonal().normalized();v=k.cross(u)
 start=len(verts)
 for h,r in profile:
  a=len(verts)
  for i in range(n):
   t=T*i/n
   verts.append(p+k*h+r*(cos(t)*u+sin(t)*v))
  if a>start:ringjoin(a-n,a,n,m,n>8)
 if openring:ringjoin(a,start,n,m,n>8)
 else:
  face(list(range(start,start+n))[::-1],m);face(list(range(a,a+n)),m)
def shaft(p,k,r,h,m,n=24,bv=0):
 profile=[(0,r),(h,r)]
 if bv: profile=[(0,r-bv),(bv,r),(h-bv,r),(h,r-bv)]
 lathe(p,k,profile,m,n)
def tube(p,q,r,m,n=12):
 d=V(q)-V(p);shaft(p,d,r,d.length,m,n)
def rim(p,k,r,w,d,m,n=40):
 lathe(p,k,[(-d/2,r-w),(-d/2,r),(d/2,r),(d/2,r-w)],m,n,True)
def box(p,size,m,rot=None,bv=.25):
 x,y,z=[v/2 for v in size];r=min(x*.42,y*.42,z*.42,bv)
 start=len(verts)
 for h,w in [(-z,r*.6),(-z+r,0),(z-r,0),(z,r*.6)]:
  a=len(verts)
  for i in range(4):
   sx=1 if i<2 else -1;sy=1 if i in (1,2) else -1
   for j in range(2):
    off=V((sx*(x-(r if j==i%2 else w)),sy*(y-(w if j==i%2 else r)),h))
    verts.append(V(p)+(rot@off if rot else off))
  if a>start:ringjoin(a-8,a,8,m,False)
 face(list(range(start,start+8))[::-1],m);face(list(range(a,a+8)),m)
def elbow(points,r,m=cu):
 pts=list(map(V,points));curve=[pts[0]]
 for a,p,d in zip(pts,pts[1:],pts[2:]):
  u=p+(a-p)*.29;v=p+(d-p)*.29
  for i in range(6):
   t=i/5;curve.append((1-t)**2*u+2*t*(1-t)*p+t*t*v)
 curve.append(pts[-1])
 for i,p in enumerate(curve):
  k=(curve[min(i+1,len(curve)-1)]-curve[max(0,i-1)]).normalized()
  if not i:u=k.orthogonal()
  v=k.cross(u).normalized();u=v.cross(k)
  a=len(verts)
  for j in range(12):verts.append(p+r*(u*cos(j*T/12)+v*sin(j*T/12)))
  if i:ringjoin(a-12,a,12,m,True)
def bolts(p,axis,r,n,sz=.82,m=brass):
 u=axis.orthogonal().normalized();v=axis.cross(u)
 for i in range(n):
  a=i*T/n
  shaft(V(p)+r*(u*cos(a)+v*sin(a)),axis,sz,sz*.78,m,6)
def gear(p,R,N):
 shaft(p,Z,R-1.4,4,aged,40,.3)
 shaft(V(p)+4*Z,Z,R-4,.5,iron)
 rim(V(p)+Z*4,Z,R-2,1.3,.9,brass)
 for i in range(N):
  a=T*i/N
  box(V(p)+R*(cos(a)*X+sin(a)*Y)+Z*2,(3.6,R*pi/N*.91,3.7),brass,M.Rotation(a,3,'Z'))
 for i in range(6):
  a=T*i/6
  box(V(p)+(R*.43)*(cos(a)*X+sin(a)*Y)+Z*4.6,(R*.85,1.65,.8),aged,M.Rotation(a,3,'Z'))
 shaft(V(p)+Z*4,Z,3.7,3,brass,16,.45)
 shaft(V(p)+Z*7,Z,2.1,1.4,steel,6)
nodes=alloy.node_tree.nodes
vc=nodes.new('ShaderNodeVertexColor')
vc.layer_name='Alloy'
alloy.node_tree.links.new(vc.outputs[0],nodes.get('Principled BSDF').inputs['Base Color'])
new('Bedplate and steam circuit',(0,0,0))
for z,w,d,h,m in [(2.5,89,110,5,iron),(5.5,87,108,1,aged),(7,85,106,2,teal),(8.5,82,104,1,iron)]:
 box((0,0,z),(w,d,h),m,bv=1.4)
for x in [-38,38]:
 for y in range(-48,49,16):shaft((x,y,9),Z,1.5,1.2,steel,6)
# Riveted boiler
P=V((-13,17,9))
lathe(P,Z,[(0,24),(3,24),(6,21),(50,21),(54,20),(58,17),(61,13),(63,7)],teal,48)
for z,r,h,m in [(1,24,3,iron),(5,23,2,brass),(11,21.6,2,aged),(12,21.75,.7,brass),(40,21.6,3,brass),(48,22.5,3,iron),(51,22,2,brass),(60,15,2,cu)]:
 shaft(P+z*Z,Z,r,h,m,48,.23)
for z in [8,46]:
 for i in range(24):
  k=cos(i*T/24)*X+sin(i*T/24)*Y
  shaft(P+z*Z+20.8*k,k,.77,.94,aged,6)
shaft(P+62*Z,Z,9,2,brass,32,.4)
# chimney
Q=P+63*Z
lathe(Q,Z,[(0,8),(3,8),(6,6.4),(33,5.8),(38,7.8),(40,9),(44,9),(44,7.6),(35,5),(34,4)],iron,40)
for z,r in [(2,9),(9,7.2),(32,6.6),(41,9.3)]:shaft(Q+z*Z,Z,r,1.5,brass,32,.3) if z<32 else rim(Q+z*Z,Z,r,1,1.8,cu)
shaft(Q+36*Z,Z,5.3,.3,black)
# Gauge mounted on a sloping socket
K=V((0,-.72,.694)).normalized();U=K.cross(X);G=V((-13,-5,64))
shaft(G-10*K,K,12,10,aged,40,.8)
shaft(G,K,11.6,1,ivory,40)
rim(G+K,K,12.3,1.7,2.9,brass)
rim(G+K,K,10.7,.55,1,black)
for i in range(31):
 a=-2.35+i*4.7/30
 k=U*cos(a)+X*sin(a)
 tube(G+K*1.08+k*(6.9 if i%5==0 else 8),G+K*1.08+k*9.6,.29 if i%5==0 else .16,red if i>=25 else black,6)
tube(G+K*1.3-1.5*U,G+K*1.3+6*U+4*X,.45,red)
shaft(G+K,K,1.35,1.2,black,12)
# Relief valve
A=V((-33,-2,57));shaft(A-Z*13,Z,3.5,16,aged)
shaft(A,Z,1.3,9,steel);rim(A+Z*9,Z,7,1.65,1.7,red)
for i in range(3):
 a=i*T/3;tube(A+Z*9,A+Z*9+6*(X*cos(a)+Y*sin(a)),.69,red)
shaft(A+8*Z,Z,2,3,brass,6)
# Steam feed
elbow([(-31,15,60),(-40,15,60),(-40,-29,60),(-32,-29,24)],2.2)
elbow([(0,14,62),(15,14,62),(15,14,20),(15,-19,20)],2.4)
elbow([(-29,-42,33),(-29,-12,39),(-5,-12,39),(8,-12,39),(8,10,39)],1.6)
for y in [-21,-11,5]:shaft((-40,y,60),Y,3,2,brass,12)
for z in [25,38,51]:shaft((15,14,z),Z,3.2,2.2,brass,12)
# Cradle, piston housing and bearings
C=V((18,-34,33))
box((-29,-43,17),(21,21,16),teal,bv=2)
for x,r,w,m in [(-41,10,24,iron),(-41,11,2,brass),(-38,10.5,18,teal),(-21,11,3,brass),(-18,7,3,aged)]:
 shaft((x,-44,33),X,r,w,m,32,.6)
for x in [-35,-25]:shaft((x,-44,33),X,10.8,1.5,cu)
bolts((-18,-44,33),X,9,12)
for y in [-23,-10]:
 box((18,y,19),(15,8,20),iron,bv=1)
 shaft((18,y-4,33),Y,7.5,8,brass,24,.6)
 box((18,y,38),(16,9,3),aged)
 for x in (12,24):shaft((x,y,39),Z,1.6,2.6,steel,6)
# Auxillary condenser
B=V((25,35,9))
shaft(B,Z,11,30,cu,32,2)
for z in [0,6,22,27]:shaft(B+Z*z,Z,11.7,2,iron)
shaft(B+30*Z,Z,9,2,brass)
bolts(B+32*Z,Z,7,8)
elbow([B+Z*32,B+Z*51,(-5,35,60)],1.85)
for x,y in [(18,6),(34,-8)]:
 shaft((x,y,9),Z,6,19,iron)
 shaft((x,y,23),Z,7,2,brass)
finish()
new('Crankshaft',C)
shaft((0,-9,0),Y,3,52,steel)
for rad,w,d,m in [(22,4,7,iron),(22.3,1,5,steel),(21,2.3,7.6,brass),(18.5,1,6,red)]:
 rim((0,0,0),Y,rad,w,d,m,64)
for i in range(8):
 a=i*T/8;k=X*cos(a)+Z*sin(a)
 lathe((0,0,0),k,[(3,2.3),(12,1.5),(17,1.8),(19,2.5)],teal,12)
 shaft(k*20-4*Y,-Y,.9,.8,steel,6)
shaft((0,-6,0),Y,5,13,brass,24,.65)
box((4,-7,0),(12,3,5),aged,bv=.8)
shaft((8,-13,0),Y,2.3,6,steel)
shaft((8,-14,0),Y,2,1.2,brass,6)
shaft((0,32,0),Y,5.6,7,aged)
for i in range(10):
 a=i*T/10
 box((5.9*cos(a),35.5,5.9*sin(a)),(2,6,1.8),brass,M.Rotation(-a,3,'Y'))
fly=finish()
new('Crosshead',C)
shaft((-24,0,0),X,1.65,24,steel)
shaft((0,-3,0),Y,3.6,6,aged)
shaft((0,-4,0),Y,2.4,8,steel,6)
piston=finish()
new('Connecting rod',C)
box((13,0,0),(26,2.8,3.6),steel,bv=.62)
box((13,-1.4,0),(18,.35,1.3),iron)
for x in [0,26]:rim((x,0,0),Y,3.5,1.4,3.7,brass,16)
rod=finish()
wheels=[]
for x,y,R,n in [(18,6,14.17,22),(34,-8,7.09,11)]:
 new('Transmission',(x,y,26));gear((0,0,0),R,n);wheels.append(finish())
for frame in range(1,50):
 a=(frame-1)*T/48
 fly.rotation_euler[1]=a
 fly.keyframe_insert(data_path='rotation_euler',frame=frame)
 loc=C-10*Y+X*(8*cos(a)-sqrt(26**2-(8*sin(a))**2))
 for o in (piston,rod):
  o.location=loc;o.keyframe_insert(data_path='location',frame=frame)
 rod.rotation_euler[1]=math.asin(8*sin(a)/26)
 rod.keyframe_insert(data_path='rotation_euler',frame=frame)
 for o,t in zip(wheels,[-a,a*2+.15]):
  o.rotation_euler[2]=t;o.keyframe_insert(data_path='rotation_euler',frame=frame)
for o in sc.objects:
 if o.animation_data:
  for curve in o.animation_data.action.fcurves:
   for key in curve.keyframe_points:key.interpolation='LINEAR'
sc.frame_set(1)
print('tris',sum(len(o.data.loop_triangles) for o in sc.objects))
b.ops.wm.save_as_mainfile(filepath=out+'/engine.blend')
b.ops.export_scene.gltf(filepath=out+'/engine.glb',export_vertex_color='ACTIVE',export_format='GLB',export_animations=True,export_animation_mode='SCENE',export_anim_scene_split_object=False)
