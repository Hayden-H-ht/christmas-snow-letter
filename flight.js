// Window coordinates follow the filmed close-up. The rim, curtains and wreath sit in front.

const nightBase=document.createElement('canvas')
const ribbons=[]
function makeSky(){
 const g=nightBase.getContext('2d')
 nightBase.width=876;nightBase.height=1280;g.scale(2,2)
 const grad=g.createLinearGradient(0,0,0,640)
 for(const [k,color] of [[0,'#101b45'],[.24,'#0c3454'],[.52,'#08193a'],[.82,'#0e1f3a'],[1,'#29445b']])grad.addColorStop(k,color)
 g.fillStyle=grad;g.fillRect(0,0,438,640)
 for(let layer=0;layer<3;layer++){
  for(let x=-9;x<460;x+=3+R()*4){
   const y=540+layer*40+Math.sin(x*.016)*42-R()*45,r=R()*11+3
   g.fillStyle=['#122745','#091a33','#050e1d'][layer]
   g.beginPath();g.moveTo(x,y-r*5)
   for(let i=1;i<6;i++){g.lineTo(x+r*i/5,y+r*(i-5));g.lineTo(x+r*i/9,y+r*(i-5))}
   g.lineTo(x+r,660);g.lineTo(x-r,660)
   for(let i=5;i>=1;i--){g.lineTo(x-r*i/9,y+r*(i-5));g.lineTo(x-r*i/5,y+r*(i-5))}
   g.fill()
  }
 }
 for(const color of ['24,134,228','20,232,194']){
   const s=document.createElement('canvas');s.width=4;s.height=512
   const ctx=s.getContext('2d'),fill=ctx.createLinearGradient(0,0,0,512)
   for(let [y,a] of [[0,0],[.25,.03],[.54,.16],[.8,.44],[.87,.73],[.883,.82],[.898,.64],[.925,.22],[1,0]])
    fill.addColorStop(y,'rgba('+color+','+a+')')
   ctx.fillStyle=fill;ctx.fillRect(0,0,4,512);ribbons.push(s)
 }
}
makeSky()
function polarLights(g,t){
 g.save();g.globalCompositeOperation='screen'
 for(let l=0;l<2;l++){
   let u=t*(l?-.33:.21)+l*1.9
   for(let x=0;x<438;x+=1){
     let f=x*.014+u,h=214+36*Math.sin(f*.7+u)+19*Math.sin(f*3)
     let y=147+l*59+61*Math.cos(f)+26*Math.sin(1.72*f+u*.23)+13*Math.cos(2.94*f)
     g.globalAlpha=(l?.81:.74)*(.8+.08*Math.sin(f*19)+.026*Math.sin(x*1.98)+.09*Math.cos(f*5))
     g.drawImage(ribbons[l],x,y-h*.89,1,h)
   }
 }
 g.restore()
}
const shapeCache=new Map()
function path(g,d,fill,stroke,line=1){
 let p=shapeCache.get(d)
 if(!p){p=new Path2D(d);if(shapeCache.size<160)shapeCache.set(d,p)}
 if(fill){g.fillStyle=fill;g.fill(p)}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=line;g.stroke(p)}
}
function dot(g,x,y,r,color){
 g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()
}
function beam(g,x,y,r,alpha){
 g.save();g.translate(x,y);g.scale(r,r)
 sparkle(g,0,0,2,alpha*.74,gold);g.globalAlpha=alpha
 path(g,'M0 -1 Q.06 -.11 .7 0 Q.06 .09 0 1 Q-.06 .09 -.7 0 Q-.06 -.1 0 -1','#fff9ca')
 g.restore()
}
const cream='#fff3d3',trim='#ffcf65',red='#c32222',maroon='#681118'
function deer(g,x,y,angle,phase,leader){
 g.save();g.translate(x,y);g.rotate(angle)
 const s=Math.sin(phase)
 const leg=(front,side)=>{
   g.save()
   const reach=Math.sin(phase+side*.92+(front?0:2.55))
   g.translate(front?11:-15,2)
   g.rotate((front?-.46:.63)+reach*.86)
   const fur=side?'#452028':'#874029'
   path(g,'M-4 0Q-6 6 -2 14L1 14Q5 7 4 1Z',fur)
   g.translate(0,12);g.rotate((front?1:-1)*(.48+.67*(1-Math.cos(phase+side))))
   path(g,'M-1.9 0 Q-1 5 -.9 13L1 13 2 0Z',fur);path(g,'M-1.2 11L-2 15L2.6 14Q3 12 1 11Z','#241623',trim,.45)
   g.restore()
 }
 leg(true,1);leg(false,1)
 g.save();g.translate(-20,-4);g.rotate(.26*s)
 path(g,'M1 -2Q-9 -11 -13 -7Q-11 0 0 3Z',cream,'#683524',.8);g.restore()
 let coat=g.createLinearGradient(0,-12,0,10);coat.addColorStop(0,'#e8a050');coat.addColorStop(.55,'#a85826');coat.addColorStop(1,'#60321f')
 path(g,'M-23 -3C-21 -13 -6 -9 2 -9C9 -9 12 -12 16 -20L24 -14C20 -8 22 1 16 7C9 12 -3 7 -10 7C-21 11 -26 5 -23 -3Z',coat,'#552422',1)
 path(g,'M-22 -5C-17 -12 -6 -8 3 -9Q12 -10 16 -19',null,'#ffd285',1.15)
 path(g,'M23 -15Q18 -10 16 -6L14 2 18 1 16 6Q24 2 23 -15',cream)
 leg(true,0);leg(false,0)
 path(g,'M-4 -8Q-6 -1 -4 8 M8 -10Q6 1 13 8',null,maroon,3)
 path(g,'M-3 -8Q-4 -2 -2 7 M9 -10Q8 1 14 8',null,trim,.9)
 path(g,'M-22 0Q-8 3 12 -3',null,trim,1.3)
 g.save();g.translate(20,-17);g.rotate(-.09+.07*s)
 for(let side of [0,1]){
   g.save();g.translate(side*4,0);g.rotate(side*.28)
   path(g,'M-3 -3Q-14 -12 -11 -22 M-10 -13Q-18 -14 -19 -19 M-11 -17L-6 -23 M-7 -9L-4 -15',null,side?'#e7a348':'#ffe394',1.85)
   g.restore()
 }
 path(g,'M-3 -3 Q-9 -11 -14 -6 Q-11 0 -4 0','#ad6639',trim,.7)
 path(g,'M-6 0Q-5 -8 3 -7Q7 -7 9 -3L16 -1Q20 7 9 6L1 6 -4 10Z','#be6c31','#542018',.9)
 path(g,'M6 2Q9 6 16 2Q15 8 5 6Z',cream);dot(g,4,-2,1.55,'#211011');dot(g,4.4,-2.55,.5,'white')
 dot(g,16,0,2.6,leader?'#ff3421':'#33151b')
 if(leader){g.save();g.globalCompositeOperation='lighter';sparkle(g,16,0,9,.55,pearl);g.restore();dot(g,16,-.5,1.15,'#ffdf97')}
 path(g,'M-8 3 L2 10',null,red,4);path(g,'M-8 4 L2 11',null,trim,1)
 dot(g,1,11,2.3,trim);dot(g,1.4,10.6,.8,'white')
 g.restore();g.restore()
}
function santa(g,x,y,angle,t){
 g.save();g.translate(x,y);g.rotate(angle)
 // Golden runners, lacquered carriage, gifts and rider.
 path(g,'M-50 25 L39 25 C64 25 68 6 56 5 Q47 4 49 12 M-28 12L-34 24 M27 12L33 25',null,'#894019',4)
 path(g,'M-50 24 L39 24 C64 24 68 5 56 4 Q47 3 49 11 M-28 12L-34 24 M27 12L33 24',null,trim,2.4)
 path(g,'M-47 -6Q-53 -23 -43 -31L-45 -40L-37 -38L-31 -43L-30 -34Q-15 -32 -13 -6Z','#803a22',trim,1)
 path(g,'M-43 -33L-32 -35',null,trim,2)
 for(let i=0;i<3;i++){
   g.save();g.translate(-41+i*11,-16-(i%2)*7);g.rotate((i-1)*.29)
   g.fillStyle=['#197058','#bb2723','#176054'][i];g.fillRect(-7,-8,14,16)
   path(g,'M0 8V-9M-7 -4H7 M0 -8Q-8 -15 -4 -16Q0 -16 0 -8Q7 -17 7 -13Q7 -9 0 -8',null,trim,1.6);g.restore()
 }
 g.save();g.translate(4,-13);g.rotate(Math.sin(t*3)*.033)
 const velvet=g.createLinearGradient(-17,0,18,0);velvet.addColorStop(0,'#88132a');velvet.addColorStop(.56,'#e42b2b');velvet.addColorStop(1,'#fc5940')
 path(g,'M-11 -12 Q-27 -2 -19 19H19Q21 0 12 -11Z',velvet,maroon,1)
 path(g,'M-19 12H19',null,'#321621',5);g.fillStyle=trim;g.fillRect(7,9,6,6)
 g.save();g.translate(-11,-4);g.rotate(.29*Math.sin(t*6))
 path(g,'M0 0Q-8 1 -13 -11',null,maroon,9)
 path(g,'M-16 -8L-10 -12',null,cream,4)
 path(g,'M-15 -10Q-25 -18 -18 -21Q-14 -21 -13 -15Q-11 -19 -10 -15L-11 -12Z','#296451',trim,.8)
 g.restore()
 path(g,'M7 -7Q19 4 27 0',null,red,9);path(g,'M22 -3L22 4',null,cream,4);dot(g,28,0,4,'#255745')
 g.save();g.translate(1,-19);g.rotate(.045*Math.sin(t*4))
 const cheeks=g.createRadialGradient(2,-2,1,4,0,12);cheeks.addColorStop(0,'#ffe1a0');cheeks.addColorStop(1,'#ef9866');dot(g,1,0,11,cheeks)
 path(g,'M-9 -1 C-13 4 -11 13 -6 12 C-4 20 9 16 10 20 C17 13 18 5 12 3 Q8 5 5 1 Q-5 5 -5 -2Z',cream,'#e8bb83',.65)
 path(g,'M4 6Q7 9 10 6',null,'#96392c',1);path(g,'M2 -3Q5 -5 7 -4',null,cream,1.5);dot(g,5,-1,1.3,'#351026');dot(g,10,1,2.9,'#ec7049')
 path(g,'M-12 -5Q-8 -18 -21 -9Q-10 -25 0 -18Q9 -16 11 -6Z',velvet,maroon,.8)
 path(g,'M-11 -5Q-2 -10 11 -5',null,cream,5);dot(g,-21,-9,3.6,cream)
 g.restore();g.restore()
 const enamel=g.createLinearGradient(0,-20,0,20)
 enamel.addColorStop(0,'#ff573b');enamel.addColorStop(.45,'#c31e1e');enamel.addColorStop(1,'#6c0712')
 path(g,'M-55 -22Q-64 -16 -47 -13L-37 10Q-33 16 -18 16H26Q41 16 44 1Q43 -11 52 -10Q59 -10 58 -4L54 -2Q50 -12 39 -2Q33 2 19 2H-10Q-28 2 -37 -14Q-46 -27 -55 -22Z',enamel,trim,2)
 path(g,'M-44 -10 Q-34 13 -6 12 L28 12 Q36 11 39 3 M-32 -6Q-18 6 1 6',null,'#ffa940',1.1)
 path(g,'M-52 -16Q-41 -16 -43 -7 M44 -4Q35 11 32 4',null,cream,1.15)
 for(let x of [-21,-10,22,33])dot(g,x,8,1.15,trim);beam(g,8,8,7,1)
 g.restore()
}
function flight(g,t){
 const p=clamp((t-.58)/9.75)
 const x=-240+840*(p+.078*Math.sin(TAU*p))
 const height=X=>98-.087*X-16*Math.sin(X*.012+.06)
 const tangent=X=>Math.atan(-.087-.192*Math.cos(X*.012+.06))
 const sx=x-29,sy=height(sx)+2.5*Math.sin(t*3.1)
 g.save();g.globalCompositeOperation='screen';sparkle(g,sx,sy,85,.22,gold);g.restore()
 g.save();g.lineCap='round';g.lineJoin='round'
 g.save();g.globalCompositeOperation='lighter'
 for(let i=0;i<195;i++){
  const f=snowflakes[i],u=(f.x+t*.87)%1,px=sx-35-u*215
  const py=height(px)+16+Math.sin(u*9+t*3)*u*16+(f.y-.5)*(5+46*u)+u*u*23
  const a=(1-u)*(.5+.5*f.z)
  sparkle(g,px,py,1+3*f.z,a,gold)
  if(i%9===0)beam(g,px,py,2+f.z*4,a)
 }
 g.restore()
 let rx=sx+30,ry=sy-12
 for(let i=0;i<2;i++){
  const dx=x+74+i*86,phase=t*7.5+i*1.4,dy=height(dx)+3.5*Math.sin(phase)
  g.beginPath();g.moveTo(rx,ry);g.quadraticCurveTo((rx+dx)*.5,dy+6+Math.sin(phase)*3,dx+13,dy-4)
  g.lineWidth=2;g.strokeStyle='#6b241d';g.stroke();g.lineWidth=.95;g.strokeStyle=trim;g.stroke()
  deer(g,dx,dy,tangent(dx)+Math.sin(phase+.5)*.09,phase,i===1)
  rx=dx+11;ry=dy-5
 }
 santa(g,sx,sy,tangent(sx)*.54+.044*Math.sin(t*3.1),t)
 g.restore()
}

const bells=[[.5,987],[.69,1319],[1.22,1568],[2.84,1175],[3.05,1568],[4.23,1319],[4.52,1568],[4.83,1976],[6.04,1175],[6.29,1568],[7.73,987],[7.95,1319],[8.25,1568]]
function nightSky(now,dt){
 const g=outside,t=now*.001,fly=view==='flight',age=t-sleighAt
 const dpr=clamp(Math.ceil(scale*devicePixelRatio*.55),data.quality===2?2:1,[2,3,5][data.quality])
 if(g.canvas.width!==438*dpr){g.canvas.width=438*dpr;g.canvas.height=896*dpr}
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,438,896);g.save();g.translate(0,256)
 g.fillStyle='#101b45';g.fillRect(0,-256,438,257)
 const haze=g.createRadialGradient(90,-146,10,90,-146,146)
 haze.addColorStop(0,'#325793');haze.addColorStop(1,'#101b45')
 g.fillStyle=haze;g.fillRect(0,-256,438,256)
 g.drawImage(nightBase,0,0,438,640)
 if(data.aurora)polarLights(g,t)
 for(let i=0;i<200;i++){
  const f=snowflakes[i]
  sparkle(g,f.x*438,f.y*734-248,.6+f.z*1.65,.4+.28*Math.cos(f.a+1.7*t),dust)
 }
 if(fly){
   g.globalAlpha=1;flight(g,age)
   while(flightBell<bells.length&&age>=bells[flightBell][0]){
    const [when,freq]=bells[flightBell++]
    if(age-when<.15&&(musicOn||data.crackle))chime(freq,.054,1.2)
   }
 }else{
   g.save();g.translate(0,-250);g.scale(.84,.85)
   g.globalCompositeOperation='lighter'
   for(const p of fireworks){
     p.life+=dt;let v=p.life,a=clamp(1-Math.pow(v/p.end,1.45)),k=1-Math.exp(-v*2.2)
     let x=p.x+p.vx*k,y=p.y+p.vy*k+v*v*57
     g.strokeStyle=p.color;g.lineCap='round';g.lineWidth=3*a+1;g.globalAlpha=a*.94;g.beginPath();g.moveTo(x,y);g.lineTo(x-p.vx*(1-k)*.17,y-p.vy*(1-k)*.17-10*v);g.stroke()
     sparkle(g,x,y,14,a*.57,pearl)
   }
   fireworks=fireworks.filter(p=>p.life<p.end)
   g.restore()
 }
 if(data.snow)for(let i=0;i<154;i++){
   const p=snowflakes[i]
   const x=(p.x*460+Math.cos(t+p.y*6)*11)%460,y=(p.y*954+t*(13+p.z*28))%948-270
   sparkle(g,x,y,p.s*1.8,.38,dust);g.globalAlpha=.72;dot(g,x,y,p.s*.46,cream)
 }
 g.restore()
 if(fly&&age>10.8)focus('all')
}

