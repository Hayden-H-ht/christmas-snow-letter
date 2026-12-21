"""Furniture in local coordinates. A board, ribbon and all trim share one world rotation."""
class Local:
 def __init__(self,x,y,d,yaw):
  self.s=S(d);self.d=d;self.x=x;self.y=y;self.a=yaw
 def project(self,x,y,z):
  # x runs along the table, y into the room and z upward
  a=self.a
  d=self.d-self.s*(x*sin(a)+y*cos(a))
  k=self.s/S(d)
  return (640+k*(self.x-640+x*cos(a)-y*sin(a)),360+k*(self.y-360-z),d)
 def block(self,x,y,z,w,t,h,m,b=.55):
  X,Y,D=self.project(x,y,z);k=self.s/S(D)
  return box(X,Y,D,w*k,h*k,t*k,m,b,(0,0,self.a))
 def wire(self,points,r,m,smooth=True,loop=False):
  tube([self.project(*p) for p in points],r,m,smooth,loop)
 def leg(self,x,y,z,profile,m):
  X,Y,D=self.project(x,y,z);k=self.s/S(D)
  return turn(X,Y,D,[(a*k,b*k) for a,b in profile],m,40)
def wrapped(x,w,h,d,m,rib,angle):
 base=360+208/S(d)
 p=Local(x,base,d,angle);l=w*.83
 p.block(0,0,h*.49,w,l,h*.98,m,1.1)
 p.block(0,0,h*.91,w+2,l+2,h*.18,m,1)
 for sign in [-1,1]:
  p.block(sign*(w*.5+.2),0,h*.41,1,w*.11,h*.82,rib)
  p.block(0,sign*(l*.5+.2),h*.41,w*.11,1,h*.82,rib)
  p.block(sign*(w*.5+1.2),0,h*.91,1,w*.115,h*.18,rib)
  p.block(0,sign*(l*.5+1.2),h*.91,w*.115,1,h*.18,rib)
  for dx in [-1,1]:
   p.block(w*.043*dx,sign*(l*.5+.84),h*.41,.68,.45,h*.82,trim,.09)
  p.wire([(0,0,h+1),(w*.16*sign,1,h+w*.14),(w*.245*sign,0,h+w*.11),(w*.19*sign,-2,h+3),(0,0,h+1)],max(1.4,w*.029),rib)
  p.wire([(0,0,h+1),(w*.11*sign,-w*.09,h+2),(w*.16*sign,-w*.24,h+1.5)],1.65,rib)
 if m in (wine,linen,teal):
  for j in [-3,-2,-1,1,2,3]:
   u=j*w*.13
   for a,r,cloth in [(0,1.4,ebony),(1.7,.45,bronz)]:
    p.block(u+a,0,h+.16,r,l+1,.3,cloth,.1)
    p.block(u+a,-l/2-.14,h*.41,r,.4,h*.81,cloth,.1)
    p.block(u+a,-l/2-1.14,h*.91,r,.4,h*.18,cloth,.1)
  for j in [-2,-1,0,1,2]:
   p.block(0,-l/2-.3,h*(.44+j*.16),w,.4,1.3,ebony,.1)
   p.block(0,l*j*.15,h+.29,w,.94,.4,bronz,.1)
 p.block(0,0,h+.4,w*.115,l+2,1.1,rib)
 p.block(0,0,h+.65,w+2,w*.115,1.1,rib)
 ball(*p.project(0,0,h+3),w*.052,rib)
def coffeeTable():
 # Near left corner toward the camera, so the books, apron and lower shelf read in depth.
 p=Local(996,608,404,.34)
 p.block(0,0,-5,283,123,10,walnut,2)
 p.block(0,0,-11,280,120,3,bronz)
 p.block(0,0,-15,273,114,6,ebony,1.3)
 p.block(0,0,-78,258,102,8,walnut,1.3)
 p.block(0,0,-74,254,98,1,bronz)
 p.block(0,0,-73.3,251,95,1,ebony)
 for sign in [-1,1]:
  p.block(0,sign*52,-24,248,5,17,ebony)
  p.block(sign*122,0,-24,5,103,17,ebony)
  p.block(0,sign*55,-27,246,1,1,bronz)
  for sy in [-1,1]:
   p.leg(121*sign,51*sy,-14,[(0,8),(10,9),(14,5),(20,7),(43,4),(53,6),(60,9),(68,8),(76,5),(82,7)],ebony)
   for z in [27,68,83]:p.leg(121*sign,51*sy,-z,[(0,7.5),(2,7.5)],bronz)
 for i in range(3):
  z=6+i*9
  p.block(66,3,z,65,40,6.5,linen)
  for j in [-1,1]:p.block(66,3,z+j*3.6,67,42,1.6,[wine,teal,walnut][i])
  p.block(33,3,z,4,42,8,[wine,teal,walnut][i])
 for i in range(2):
  p.block(72,8,30+i*2,39,25,1.1,pale)
 # Little brass carousel, inlaid feet and canopy
 x,y,d=p.project(-96,13,1)
 turn(x,y,d,[(-9,20),(-7,24),(-4,25),(0,25)],ebony)
 turn(x,y,d,[(-7,24),(-5,24)],bronz)
 for i in range(5):
  a=i*tau/5;u=x+14*cos(a);v=y-27+3*sin(a)
  drum(u,v,d+12*sin(a),1,41,bronz)
  ball(u,v+3,d+12*sin(a),5,linen,3)
  ball(u+4,v-1,d+12*sin(a),2.5,pale,4)
 turn(x,y-49,d,[(-16,1),(-1,25),(4,25)],teal,24,.085)
 turn(x,y-49,d,[(3,25),(5,25)],bronz)
 ball(x,y-67,d,3,gold)
 # Mug and gingerbread cookies
 x,y,d=p.project(-39,4,1)
 turn(x,y,d,[(-32,22),(-30,23),(-7,19),(0,16),(0,0)],wine)
 drum(x,y-31,d,21,1,ebony);turn(x,y-32,d,[(-1,22),(1,22)],trim)
 ring(x-24,y-17,d,10,wine,3,12);star(x,y-17,d+14,7,trim,6)
 for j in range(6):ball(x+U(-12,12),y-33+U(-4,1),d+U(-7,7),U(3,5),wool,4)
 x,y,d=p.project(6,-29,1)
 turn(x,y,d,[(-4,23),(-2,23),(0,16),(0,0)],pale)
 drum(x,y-3,d,21,1,pale)
 for i in [-1,0,1]:
  xx=x+i*10;yy=y-6-(1-abs(i))*3
  drum(xx,yy,d,7,3,oak)
  for a in range(4):ball(xx+3.5*cos(a*1.8),yy-1.8+sin(a*1.8),d,1,ebony)
def chaise():
 p=Local(247,565,302,-.32)
 p.block(0,0,-6,193,75,12,ebony,3)
 p.block(0,0,4,196,77,13,wine,5)
 for i in range(-9,10):
  x=10*i
  p.block(x,0,10.7,3.4,74,.5,teal)
  p.block(x+2.5,0,10.8,.7,74,.65,bronz)
 for i in range(-3,4):
  p.block(0,10*i,10.95,193,2.4,.5,ebony)
  p.block(0,10*i+2,11,193,.55,.5,bronz)
 for side in [-1,1]:
  for sg in [-1,1]:
   p.leg(82*side,29*sg,-9,[(0,7),(8,5),(18,8),(32,4),(60,3),(69,6)],ebony)
  p.wire([(-83,side*37,-6),(-101,side*37,5),(-127,side*37,36),(-140,side*37,48)],4,walnut)
 # Sloping tartan headrest
 for i in range(12):
  p.block(-92-3.6*i,0,9+3*i,5,72,5,teal if i%3==1 else wine)
 for i in range(-3,4):p.wire([(-93,10*i,13),(-133,10*i,47)],1.4,ebony,False)
 p.wire([(-122,-29,45),(-122,29,45)],11,linen,False)
 # A soft folded cashmere blanket draped over the seat edge
 v=[];f=[]
 for j in range(48):
  t=j/47
  for i in range(81):
   q=i/80;u=-57+97*q
   fold=2.4*sin(q*32+.6*sin(4*t))+.97*cos(q*59)
   y=-13-27*sin(min(1,t*2.9)*pi*.5)+fold
   z=13+fold*.6-54*max(0,t-.19)**1.35*1.38
   v.append(P(*p.project(u,y,z)));k=len(v)-1
   if i*j:f.append((k-82,k-81,k,k-1))
 obj(mesh('Cashmere',v,f,linen,True),(0,0,0))
 for j in [43,45]:p.wire([(-57+97*i/80,-40.7+2.4*sin(i/80*32+.6*sin(4*j/47))+.97*cos(i/80*59),13-54*(j/47-.19)**1.35*1.38) for i in range(81)],.86,wine)

