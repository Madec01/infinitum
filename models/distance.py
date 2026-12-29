"""Make distant meshes from the same Blender source while keeping the keyed motion."""
import bpy,pathlib
D=pathlib.Path(__file__).resolve().parent
for name in ['gear','deck','engine','foundry','airship','shops']:
 bpy.ops.wm.open_mainfile(filepath=str(D/(name+'.blend')))
 for o in bpy.context.scene.objects:
  if o.type!='MESH' or len(o.data.polygons)<80: continue
  bpy.context.view_layer.objects.active=o
  mod=o.modifiers.new('Distance','DECIMATE');mod.ratio=.14 if name=='gear' else .095
  try:bpy.ops.object.modifier_apply(modifier=mod.name)
  except RuntimeError:pass
  o.data.validate();o.data.update()
 bpy.ops.export_scene.gltf(filepath=str(D/(name+'-low.glb')),export_format='GLB',export_animations=True,export_animation_mode='SCENE',export_force_sampling=True)
