"""Powered machines for the five auxiliary shops. Reuse foundry metal stock."""
import os
exec(open(os.path.join(os.path.dirname(__file__),'foundry.py')).read().split('# Blast furnace')[0])
bpy.context.preferences.filepaths.save_version=0
def animate(o,axis=2,travel=False):
 for i in range(5):
  if travel:
   o.location.x=[-19,0,19,0,-19][i];o.location.z=[-8,8,2,8,-8][i]
   o.keyframe_insert(data_path='location',frame=1+i*15)
  else:
   o.rotation_euler[axis]=-i*pi/2
   o.keyframe_insert(data_path='rotation_euler',frame=1+i*15)
 for f in o.animation_data.action.fcurves:
  for k in f.keyframe_points:k.interpolation='LINEAR'
for name in ['cable','grove','hydro','lab','cosmos']:
 cube(0,0,3,80,78,6,iron,1)
 cube(0,0,7,76,74,3,bronze)
 if name=='cable':
  for x in [-30,30]:
   cube(x,0,29,9,47,44,red)
   cube(x,0,54,10,49,6,bronze)
  merge(name+'Base')
  for z in [12,69]:
   drum(0,0,z,29,6,bronze)
   for i in range(8):
    a=pi*i/4
    drum(22*cos(a),22*sin(a),z+3,4,1,dark,.15,12)
  for i in range(12):drum(0,0,17+i*4.25,24,4.2,copper,.75,24)
  drum(0,0,74,9,8,silver)
  animate(merge(name+'Wire'))
 if name=='grove':
  for i in range(3):
   a=i*pi*2/3;x=19*cos(a);y=19*sin(a)
   drum(x,y,38,14,55,blue)
   for z in [12,17,60,67]:drum(x,y,z,16,5,bronze)
   for j in range(5):
    u=2*pi*j/5
    cube(x+14*cos(u),y+14*sin(u),39,2,4,35,green,.2,u)
  merge(name+'Base')
  for i in range(4):cube(0,0,75,7,65,4,iron,.45,pi*i/4)
  drum(0,0,77,8,6,bronze)
  animate(merge(name+'Fan'))
 if name=='hydro':
  for z,r,h,m in [(17,36,16,blue),(26,39,4,bronze),(35,34,14,iron),(44,38,5,bronze),(48,32,4,green)]:
   drum(0,0,z,r,h,m)
  merge(name+'Base')
  for j in range(12):
   a=j*pi/6
   cube(22*cos(a),22*sin(a),53,26,6,7,silver,.4,a+.39)
  drum(0,0,54,11,14,bronze)
  animate(merge(name+'Fan'))
 if name=='lab':
  for u in [-32,32]:
   for v in [-21,21]:
    drum(u,v,42,4,68,silver)
    drum(u,v,15,7,13,iron)
    drum(u,v,68,6,12,bronze)
  cube(0,0,79,79,58,8,red)
  cube(0,0,84,75,54,3,bronze)
  cube(0,0,14,51,44,11,iron)
  merge(name+'Base')
  cube(0,0,55,18,16,45,bronze)
  for x in [-9,9]:cube(x,0,32,4,13,18,red)
  cube(0,0,31,13,13,13,silver)
  cube(0,-7,31,10,2,3,green)
  animate(merge(name+'Tool'),travel=True)
 if name=='cosmos':
  drum(0,0,20,37,18,iron)
  drum(0,0,32,31,6,copper)
  drum(0,0,36,22,3,green)
  drum(0,0,62,7,56,green)
  merge(name+'Base')
  for i in range(3):
   bpy.ops.mesh.primitive_torus_add(major_radius=24+i*5,minor_radius=1.6,major_segments=32,minor_segments=6,location=(0,0,64),rotation=(pi/2.5,i*pi/3,i*pi/3))
   add([copper,silver,bronze][i],0)
  animate(merge(name+'Orbit'))
sc.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=D+'/shops.blend',compress=True)
bpy.ops.export_scene.gltf(filepath=D+'/shops.glb',export_format='GLB',export_animations=True,export_force_sampling=True)
