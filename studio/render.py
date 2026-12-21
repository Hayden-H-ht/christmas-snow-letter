def render(name):
 sc.render.filepath=os.path.join(out,name+'.png')
 bpy.ops.render.render(write_still=True)
# Only suppress primary camera rays. Reflections, shadows and bounce light
# remain shared between the independently movable camera layers.
def layers(*visible):
 for ob in L.objects:
  if ob.type in ('MESH','CURVE'):ob.visible_camera=ob.get('depthGroup','back') in visible
def split():
 for key in ('front','tree','back'):
  layers(key);render('roomHQ' if key=='back' else 'layer-'+key)
 layers('back','tree','front')
if 'faces' in args:
 sc.render.resolution_x=12800;sc.render.resolution_y=7200
 sc.render.use_border=True;sc.render.use_crop_to_border=True
 sc.cycles.samples=20
 for name,x,y in [('snowman',226,510),('bear',1111,548)]:
  sc.render.border_min_x=(x-62)/1280;sc.render.border_max_x=(x+62)/1280
  sc.render.border_min_y=1-(y+57)/720;sc.render.border_max_y=1-(y-63)/720
  render('face-'+name)
elif 'insets' in args or (final and 'main-only' not in args):
 for name,x,y,w,h,d in [('mantel',540,217,270,160,11),('frameRim',518,12,480,330,6),('treeBase',310,412,384,280,7)]:
  if name=='treeBase':layers('back','tree','front')
  else:layers('back')
  sc.render.resolution_x=1280*d;sc.render.resolution_y=720*d
  sc.render.use_border=True;sc.render.use_crop_to_border=True
  sc.render.border_min_x=x/1280;sc.render.border_max_x=(x+w)/1280
  sc.render.border_min_y=1-(y+h)/720;sc.render.border_max_y=1-y/720
  sc.cycles.samples=24;sc.cycles.adaptive_threshold=.027
  render(name)
 sc.render.use_border=False;sc.render.use_crop_to_border=False
 sc.render.resolution_x=4096;sc.render.resolution_y=2304
 sc.cycles.samples=40;sc.cycles.adaptive_threshold=.022
if 'insets' not in args and 'faces' not in args:
 if final or 'split' in args:split()
 else:render(args[0])
if final and 'main-only' not in args:
 layers('back')
 # Re-render window at 8 pixels per room unit for the camera zoom, retaining the projection.
 sc.render.resolution_x=10240;sc.render.resolution_y=5760
 sc.render.use_border=True;sc.render.use_crop_to_border=True
 sc.render.border_min_x=882/1280;sc.render.border_max_x=1202/1280
 sc.render.border_min_y=1-515/720;sc.render.border_max_y=1-55/720
 sc.cycles.samples=24
 render('casement')
 sc.render.use_border=False;sc.render.use_crop_to_border=False
 sc.render.resolution_x=2560;sc.render.resolution_y=1440
 sc.cycles.samples=3;sc.cycles.use_denoising=False;sc.cycles.max_bounces=0
 sc.view_settings.view_transform='Standard';sc.view_settings.look='None';sc.view_settings.exposure=0
 for m in bpy.data.materials:
  if not m.node_tree:continue
  n=m.node_tree.nodes;n.clear();value=1 if m==wall else 0
  shader=n.new('ShaderNodeEmission');shader.inputs['Color'].default_value=(value,value,value,1)
  m.node_tree.links.new(shader.outputs[0],n.new('ShaderNodeOutputMaterial').inputs[0])
 render('mask')
