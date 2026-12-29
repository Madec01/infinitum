"""Blender 4.3. Industrial line, with keyed drill, furnace doors and stamping head."""
from pathlib import Path
src=Path(__file__).with_name('foundry.py').read_text()
exec(src[:src.index('# Cargo on')])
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
for name in ['lab','drill']:
 cube(0,0,3,80,74,6,iron,1)
 cube(0,0,7,75,70,3,bronze)
 if name=='drill':
  drum(0,0,10,31,5,dark)
  for x in [-30,30]:
   for y in [-22,22]:
    drum(x,y,48,4,78,bronze)
    for z in [13,77,91]:drum(x,y,z,6,7,iron)
  cube(0,0,85,78,64,10,blue,1.5)
  drum(0,0,92,24,8,bronze)
  merge('drillBase')
  drum(0,0,54,10,90,silver)
  drum(0,0,99,19,6,iron)
  cube(0,0,103,39,7,4,bronze)
  for i in range(24):
   a=i*pi/6
   cube(10*cos(a),10*sin(a),14+i*2.35,20,11,4,copper,.4,a)
  animate(merge('drillRot'))
 if name=='lab':
  for u in [-32,32]:
   for v in [-21,21]:
    drum(u,v,42,4,68,silver)
    drum(u,v,15,7,13,iron)
    drum(u,v,68,6,12,bronze)
  cube(0,0,79,79,58,8,blue)
  cube(0,0,84,75,54,3,bronze)
  cube(0,0,14,51,44,11,iron)
  merge(name+'Base')
  cube(0,0,55,18,16,45,bronze)
  for x in [-9,9]:cube(x,0,32,4,13,18,red)
  cube(0,0,31,13,13,13,silver)
  cube(0,-7,31,10,2,3,green)
  animate(merge(name+'Tool'),travel=True)
sc.frame_set(1)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=D+'/industrie.blend',compress=True)
for o in bpy.context.scene.objects:
 if o.type=='MESH' and len(o.data.polygons)>130:
  bpy.context.view_layer.objects.active=o
  mod=o.modifiers.new('Mobile','DECIMATE');mod.ratio=.42
  bpy.ops.object.modifier_apply(modifier=mod.name)
bpy.ops.export_scene.gltf(filepath=D+'/industrie-mobile.glb',export_format='GLB',export_animations=True,export_force_sampling=True)
