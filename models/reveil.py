"""Restoration fittings for the workbench, Blender 4.3"""
import os
exec(open(os.path.join(os.path.dirname(__file__),'foundry.py')).read().split('# Blast furnace')[0])
bpy.context.preferences.filepaths.save_version=0
def motion(o,key,values):
 for i,v in enumerate(values):
  setattr(o,key,v)
  o.keyframe_insert(data_path=key,frame=1+i*60/(len(values)-1))
 return o
# Toggle
cube(0,0,3,52,54,6,iron,2)
cube(0,0,7,48,50,3,bronze)
cube(0,0,9,38,44,2,dark)
for x in [-15,15]:
 drum(x,0,15,8,7,bronze,.4,24,pi/2).rotation_euler=(0,pi/2,0)
 for y in [-18,18]:drum(x,y,10,2,2,silver)
merge('SwitchBase')
for x in [-10,10]:
 cube(x,0,21,4,6,42,bronze)
drum(0,0,42,7,39,red,1).rotation_euler.y=pi/2
for x in [-19,19]:drum(x,0,42,8,4,bronze).rotation_euler.y=pi/2
o=merge('SwitchArm');o.location.z=15
motion(o,'rotation_euler',[(a,0,0) for a in [-.94,.94]])
# Caged lamp
for z,r,h,m in [(4,24,8,iron),(10,22,4,bronze),(16,16,10,blue),(24,21,6,bronze),(48,16,42,silver),(72,22,6,bronze),(78,16,6,iron),(84,7,6,bronze)]:drum(0,0,z,r,h,m)
for i in range(8):pipe([(19*cos(i*pi/4),19*sin(i*pi/4),z) for z in [25,72]],1.4,bronze)
merge('Lamp')
# Stamping press
cube(0,0,6,74,63,12,iron,2)
for x in [-29,29]:
 for y in [-20,20]:
  drum(x,y,46,5,80,silver)
  for z in [14,75,90]:drum(x,y,z,8,7,bronze)
cube(0,0,82,76,62,10,blue,2)
drum(0,0,90,20,10,copper)
drum(0,0,15,20,6,bronze)
merge('PressBase')
cube(0,0,24,43,52,12,red,2)
drum(0,0,46,11,38,bronze)
motion(merge('PressDie'),'location',[(0,0,z) for z in [0,32,33,30,0]])
# Observatory clock
for z,r,m in [(6,40,iron),(12,38,bronze),(18,35,blue),(24,33,dark)]:drum(0,0,z,r,6,m)
for j in range(60):
 a=j*pi/30
 cube(29*cos(a),29*sin(a),28,7 if j%5==0 else 3,1.3,1,light if j%5==0 else bronze,.1,a)
merge('ClockBase')
cube(0,10,31,3,34,3,bronze)
drum(0,0,34,6,4,light)
o=motion(merge('ClockHand'),'rotation_euler',[(0,0,-i*pi/2) for i in range(5)])
for f in o.animation_data.action.fcurves:
 for k in f.keyframe_points:k.interpolation='LINEAR'
sc.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=D+'/reveil.blend',compress=True)
bpy.ops.export_scene.gltf(filepath=D+'/reveil.glb',export_format='GLB',export_animations=True,export_force_sampling=True)
