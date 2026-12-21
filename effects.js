const R=Math.random,TAU=Math.PI*2
const snowCanvas=$('#snow'), outside=$('#outside').getContext('2d'), lights=$('#lights').getContext('2d')
const sphere=(a,b,c)=>{const s=document.createElement('canvas');s.width=s.height=80;let g=s.getContext('2d'),grad=g.createRadialGradient(40,40,0,40,40,40);grad.addColorStop(0,a);grad.addColorStop(.18,b);grad.addColorStop(1,c);g.fillStyle=grad;g.fillRect(0,0,80,80);return s}
const gold=sphere('#fffbd6','#ffbe4880','#ff9b2200'),pearl=sphere('#fffbfc','#ffd8f788','#e86cb000'),dust=sphere('#fff8ef','#fff6e6b3','#ffefd100')
function initFX(){
 snowflakes=Array.from({length:340},()=>({x:R(),y:R(),z:R(),s:1+R()*2.1,a:R()*TAU}))
 bulbs=treeLEDs.map(([x,y,r])=>({x:x-118,y,phase:R()*7,power:R(),size:4+r*7.5}))
}
function sparkle(g,x,y,r,a,s=gold){
 if(a<=0)return
 g.globalAlpha=clamp(a);g.drawImage(s,x-r,y-r,r*2,r*2)
}
function drawSnow(now,delta){
 let g=snowCanvas.getContext('2d'),w=innerWidth,h=innerHeight,dpr=sceneDpr(w,h)
 if(snowCanvas.width!==Math.round(w*dpr)||snowCanvas.height!==Math.round(h*dpr)){
   snowCanvas.width=Math.round(w*dpr);snowCanvas.height=Math.round(h*dpr)
 }
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h)
 if(!data.snow&&scene==='room')return
 const n=Math.min(snowflakes.length,Math.floor(w*h/13400)+28)*(scene==='room'?1:.73)*(data.quality===0?.7:1)
 g.fillStyle='#fff7ec'
 for(let i=0;i<n;i++){
  let f=snowflakes[i]
  f.y=(f.y+delta*(10+f.z*32)/h)%1
  let a=f.a+now*.00052, x=f.x*(w+64)-32+Math.sin(a)*19, y=f.y*(h+36)-18, r=f.s*(.2+.8*f.z)*Math.min(1.24,h/800+.24)
  let op=(.4+.5*f.z)*(.72+.28*Math.cos(a*4))
  sparkle(g,x,y,r*4,op*.48,dust)
  g.globalAlpha=op;g.beginPath();g.arc(x,y,r*.76,0,TAU);g.fill()
 }
}
function treeLights(t){
 const g=lights,time=t*.001,intensity=data.light,magic=clamp((magicUntil-t)/850)
 const density=clamp(Math.ceil(scale*devicePixelRatio),data.quality===2?2:1,[1,2,3][data.quality])
 if(g.canvas.width!==608*density){g.canvas.width=608*density;g.canvas.height=630*density}
 g.setTransform(density,0,0,density,0,0);g.clearRect(0,0,608,630);g.globalCompositeOperation='lighter'
 let color=data.warm?gold:pearl
 sparkle(g,312,82,85,.87+.19*Math.sin(time*3.6),color)

 for(let i=0;i<bulbs.length;i++){
  let p=bulbs[i]
  const a=data.shimmer?Math.pow(.5+.5*Math.sin(p.phase+p.y*.021+time*(1.26+p.power*3)),3):.3
  let pulse=magic*clamp(1-Math.abs(p.y-560*((time*.58)%1))*.009)
  let brightness=intensity*(.22+a*.78)+pulse*.43
  sparkle(g,p.x,p.y,p.size,brightness*.86,color)
  if(p.size>10) sparkle(g,p.x,p.y,2.6,brightness*1.3,dust)
 }
 // A fine helix of travelling lights around the needles.
 if(data.shimmer&&intensity){
  for(let i=0;i<240;i++){
   let u=i/240,theta=u*TAU*4.26-time*.49,r=9+203*u
   let alpha=clamp(.24+Math.sin(theta)*1.28)
   if(alpha>0){
    let x=312+r*Math.cos(theta),y=97+427*u+34*u*Math.sin(theta)
    sparkle(g,x,y,5.1+2.1*Math.cos(i*31.7),alpha*intensity*(.65+.32*Math.sin(time*4+i*7)),color)
   }
  }
 }
 if(magic){
  for(let j=0;j<900;j++){
   let u=(j/900+time*.18)%1,angle=u*TAU*4.62-time*1.43
   sparkle(g,312+u*220*Math.cos(angle)+R()*5,85+450*u+42*u*Math.sin(angle)+R()*6,2.3+R()*4,magic*(.25+.75*Math.cos(angle)**2),color)
  }
 }
}
function explode(){
 let x=105+R()*322,y=355+R()*315
 let color=['#ffaddc','#ffe2a3','#acffff','#ffedcc'][Math.floor(R()*4)]
 for(let i=0;i<79;i++){
   const a=R()*TAU,r=(55+R()*137)
   fireworks.push({x,y,vx:Math.cos(a)*r,vy:Math.sin(a)*r,life:0,end:1.25+R()*.65,color})
 }
 chime([659,784,880,987,1046][Math.floor(R()*5)],.028,2)
}
function run(now){
 requestAnimationFrame(run)
 if(document.hidden)return
 let delta=Math.min(.08,(now-last)*.001)
 if(delta<(data.quality===0?.032:.014))return
 last=now
 if(scene==='intro'){intro.draw(now);return}
 drawSnow(now,delta)
 if(scene==='room'||now-(livingRoom.prev||-1000)>80){livingRoom.prev=now;treeLights(now);nightSky(now,delta);livingRoom(now)}
}

