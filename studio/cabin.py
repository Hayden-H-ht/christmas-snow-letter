"""Rebuild the Christmas room in Blender 5.2. Units are centimetres, with screen-space anchors."""
import bpy, math, random, sys, os, json
from mathutils import Vector, Euler
from math import sin,cos,pi,tau
from random import uniform as U, choice as pick
random.seed(8132)
out=os.path.abspath('.preview')
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
final='final' in args or 'main-only' in args
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
pr=bpy.context.preferences.addons['cycles'].preferences
try:
 pr.compute_device_type='OPTIX';pr.refresh_devices()
 for d in pr.devices:d.use=d.type=='OPTIX'
 if any(d.use for d in pr.devices):sc.cycles.device='GPU'
except Exception as e:print(e)
sc.cycles.samples=40 if final else 8
sc.cycles.use_denoising=True
sc.cycles.max_bounces=5;sc.cycles.diffuse_bounces=3;sc.cycles.glossy_bounces=3
sc.cycles.sample_clamp_indirect=5
sc.cycles.adaptive_threshold=.022 if final else .065
sc.render.film_transparent=True
sc.render.resolution_percentage=100;sc.render.resolution_x=4096 if final else 1440;sc.render.resolution_y=sc.render.resolution_x*9//16
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
sc.render.image_settings.color_depth='8'
sc.render.filter_size=1.15
sc.world=bpy.data.worlds.new('Winter twilight');sc.world.color=(.035,.052,.11)
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.view_settings.exposure=-1.36
L=bpy.context.collection
layerName='back'
def markLayer(name):
 global layerName
 layerName=name
 curves.clear()
def place(ob):
 ob['depthGroup']=layerName
 L.objects.link(ob);return ob
cam=place(bpy.data.objects.new('Christmas room',bpy.data.cameras.new('Camera')))
cam.location=(0,-11,2.10);cam.rotation_euler=(pi/2,0,0);cam.data.lens=36*1100/1280;sc.camera=cam
def S(d):return 1-d/1100
def P(x,y,d):return Vector(((x-640)*.01*S(d),-d*.01,2.1+(360-y)*.01*S(d)))
def floor(d):return 360+210/S(d)
def rgb(c):return tuple((int(c[i:i+2],16)/255)**2.2 for i in [0,2,4])
def mat(name,c,rough=.48,metal=0,emit=0,tex=0,grain=(1,1,1)):
 m=bpy.data.materials.new(name);m.use_nodes=True
 nodes=m.node_tree.nodes;wire=m.node_tree.links.new
 b=nodes.get('Principled BSDF');base=rgb(c)
 b.inputs['Base Color'].default_value=(*base,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
 if emit:b.inputs['Emission Color'].default_value=(*base,1);b.inputs['Emission Strength'].default_value=emit
 if tex:
  co=nodes.new('ShaderNodeTexCoord');mul=nodes.new('ShaderNodeVectorMath');mul.operation='MULTIPLY'
  mul.inputs[1].default_value=grain;wire(co.outputs['Object'],mul.inputs[0])
  n=nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=tex;n.inputs['Detail'].default_value=4;n.inputs['Roughness'].default_value=.65
  wire(mul.outputs[0],n.inputs['Vector'])
  ramp=nodes.new('ShaderNodeValToRGB')
  for el,a,q in zip(ramp.color_ramp.elements,[.27,.73],[.36,1.42]):el.position=a;el.color=(*[v*q for v in base],1)
  wire(n.outputs[0],ramp.inputs[0]);wire(ramp.outputs[0],b.inputs['Base Color'])
  bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.23;bump.inputs['Distance'].default_value=.0024
  wire(n.outputs[0],bump.inputs['Height']);wire(bump.outputs[0],b.inputs['Normal'])
 return m
walnut=mat('Walnut','522e20',.35,tex=4,grain=(1,15,13))
ebony=mat('Black walnut','391d17',.27,tex=5,grain=(1,9,10))
oak=mat('Maple','b07240',.39,tex=4,grain=(1,10,12))
wall=mat('Pine damask','334732',.78,tex=92)
panel=mat('Pine moulding','263322',.47)
gold=mat('Brass','e4a449',.235,.85)
trim=mat('Fine gold','ffd584',.23,.7)
bronz=mat('Aged brass','a76a31',.32,.81)
red=mat('Crimson glass','c00f19',.16,.48)
silk=mat('Silk ribbon','941913',.33,.23,tex=185)
wool=mat('Merino','fff1cb',.81,tex=110)
pale=mat('Vanilla porcelain','f8e5b0',.25)
wine=mat('Velvet','781620',.68,tex=75)
teal=mat('Velour','1b2c25',.71,tex=120)
dark=mat('Forged iron','171412',.35,.54)
bulb=mat('Fairy lights','ffe2a2',.29,0,23)
flame=mat('Firelight','ff8123',.3,0,8)
pinelight=mat('Luminous fir','c8e7a5',.35,0,.12)
pine=[mat('Balsam','14442b'),mat('Spruce','205c3e'),mat('Fir','2c623c'),mat('Pines','0c3026'),mat('Needle tips','447742')]
M={}
def mesh(name,v,faces,m,sm=False):
 me=bpy.data.meshes.new(name);me.from_pydata(v,[],faces);me.materials.append(m)
 if sm:me.polygons.foreach_set('use_smooth',[True]*len(faces))
 return me
def obj(me,pos,rot=(0,0,0),scales=(1,1,1)):
 ob=place(bpy.data.objects.new(me.name,me));ob.location=pos;ob.rotation_euler=rot;ob.scale=scales;return ob
def box(x,y,d,w,h,t,m,b=0,r=(0,0,0)):
 a=S(d)*.005;f=(w*a,t*a,h*a);key=(m,'b',f if b else 0)
 if key not in M:
  v=[(X,Y,Z) for Z in [-1,1] for Y in [-1,1] for X in [-1,1]]
  if b:v=[tuple(co[i]*f[i] for i in range(3)) for co in v]
  M[key]=mesh('Carpentry',v,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)],m)
 ob=obj(M[key],P(x,y,d),r,(1,1,1) if b else f)
 if b:
  mod=ob.modifiers.new('Edge','BEVEL');mod.width=2*a*b;mod.segments=3;mod.harden_normals=True
 return ob
def ball(x,y,d,w,m,h=None,t=None,r=(0,0,0)):
 N=36 if m.name in ('Polished bead','Catchlight') else (12 if w<4 else (20 if w<13 else 36))
 key=(m,N)
 if key not in M:
  v=[];f=[]
  for j in range(N//2+1):
   a=(j/N-.25)*tau
   for i in range(N):
    b=i*tau/N;v.append((cos(b)*cos(a),sin(b)*cos(a),sin(a)))
    k=len(v)-1;l=j*N+(i+1)%N
    if j:f.append((k-N,l-N,l,k))
  M[key]=mesh('Bauble',v,f,m,True)
 s=S(d)*.01
 return obj(M[key],P(x,y,d),r,(s*w,s*(t or w),s*(h or w)))
def tube(points,rad,m,smooth=False,closed=False):
 d=points[0][2];key=(m,round(rad*S(d),3),smooth)
 if key not in curves:
  cu=bpy.data.curves.new('Filigree','CURVE');cu.dimensions='3D';cu.resolution_u=8;cu.bevel_depth=S(d)*rad*.01;cu.bevel_resolution=2;cu.materials.append(m)
  curves[key]=cu;place(bpy.data.objects.new('Filigree',cu))
 cu=curves[key];s=cu.splines.new('BEZIER' if smooth else 'POLY')
 if smooth:
  s.bezier_points.add(len(points)-1)
  for p,q in zip(s.bezier_points,points):p.co=P(*q);p.handle_left_type=p.handle_right_type='AUTO'
 else:
  s.points.add(len(points)-1)
  for p,q in zip(s.points,points):p.co=(*P(*q),1)
 s.use_cyclic_u=closed
curves={}
def ring(x,y,d,r,m,w=1,h=None):tube([(x+r*cos(i*tau/48),y+(h or r)*sin(i*tau/48),d)for i in range(48)],w,m,False,True)
def turn(x,y,d,profile,m,n=36,flute=0,rot=(0,0,0)):
 v=[];faces=[]
 for j,(dy,rad) in enumerate(profile):
  for i in range(n):
   a=tau*i/n;r=rad*(1+(-1)**i*flute)*S(d)*.01
   v.append((cos(a)*r,sin(a)*r,-dy*S(d)*.01));k=len(v)-1;l=j*n+(i+1)%n
   if j:faces.append((k-n,k,l,l-n))
 return obj(mesh('Turned',v,faces,m,not flute),P(x,y,d),rot)
def drum(x,y,d,r,h,m):return turn(x,y,d,[(-h/2,0),(-h/2,r),(h/2,r),(h/2,0)],m)
def light(x,y,d,power,c='ffb15e',radius=14,target=None):
 la=bpy.data.lights.new('Warm pool','AREA' if target else 'POINT');la.color=rgb(c);la.energy=power
 ob=place(bpy.data.objects.new('Luminaire',la));ob.location=P(x,y,d)
 if target:
  la.shape='DISK';la.size=radius*.01;ob.rotation_euler=(P(*target)-ob.location).to_track_quat('-Z','Y').to_euler()
 else:la.shadow_soft_size=radius*.01
 return ob
def frame(x,y,d,w,h,m,a,b=5):
 for side in [-1,1]:
  box(x+side*w/2,y,d,a,h+a,b,m,a*.19);box(x,y+side*h/2,d,w,a,b,m,a*.19)
def star(x,y,d,r,m,n=5):
 v=[P(x,y,d+r*.27)];f=[]
 for i in range(n*2):
  a=pi*i/n;R=r*(.43 if i%2 else 1)
  v.append(P(x+R*sin(a),y-R*cos(a),d));f.append((0,i+1,(i+1)%(n*2)+1))
 obj(mesh('Folded star',v,f,m),(0,0,0))
# The wall has a real opening, transparent to the live aurora behind it.
box(258,273,-11,1366,760,20,wall);box(1355,273,-11,410,760,20,wall)
box(1040,4,-11,276,179,20,wall);box(1040,567,-11,252,168,20,panel)

def face(points,m):obj(mesh('Joinery',[P(*v) for v in points],[tuple(range(len(points)))],m),(0,0,0))
linen=mat('Parchment','c69861',.76,tex=132)
faded=mat('Faded gold','887548',.58,.62)
for a,b,m in [(-60,0,walnut),(0,428,wall),(428,432,faded),(432,472,panel),(472,492,walnut),(492,629,ebony),(629,644,walnut)]:
 face([(-10,a+(a-301)*.49,21),(308,a,21),(308,b,21),(-10,b+(b-301)*.49,21)],m)
for y,h,m in [(235,561,wall),(558,154,ebony),(481,22,walnut),(459,4,faded),(542,4,walnut)]:
 ob=box(640,360+(y-360)/S(245),245,18,h/S(245),502/S(245),m,1);ob.location.x=5.94
box(640,-49,74,1830,36,920,walnut)
face([(192,-15,26),(305,48,26),(951,-3,26),(951,-28,26)],ebony)
face([(211,-14,28),(313,26,28),(910,-17,28)],walnut)
face([(245,-11,30),(314,15,30),(647,-11,30)],linen)
tube([(153,-14,31),(306,48,31),(949,-4,31)],3.3,ebony,False)
tube([(177,-7,30),(307,29,30),(923,-12,30)],2,bronz,False)
light(327,121,113,19,'ffe2a6',106,(330,10,35))
face([(240,-11,7),(313,15,7),(595,-11,7)],linen)
tube([(155,-3,8),(307,59,8)],2.7,panel)
for y in [467,541,545,618]:
 tube([(-10,y+(y-301)*.49,24),(308,y,24)],2.2,walnut)
light(78,376,145,47,'ffea9f',160,(82,311,2))
light(305,203,318,24,'ffdc9a',94,(237,223,126))
light(1191,481,346,11,'f6dbbd',100,(1152,530,154))
light(1227,307,174,38,'ffe5b5',175,(1177,259,31))
light(910,192,235,18,'ffecd5',94,(945,131,39))

for y,w,h,m in [(499,915,144,ebony),(435,920,14,walnut),(562,920,16,walnut)]:box(610 if w<900 else 462,y,1,w,h,15,m,1)
for x0,x1,y0,y1 in [(331,589,68,391),(609,919,-23,329)]:
 for i,m in enumerate([panel,faded]):
  v=[(x0+8,y0+8),(x0+8,y0),(x1-8,y0),(x1-8,y0+8),(x1,y0+8),(x1,y1),(x0,y1),(x0,y0+8),(x0+8,y0+8)]
  tube([(x,y-.052*(x-450),4+3*i) for x,y in v],3 if not i else .69,m)
for x in range(620,910,42):
 for j in range(8):
  a=x+21*(j%2);y=61+j*45
  if a<910:
   for z in [-1,1]:tube([(a,y+5,1),(a+4*z,y-.7,1),(a,y-6,1),(a,y+5,1)],.36,faded,True)
# Recess and picture-rail along the window bay
for x in [915,927]:
 box(x,151,16,6,370,7,panel,1)
 box(x+1,152,20,1,370,1,faded,.4)
light(880,106,105,12,'d4d1ae',81,(914,120,20))
# Parquet
planks=[mat('Parquet',c,.22,tex=4,grain=(1,23,4)) for c in ['935333','804025','83452b','a55b34','773828']]
for j in range(17):
 for i in range(-4,5):
  d=j*29;ob=box(640,360,d,234/S(d),6/S(d),28.95/S(d),pick(planks),.48);ob.location.x=2.34*(i+(j%2)*.5);ob.location.z=-.03
# Woven carpet in front of the hearth
rug=mat('Wine wool','502729',.89,tex=140)
def carpet(cy,width,depth,h,m):
 o=box(640,360,cy,width/S(cy),.4,depth/S(cy),m);o.location.z=h*.01
for i,(w,t,m) in enumerate([(980,340,ebony),(971,334,oak),(966,330,rug),(958,322,trim),(953,318,rug),(920,287,oak),(916,283,teal),(910,277,bronz),(904,271,rug)]):carpet(474,w,t,1+i*.09,m)

for j in range(6):
 for i in range(24):
  for r,q,n,m in [(19,.52,8,oak),(15,.5,8,bronz),(10,.8,8,linen),(6,.35,8,walnut),(3,.7,6,faded)]:
   pts=[]
   for k in range(n*2):
    v=k*pi/n;a=r*(q if k%2 else 1);d=343+36*j+a*sin(v)
    pts.append((640+((i-11.5)*37+(j%2)*18+a*cos(v))/S(d),360+207.95/S(d),d))
   tube(pts,.43,m,False,True)
# Fanlight
def arc(r,d):return [(1042+r*cos(i*pi/64),201-r*sin(i*pi/64),d) for i in range(65)]
for a,b in zip(arc(115,0),arc(115,0)[1:]):face([a,b,(b[0],66,0),(a[0],66,0)],wall)
for w,t,m,d in [(115,9,ebony,5),(111,5,oak,11),(108,2,trim,14),(105,3,bronz,15),(101,3,walnut,16)]:
 tube([(1042+w,482,d)]+arc(w,d)+[(1042-w,482,d)],t,m)
for x in [1005,1073]:box(x,338,12,3.7,281,5,walnut,.8)
for y in [200,273,345,414]:
 box(1042,y,16,214,6 if y==200 else 4,7,walnut,.65);box(1042,y-1.4,20,209,.9,1,faded)
for i in range(1,5):
 a=i*pi/5
 tube([(1042+cos(a)*17,200-sin(a)*17,13),(1042+cos(a)*103,200-sin(a)*103,13)],1.8,oak)
tube(arc(17,14),2,bronz)
for y,w in [(478,248),(488,235)]:box(1040,y,14,w,11,46,oak,2)
tube([(889,71,38),(1191,71,38)],3,gold)
for sign in [-1,1]:
 ball(1040+sign*149,71,39,8,gold)
 verts=[];faces=[]
 for j in range(61):
  q=j/60;y=82+502*q
  for i in range(81):
   u=i/80
   x=1040+sign*(74+47*sin(q*pi*.84)+u*(78-42*sin(q*pi))+(5+6*u)*sin(q*pi))
   d=37+7*sin(u*pi*10+sin(q*6)*.62)
   verts.append(P(x,y+3*cos(u*10*pi),d));k=len(verts)-1
   if j*i:faces.append((k-82,k-81,k,k-1))
 obj(mesh('Drapery',verts,faces,wine,True),(0,0,0))
 for off in [0,3]:
  tube([(1040+sign*(74+47*sin(q*pi*.84)+5*sin(q*pi)+off),82+502*q,43)for q in [j/44 for j in range(45)]],.83,trim)
 for u in range(6):ring(1040+sign*(74+u*14),78,45,5,gold,.95,8)
 tube([(1040+sign*116,344,48),(1040+sign*133,350,55),(1040+sign*165,344,49)],3,gold,True)
 tube([(1040+sign*117,348,56),(1040+sign*103,372,60),(1040+sign*107,385,58)],1.8,trim,True)
 turn(1040+sign*107,385,58,[(0,2),(4,5),(8,4),(22,9)],gold,42,.16)
# Mantel
stone=mat('Carved limestone','c49970',.57,tex=3)
brick=[mat('Reclaimed clay',c,.78,tex=47) for c in ['633023','793d2c','4d231c','995438','512c20']]
box(756,469,13,252,222,16,dark)
for j in range(12):
 for i in range(6):box(756+(i-2.5)*39+(j%2)*19,565-j*17.8,25,38,16.8,7,pick(brick),1.2)
for side in [-1,1]:
 x=756+side*134
 box(x,461,59,53,229,85,stone,3)
 box(x,466,104,44,202,14,oak,1)
 box(x,466,113,40,202,6,stone,1)
 for a in range(-2,3):box(x+a*7,469,118,5,193,6,stone,2.4)
 for y,w,h,m in [(383,55,15,stone),(396,53,6,oak),(402,53,6,stone),(552,54,8,oak),(568,60,25,stone)]:
  box(x,y,115,w,h,24,m,1.9)
for y,w,h,d,m in [(371,330,67,77,stone),(348,355,17,92,stone),(337,370,13,92,walnut),(330,362,7,94,oak),(357,311,2,133,bronz),(395,262,7,117,bronz),(582,325,15,132,stone),(590,342,10,125,ebony)]:box(756,y,d,w,h,98 if d<110 else 45,m,2)
for x in [670,843]:
 box(x,484,92,10,180,42,ebony,1)
 for z in [0,1]:
  ball(x,508+z*31,151,5,gold);drum(x,545,151,3,60,dark)
box(756,413,99,206,28,40,stone,2)
for i in [-1,1]:
 for j in range(3):
  box(756+i*(91+j*5),503,98-j*11,4,148,13,walnut,1.3)
for i in [0,1,2]:
 box(756,427+i*3,97-i*8,186-i*6,4,12,walnut,.8)
for i in [-1,1]:
 tube([(712,553,152),(782,535+i*7,150)],6.5,ebony)
for j in range(6):
 tube([(704,561-j*3,114+j*4),(804,552-j*3,122+j*4)],6,pick([ebony,dark,walnut]))
for x in [688,820]:tube([(x,566,159),(x,546,159),(x,541,161)],1.4,dark)
for y in [564]:tube([(675,y,159),(837,y,159)],2,dark)
for i in range(6):ball(U(691,819),U(534,555),U(131,154),U(1,2.8),flame)
light(755,515,94,54,'ffa85b',28)
light(755,526,161,45,'ffae74',40)
light(693,497,218,25,'ffb65f',77,(684,496,55))
# Photo mount

box(758,162,9,274,184,12,ebony,2.4,(0,-.035,0))
for i,(w,h,a,m) in enumerate([(271,184,6,walnut),(266,181,3,bronz),(260,176,3,ebony),(255,170,2,gold),(248,163,3,linen)]):
 tube([(758+x*w,162+y*h-x*w*(.035-.045*y),15+i*2) for x,y in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]],a,m,False,True)
for y in [73,251]:
 for x in range(627,892,5):ball(x,y-(x-758)*(.058-.00023*(y-65)),22,1.22,gold)
for side in [-1,1]:
 for i in range(5):
  tube([(757,68,14),(757+side*(6+i*3),54+i,14),(757+side*(12+i*4),54+i,14),(757+side*(7+i*3),65,14)],1.4,bronz,True)
 tube([(758,68,16),(758+side*39,62,16),(758+side*43,58,16),(758+side*39,57,16)],1.5,gold,True)
for x in [627,887]:
 turn(x,323,100,[(3,10),(0,10),(-4,5),(-6,3),(-16,2),(-19,5),(-23,6)],gold)
 drum(x,282,100,3,42,pale);ball(x,252,100,2.5,bulb,9);light(x,253,110,24,'ffc577',7)
# Clock and snow globe
box(822,319,85,54,10,25,ebony,2)
ball(822,296,80,26,walnut,27,9);ring(822,296,89,24,gold,2)
ball(822,296,91,21.5,linen,21.5,1)
for i in range(12):
 a=i*tau/12;tube([(822+sin(a)*16,296+cos(a)*16,94),(822+sin(a)*19,296+cos(a)*19,94)],.94,dark)
ball(822,296,98,2,bronz)
turn(686,323,104,[(2,19),(-3,20),(-7,18),(-10,16)],gold)
ball(686,297,104,20,pinelight)
ring(686,297,125,20,trim,1)
for j in range(3):turn(686,289+j*5,123,[(0,0),(10,6+j*2)],pine[0])
ball(686,288,125,1.5,bulb)


for x in [645,728,763,863]:
 for j in range(3):box(x,321-j*6,68,25,5.9,22,pick([walnut,teal,wine,oak]),.65)
# Shelves seen at an angle
def lib(x,y,z):
 # Shelf fronts recede into the corner.
 u=(x-192)/157
 d=239-146*u+z*.62
 return (x+z*.8+5,331+(y-331)*(1.04-u*.193)-z*.05,d)
def joinery(x,y,z,w,h,t,m):
 verts=[P(*lib(x+i*w/2,y+j*h/2,z+k*t/2)) for k in [-1,1] for j in [-1,1] for i in [-1,1]]
 obj(mesh('Bookbinding',verts,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(6,2,3,7),(0,2,6,4),(1,5,7,3)],m),(0,0,0))
covers=[mat('Morocco',c,.48,tex=94) for c in ['701c18','403539','73401f','582720','303521','894a23','451a15']]
joinery(266,305,-65,158,523,8,ebony)
for x in [192,271,344]:joinery(x,302,-32,11,528,72,walnut if x!=192 else ebony)
for y in [44,56,97,180,259,341,426,505,547]:
 joinery(264,y,-32,166,12,73,walnut)
 joinery(264,y-3,3,165,1.5,2,bronz)
joinery(186,299,-32,2,526,74,ebony)
for y in [173,252,334,419,498]:
 for x in [201,281]:
  while x<328 and (x<254 or x>=281):
   w=U(5.5,9);h=U(46,69);z=U(-10,-2)
   joinery(x+w/2,y-h/2,z-11,w,h,22,pick(covers))
   for a in [3,7,h-6,h-10,h*.61]:joinery(x+w/2,y-a,z+.4,w*.83,.91,.85,faded)
   joinery(x+w/2,y-h*.64,z+.34,w*.79,h*.18,.66,pick([bronz,ebony,dark]))
   x+=w+.5
drum(191,467,283,2.7,226,bronz);drum(191,580,283,30,8,ebony)
silklamp=mat('Glowing silk','ffda91',.77,0,.3,85)
turn(191,362,283,[(-27,20),(-25,22),(24,48),(26,48)],silklamp,72,.08)
for i in range(14):
 a=.2+i*.21;tube([(191+21*cos(a),337,283+17*sin(a)),(191+47*cos(a),388,283+39*sin(a))],.53,linen)
ball(191,331,283,5,gold);light(191,385,276,30,'ffc479',18);light(191,350,326,5,'ffcf88',20)
light(380,85,570,98,'ffd59c',400,(446,368,135))
light(726,30,372,26,'ffe2ab',240,(750,288,0))
light(1106,273,-60,160,'7896cd',152,(952,442,205))
light(1029,80,375,38,'d2dbea',275,(800,354,92))
light(173,245,515,37,'ffce88',280,(182,353,22))
light(426,247,82,100,'ffb958',96)
light(967,125,136,28,'fff1bc',80,(905,183,15))
light(181,408,289,35,'ffdc94',210,(35,363,0))
def finish():exec(open(os.path.join(os.path.dirname(__file__),'render.py'),encoding='utf-8-sig').read(),globals())
if 'empty' in args:
 finish();quit()
markLayer('tree')
# Balsam boughs, built from a branch skeleton and individual tapered needles.
batches=[([],[]) for m in pine]
def blade(a,b,r,index):
 v,f=batches[index];k=len(v);a=Vector(a);b=Vector(b)
 u=(a-b).cross(Vector((.13,.91,.34))).normalized()*r
 v.extend((a-u,a+u,b));f.append((k,k+1,k+2))
def twig(a,b,size):
 line=b-a
 side=line.cross(Vector((.21,.33,1))).normalized()
 up=side.cross(line).normalized()
 col=pick([0,1,2,3]);blade(a,b,.006*size,0)
 for k in range(15):
  t=k/15;pt=a+line*t;z=k*2.4
  arm=(cos(z)*side+sin(z)*up)*(.044+.024*U(.2,1))*size*(1-t*.55)
  blade(pt,pt+arm+line*.25,.0085*size,col if k%4 else pick([1,2,4]))
def branch(a,b,size):
 v=b-a
 side=v.cross(Vector((0,0,1))).normalized()
 for k in range(9):
  t=k/9;start=a+t*v
  for sign in [1,-1]:
   end=start+v*.32+side*sign*(1-t*.5)*size*.178+Vector((0,0,U(-.04,.1)*size))
   twig(start,end,size)
 twig(a+v*.86,a+v*1.18,size)
drum(430,368,188,19,502,ebony)
for j in range(22):
 u=(j+.65)/22;y=100+468*u;radius=9+185*u**.95;count=round(10+u*23)
 for n in range(count):
  a=tau*n/count+j*2.4;r=radius*U(.85,1.16)
  x=430+sin(a)*r;d=198+cos(a)*r*.66
  root=P(430,y-34,190);end=P(x,y+U(-12,14),d);v=end-root
  for k in range(3):branch(root+v*(k*.295),root+v*((k+1)*.315),.67+u*.37)
for i in range(110):
 u=U(0,1);a=i*2.4
 branch(P(430+120*u*sin(a),535,203+u*62*cos(a)),P(430+163*u*sin(a),U(569,612),224+u*71*cos(a)),1.47)
for i in range(45):
 a=i*2.4;y=104+i*1.1
 branch(P(430,y,184),P(430+sin(a)*U(3,19),y+8,184+cos(a)*15),.54)
def garland(fn,count,size):
 for i in range(count):
  u=i/count;pt=Vector(fn(u))
  for j in range(5):
   a=j*2.4+i*.34;q=pt+Vector((14*size*cos(a),13*size*sin(a),7))
   branch(P(*pt),P(*q),size*.58)
  if i%5==1:
   for k in range(4):ball(pt.x+U(-5,5),pt.y+U(-4,4),pt.z+12,U(2.3,4.2),red)


for (v,f),m in zip(batches,pine):
 if v:obj(mesh('Fir needles',v,f,m),(0,0,0))
batches=[([],[]) for m in pine]
markLayer('back')
garland(lambda t:(555+382*t,334+23*abs(sin(t*pi*2)),158),108,1.01)
garland(lambda t:(1043+35*cos(t*tau),326+34*sin(t*tau),54),53,.53)
tube([(1043,195,46),(1043,297,46)],1.6,wine)
for (v,f),m in zip(batches,pine):
 if v:obj(mesh('Needles',v,f,m),(0,0,0))
batches.clear()
def bow(x,y,d,s=1):
 for i in [-1,1]:
  tube([(x,y,d),(x+i*s*13,y-s*7,d+2),(x+i*s*18,y-s*6,d),(x+i*s*15,y+s*3,d+3),(x,y,d)],s*3.3,silk,True)
  tube([(x,y,d),(x+i*7*s,y+7*s,d+2),(x+i*10*s,y+19*s,d)],s*3.1,silk,True)
 ball(x,y,d+3,s*5,silk)

bow(1043,103,78,1.32);bow(1043,296,76,.72)
for i in [-1,1]:
 x=1043+i*31;y=148-i*5
 tube([(1043,104,69),(x-i*8,y-22,69)],1.3,gold)
 turn(x,y,78,[(-24,1),(-22,5),(-17,5),(-16,10),(-3,14),(6,18),(9,22),(13,22),(14,20),(10,19),(-2,10)],gold,60,0,(.26,i*.37,0))
 ball(x+i*5,y+13,79,4,bronz)
 for v,r in [(8,21),(-12,12),(-9,13)]:
  turn(x,y,78,[(v-1,r),(v+1,r+.8)],trim,56,0,(.26,i*.37,0))
light(1043,135,184,15,'ffcf89',80,(1042,145,65))
markLayer('tree')
fairy=[]
for row in range(14):
 points=[]
 for i in range(76):
  a=pi*(i/75-.5);k=(row+1)/15;r=9+174*k
  x=430+r*sin(a)+U(-4,4);y=91+468*k+(.14*r)*cos(a)+14*sin(a*4+row)+5*a+U(-8,8)
  d=212+(.82*r)*cos(a)+U(-12,18)
  points.append((x,y,d))
  if i%2==0:
   beam=U(.63,1.65);ball(x,y,d+2,beam,bulb);fairy.append((round(x,2),round(y,2),round(beam,2)))
 tube(points,.35,ebony)
for i in range(225):
 u=math.sqrt(U(0,1));a=U(-1.51,1.51);r=174*u
 x=430+r*sin(a);y=111+u*435;d=234+.8*r*cos(a)
 beam=U(.7,1.54);ball(x,y,d,beam,bulb);fairy.append((round(x,2),round(y,2),round(beam,2)))
for i in range(94):
 k=math.sqrt((i+.3)/94);a=i*2.4;r=5+167*k
 x=430+sin(a)*r;y=98+444*k+U(-13,9);d=214+abs(cos(a))*.85*r
 rad=U(4.5,9.8)*(.55+.56*k)
 if i%12==0:bow(x,y,d,.63)
 else:
  m=pick([red,red,bronz,gold,trim,bronz])
  if i%3==0:turn(x,y,d,[(-rad*1.7,0),(-rad,rad*.87),(0,rad),(rad,rad*.87),(rad*1.7,0)],m,32,.14)
  else:ball(x,y,d,rad,m,rad*(1.34 if i%4==1 else 1))
  box(x,y-rad,d,rad*.6,3,3,gold,.6)
  tube([(x,y-rad,d),(x,y-rad-9,d-4)],.38,gold)
for j in range(39):
 t=(j+1)/39
 light(430+sin(j*2.4)*178*t,113+423*t,240+125*t,7.6,'ffda90',10)
for j in range(8):
 a=j*pi/4;r=21 if not j%2 else 14
 tube([(430+sin(a-.39)*6,82-cos(a-.39)*6,218),(430+sin(a)*r,82-cos(a)*r,218),(430+sin(a+.39)*6,82-cos(a+.39)*6,218)],1,bulb)
star(430,82,220,12,trim,8);ball(430,82,225,6,bulb)
light(430,83,230,29,'ffde8f',10)
markLayer('back')
for i,x in enumerate([624,694,798,875]):
 y=408+[1,14,-2,13][i]
 tube([(x+4,343,176),(x+2,365,176),(x-8,390,176),(x-6,y-6,176),(x+17,y,176)],12,wine,True)
 ball(x+16,y,177,13,wine,10)
 box(x+3,351,180,32,18,26,wool,2,(0,.12,0))
 for yy in [362,367]:turn(x+2,yy,176,[(-1,12.8),(1,12.8)],bronz)
 for j in range(5):star(x-8+j*5,372,191,2,linen,6)
# Twisted peppermint sticks
for side in [-1,1]:
 x=756+side*136
 pts=[(x,547-j,171) for j in range(54)]+[(x+side*15*(1-cos(j*pi/50)),494-15*sin(j*pi/50),171) for j in range(51)]
 tube(pts,5,wool)
 for k in [0,pi]:
  strand=[]
  for j,(x,y,d) in enumerate(pts):
   a=max(j-54,0)*pi/50;phi=j*.51+k
   strand.append((x+4.8*sin(phi)*cos(a),y+4.8*sin(phi)*side*sin(a),d+3.7*cos(phi)))
  tube(strand,1.6,red)
 bow(756+side*136,525,188,.79)
markLayer('front')
exec(open(os.path.join(os.path.dirname(__file__),'furniture.py'),encoding='utf-8-sig').read(),globals())
for a in [(223,77,62,432,wine,bronz,.22),(307,94,81,469,teal,gold,-.47),(392,64,47,393,wine,gold,.13),(460,69,60,436,ebony,trim,-.19),(529,46,59,409,teal,gold,.32),(628,70,84,356,walnut,silk,-.38),(854,62,58,308,linen,silk,.17),(1213,85,62,441,wine,gold,-.31),(353,64,48,348,teal,gold,.36),(1179,70,73,363,teal,gold,.11),(842,39,37,414,linen,silk,-.28),(1022,55,72,222,wine,gold,-.23),(560,42,79,408,ebony,gold,-.34),(426,51,56,371,ebony,gold,.27),(1176,51,43,492,teal,trim,.38)]:wrapped(*a)
# Plaque stand
box(502,552,382,117,121,5,ebony,2)
frame(502,552,386,112,116,bronz,2)
for x in [461,542]:
 tube([(x,595,381),(x,672,380)],4,ebony)
# A snowman in wool and a stuffed bear
fur=mat('Cinnamon fur','ba7044',.78,tex=96)
button=mat('Polished bead','181217',.19,.16)
glint=mat('Catchlight','fff6db',.28,0,1.75)
stitch=mat('Espresso thread','311813',.6)
carrot=mat('Carrot','f17b25',.53,tex=55)
def surface_depth(x,y,d,w,h,t,u,v):
 # Nearest intersection of the pixel ray with an axis-aligned ellipsoid.
 # z is the distance toward the camera, in local units at the toy's centre.
 a=(x+u-640)/1100;b=(y+v-360)/1100
 A=(a/w)**2+(b/h)**2+1/t**2
 B=u*a/(w*w)+v*b/(h*h)
 C=(u/w)**2+(v/h)**2-1
 return d+S(d)*(B+math.sqrt(B*B-A*C))/A
def toy(x,y,d,bear):
 m=fur if bear else wool
 for i in [-1,1]:
  if bear:
   ball(x+i*29,y-25,d-5,15,m);ball(x+i*29,y-25,d+5,9,oak)
  ball(x+i*31,y+45,d,14,m,25,15,(0,i*-.35,0));ball(x+i*21,y+76,d+13,18,m,14)
  if bear:ball(x+i*21,y+76,d+26,11,oak,8,4)
 ball(x,y+51,d,34,m,39)
 ball(x,y,d,38,m,34)
 def head(u,v):return surface_depth(x,y,d,38,34,38,u,v)
 for side in [-1,1]:
  u=side*15;v=-4
  z=head(u,v)+.92
  ball(x+u,y+v,z,3.85,button,3.95,3.55)
  ball(x+u-.95,y+v-1.26,z+2.46,1.03,glint)
 if bear:
  # The seam follows the muzzle, independent of which side of the room it sits on.
  md=head(0,10)+2.1
  ball(x,y+10,md,16,pale,11,9)
  def seam(u,v):return (x+u,y+v,surface_depth(x,y+10,md,16,11,9,u,v-10)+.43)
  ball(x,y+6,seam(0,6)[2]+.3,5.9,button,3.95,3.6)
  tube([seam(0,v) for v in range(7,13)],.84,stitch)
  for side in [-1,1]:
   pts=[seam(side*u,12+2.33*sin(u*pi/8)-.09*u) for u in range(9)]
   tube(pts,.87,stitch,True);ball(*pts[-1],.85,stitch)
  bow(x,y+32,d+40,1.14)
 else:
  # Tapered carrot pointing a little to the right. Seven separate coal beads.
  ball(x,y+3,head(0,3),4.25,carrot,4,3)
  turn(x,y+3,head(0,3)+.1,[(0,4.05),(2,4),(6,2.94),(11,1.48),(12.5,.77),(12.9,0)],carrot,32,0,(-1.56,.38,0))
  for i in range(-3,4):
   u=4.45*i;v=16.5-.67*i*i
   ball(x+u,y+v,head(u,v)+.58,1.52,button,1.48,1.36)
  drum(x,y-27,d,41,6,dark);drum(x,y-44,d,25,32,dark);drum(x,y-36,d,25.3,8,silk)
  drum(x,y+28,d,32,11,wine)
  box(x+12,y+44,d+28,12,41,6,wine,2)
  for i in range(3):
   v=43+12*i
   ball(x-5,y+v,surface_depth(x,y+51,d,34,39,34,-5,v-51)+.6,3,button)

for i in range(9):box(450+i*13,494,390,4,4,3,bulb)
chaise()
def seated(x,y,d,bear,scale,tilt):
 # Pose the entire mesh assembly, including stitched seams, about its head.
 curves.clear()
 start=len(L.objects)
 toy(x,y,d,bear)
 from mathutils import Matrix
 center=P(x,y,d)
 matrix=Matrix.Translation(center) @ Matrix.Rotation(tilt,4,'Y') @ Matrix.Scale(scale,4) @ Matrix.Translation(-center)
 bpy.context.view_layer.update()
 for ob in list(L.objects)[start:]:ob.matrix_world=matrix @ ob.matrix_world
 curves.clear()
seated(222,514,337,False,.71,-.17);seated(1101,545,264,True,.97,.095)
# Plush lion
for k in range(18):
 a=k*tau/18
 ball(133+25*cos(a),610+25*sin(a),355,8,walnut,13,11,(0,a,0))
ball(133,644,352,26,fur,31);ball(133,613,358,23,fur)
for i in [-1,1]:
 ball(133+9*i,608,376,2,dark);ball(133+19*i,666,371,11,fur,9)
ball(133,620,375,10,linen,7);ball(133,616,381,4,dark)
# Tufts along the small plush lion's mane
for j in range(33):
 a=j*tau/33
 ball(133+27*cos(a),610+28*sin(a),365,4.7,walnut if j%2 else fur,9,6,(0,pi/2-a,0))
# A red cushion on the floor, Santa's belt and cap
ball(748,612,245,65,wine,16,40)
ring(748,614,275,64,bronz,.78,14)
ball(742,591,246,39,red,30,26);turn(742,585,246,[(-28,4),(-21,20),(4,40),(9,39)],wine)
ball(706,591,270,12,wool);box(742,591,270,76,7,6,dark,2);frame(742,591,275,13,10,bronz,2)
ball(741,607,271,46,linen,7,11)
coffeeTable()
light(1068,490,394,3.8,'ffc387',67,(1097,548,262))
light(965,490,468,12,'ffdc9d',93,(977,590,396))
light(606,381,363,6,'ffe0b6',105,(617,454,98))
light(182,527,448,9,'ffe0bb',95,(235,532,275))
light(392,412,500,44,'fff1c2',250,(420,481,317))
# Accent lighting
# A small holiday guard on the tea table
x=1014;y=556;d=375
for side in [-1,1]:
 drum(x+side*5,y+27,d,3.5,21,dark)
 ball(x+side*5,y+39,d+3,4,ebony,3,6)
 drum(x+side*11,y+8,d,3,16,wine)
 ball(x+side*11,y+16,d,3,bronz)
 ball(x+side*11,y,d,4,gold,3)
drum(x,y+8,d,9,20,wine)
drum(x,y+14,d,9.4,4,ebony)
for h in [3,7,11]:box(x,y+h,d+7,12,.9,1,bronz)
ball(x,y-9,d,10,linen,11)
for side in [-1,1]:
 ball(x+side*4,y-11,d+7,1,dark)
 ball(x+side*3,y-5,d+8,4,ebony,1.6,2)
drum(x,y-23,d,11,13,dark);drum(x,y-18,d,12,1.4,bronz)
star(x,y-23,d+8,3.5,trim)
light(537,497,432,11,'ffbf7e',45)
light(1030,521,420,4,'ffd898',67)
light(862,190,160,13,'ffd592',38,(870,202,0))
light(727,551,226,17,'ffad53',26)
light(783,557,199,63,'ffc579',17)
light(771,404,177,6,'ffbb75',95,(755,559,169))
light(952,432,189,12,'9eb9ef',125,(1012,567,391))
light(439,260,379,26,'ffdfa5',160,(348,365,277))
with open(os.path.join(out,'bulbs.json'),'w') as f:json.dump(fairy,f)
finish()
