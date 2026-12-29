"""Generate low-detail GLBs for the modular workshop on phones."""
import bpy,pathlib
D=pathlib.Path(__file__).resolve().parent
for name in ['table','modules','engine','reveil','shops','industrie','pinions']:
 bpy.ops.wm.open_mainfile(filepath=str(D/(name+'.blend')))
 for obj in list(bpy.context.scene.objects):
  if name=='shops' and not obj.name.startswith(('hydro','cable','grove')) or name=='reveil' and not obj.name.startswith(('Lamp','Press')):
   bpy.data.objects.remove(obj,do_unlink=True);continue
  if obj.type!='MESH' or len(obj.data.polygons)<100:continue
  bpy.context.view_layer.objects.active=obj
  mod=obj.modifiers.new('Mobile','DECIMATE');mod.ratio={'table':.29,'pinions':.45,'industrie':.18}.get(name,.16)
  bpy.ops.object.modifier_apply(modifier=mod.name)
  obj.data.validate();obj.data.update()
 bpy.ops.export_scene.gltf(filepath=str(D/(name+'-economy.glb')),export_format='GLB',export_animations=True,export_animation_mode='SCENE' if name=='engine' else 'ACTIONS',export_force_sampling=True)
