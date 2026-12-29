"""Rebuild the V3 perforated tooling table and its modular hardware, Blender 4.3."""
from pathlib import Path
src=Path(__file__).with_name('deck.py').read_text()
exec(src[:src.index('# Plate array')])
box((0,0,-2),(442,394,4),iron)
for i in range(-3,4):
 for j in range(6):
  x=i*54;y=(j-2.5)*54
  box((x,y,-.4),(53.6,53.6,2),random.choice([plate,plate2]),.65)
  cyl((x,y,.6),6,1,brass,Z,16)
  cyl((x,y,1.2),4.6,.6,void,Z,16)
  for u in (-1,1):
   bolt((x+u*23,y+23,.6),s=.7)
for side in [-1,1]:
 for j in range(-17,18):
  box((side*206,j*10,.5),(18,6,1.3),void)
  box((side*206,j*10+4,.5),(20,1,1.5),brass)
 for i in range(-6,7):
  x=i*30
  box((x,side*186,1),(29,13,2),plate2,.5)
  bolt((x,side*186,2),s=1.6)
 for x in [-195,195]:cyl((x,side*186,2),7,3,brass)
exec(src[src.index('for s in [-1,1]:\n    box((s*226'):src.index('    # Pressure reservoirs')])
exec(src[src.index('# Rear header'):].replace("deck.blend","table.blend").replace("deck.glb","table.glb"))
exec(Path(__file__).with_name('foundry.py').read_text().split('# Blast furnace')[0])
bpy.context.preferences.filepaths.save_version=0
for name in ['battery','relay','auto','clutch','reverse','wheel','winch','base']:
 drum(0,0,3,20,5,iron,.6)
 drum(0,0,6,19,2,bronze)
 for a in range(8):drum(17*cos(a*pi/4),17*sin(a*pi/4),7,1.5,2,silver,.18,6)
 if name=='base':
  drum(0,0,9,10,5,iron)
  drum(0,0,12,8,2,bronze)
 if name=='battery':
  for x in [-8,8]:
   for y in [-8,8]:
    drum(x,y,17,7,21,blue)
    for z in [10,23,27]:drum(x,y,z,7.3,1.5,bronze)
    drum(x,y,29,3,3,silver)
  for y in [-8,8]:cube(0,y,31,21,3,2,copper)
 if name in ['relay','auto']:
  cube(0,0,10,28,27,6,blue,1)
  for x in [-8,8]:
   for y in [-8,8]:drum(x,y,14,4,4,copper)
   cube(x,0,17,3,22,3,bronze)
  cube(0,8,21,26,6,7,red if name=='relay' else green,1)
 if name=='winch':
  for x in [-14,14]:cube(x,0,16,5,22,20,blue,1)
 if name=='reverse':
  drum(0,0,12,15,9,red)
 if name=='clutch':
  drum(0,0,12,16,9,blue)
  for i in range(12):
   a=i*pi/6
   cube(14*cos(a),14*sin(a),14,6,3,9,bronze,.3,a)
 merge(name+'Base')
 if name in ['clutch','reverse','wheel','winch']:
  if name=='winch':
   for i in range(-4,5):drum(i*2.7,0,20,11,2.6,copper,.4).rotation_euler.y=pi/2
   for x in [-12,12]:drum(x,0,20,13,2,bronze).rotation_euler.y=pi/2
  else:
   if name=='wheel':
    for i in range(6):cube(0,0,15,38,3,6,bronze,.5,i*pi/6)
    bpy.ops.mesh.primitive_torus_add(major_radius=18,minor_radius=4,location=(0,0,15),major_segments=40,minor_segments=8)
    add(copper,0)
   else:
    drum(0,0,19,14,5,bronze)
    drum(0,0,22,12,2,iron)
   drum(0,0,17,6,15,bronze)
   cube(6,0,25,12,3,2,silver)
  o=merge(name+'Rotor')
  if name=='winch':
   bpy.context.scene.cursor.location=(0,0,20)
   bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
   bpy.context.scene.cursor.location=(0,0,0)
  for i in range(5):
   o.rotation_euler[0 if name=='winch' else 2]=-i*pi/2
   o.keyframe_insert(data_path='rotation_euler',frame=1+i*15)
  for f in o.animation_data.action.fcurves:
   for k in f.keyframe_points:k.interpolation='LINEAR'
sc.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=D+'/modules.blend',compress=True)
bpy.ops.export_scene.gltf(filepath=D+'/modules.glb',export_format='GLB',export_animations=True,export_force_sampling=True)
