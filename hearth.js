// Sample a rising, domain-warped temperature field at 2 pixels per stage unit.
const tongues=document.createElement('canvas'),heat=tongues.getContext('2d')
tongues.width=304;tongues.height=208
const hot=heat.createImageData(304,208),grain=Float32Array.from({length:65536},()=>R()-.5)
function curl(x,y){
 const a=Math.floor(x),b=Math.floor(y),k=a&255,l=(k+1)&255,m=(b&255)<<8,n=(b+1&255)<<8
 let u=x-a,v=y-b
 u=u*u*(3-2*u);v=v*v*(3-2*v)
 return (1-v)*((1-u)*grain[m+k]+u*grain[m+l])+v*((1-u)*grain[n+k]+u*grain[n+l])
}
function glowLogs(t,boost){
 if(t-(glowLogs.last||-1)<.031)return
 glowLogs.last=t
 const buf=hot.data
 for(let y=0,idx=0;y<208;y++){
  const h=(207-y)/208,drift=y*.016+t*2.4
  for(let x=0;x<304;x++,idx+=4){
   const u=(x-152)/152
   const bend=curl(x*.018+13,drift)*(.26+h*1.24)
   const w=x*.031+bend,d=y*.012+t*1.8
   const streak=curl(w,d)+.47*curl(w*2.31+3,d*2.22)+.22*curl(w*5.37,d*4.8)
   const coal=.52+.12*boost-.41*u*u-.84*h+.76*streak-3.5*Math.max(.1-h,0)
   const k=clamp(coal*1.9),edge=clamp((.96-Math.abs(u))*8)*clamp(h*17)*clamp((1-h)*6)
   buf[idx]=255;buf[idx+1]=40+214*k;buf[idx+2]=12+145*k*k*k;buf[idx+3]=255*edge*clamp(1.6*k)
  }
 }
 heat.putImageData(hot,0,0)
}
function shakeGlobe(now){
 const g=$('#globeSnow').getContext('2d')
 g.setTransform(14,0,0,14,0,0);g.clearRect(0,0,40,40)
 const lift=clamp((magicUntil-now)/3300)
 // A small tree and star give the globe depth even when the snow is still.
 g.save();g.globalAlpha=.82;g.fillStyle='#174c38';g.beginPath();g.moveTo(20,8);g.lineTo(13,22);g.lineTo(27,22);g.closePath();g.fill();g.beginPath();g.moveTo(20,13);g.lineTo(10,30);g.lineTo(30,30);g.closePath();g.fill();g.fillStyle='#8f5a2b';g.fillRect(18.6,29,2.8,5);g.fillStyle='#ffdf91';g.shadowColor='#ffe9a7';g.shadowBlur=3;g.beginPath();g.arc(20+Math.sin(now*.0004)*1.2,6.3,1.25,0,TAU);g.fill();g.restore()
 g.save();g.strokeStyle='#fff0be';g.globalAlpha=.55+.3*lift;g.lineWidth=.45;g.beginPath();g.moveTo(4,12);g.lineTo(7,12);g.moveTo(5.5,10.5);g.lineTo(5.5,13.5);g.stroke();g.restore()
 for(let i=0;i<115;i++){
  const s=snowflakes[i],r=18*Math.sqrt(s.z)
  const a=TAU*s.x+lift*8*(.65+s.z),x=20+r*Math.cos(a)
  const span=Math.sqrt(18*18-(x-20)**2)
  const y=20+span*(2*((s.y+now*.00012+lift*.56)%1)-1)
  g.globalAlpha=.42+.58*s.z;dot(g,x,y,.08+s.z*.21,'#fffdfa')
 }
 g.globalAlpha=1
}
