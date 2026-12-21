// The intro uses one animation clock, in seconds from pushing the door open.
function makeIntro(){
 const canvas=$('#particles'), c=canvas.getContext('2d',{alpha:true})
 const N=6800, TAU=Math.PI*2, sin=Math.sin,cos=Math.cos, R=Math.random
 const sparks=Array.from({length:N},(_,i)=>({a:R()*TAU,u:R(),v:R(),f:R(),s:R(),w:R(),k:i%8}))
 let glyphs=[], glows=[], w,h, start, end, previous, count=0, text=[],shown,future
 const step=(a,b,t)=>{let x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
 function makeDot(color){
   const s=document.createElement('canvas');s.width=s.height=48;let g=s.getContext('2d')
   let grad=g.createRadialGradient(24,24,0,24,24,24)
   for(const [stop,alpha] of [[0,1],[.12,1],[.22,.85],[.38,.3],[.65,.1],[1,0]])grad.addColorStop(stop,'rgba('+color+','+alpha+')')
   g.fillStyle=grad;g.fillRect(0,0,48,48);return s
 }
 glows=['255,246,221','255,207,230','254,105,190','255,248,251'].map(makeDot)
 function glow(x,y,r,intensity=1,k=1,ratio=1){
   if(intensity<.012)return
   c.globalAlpha=clamp(intensity)
   c.drawImage(glows[k],x-r,y-r*ratio,r*2,r*2*ratio)
 }
 function writeName(){
   let s=document.createElement('canvas');s.width=1400;s.height=304
   let g=s.getContext('2d',{willReadFrequently:true})
   g.textAlign='center';g.textBaseline='middle';g.font='bold 244px Georgia, "STSong", "SimSun", serif'
   let name=data.to||'你',size=Math.min(1330,g.measureText(name).width)
   g.fillText(name,700,155,1330)
   let rgba=g.getImageData(0,0,1400,304).data,a=[]
   for(let y=0;y<304;y+=2)for(let x=0;x<1400;x+=2)if(rgba[(y*1400+x)*4+3]>80)a.push([x-700,y-152])
   if(!a.length)a.push([0,0])
   glyphs=sparks.map(()=>[...a[Math.floor(R()*a.length)],size])
 }
 function giftBox(x,y,scale,t){
   c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(-.05*cos(t*3));c.globalCompositeOperation='source-over'
   let g=c.createLinearGradient(-38,0,38,0);g.addColorStop(0,'#fff2ed');g.addColorStop(.07,'#eaa8cd');g.addColorStop(.5,'#ffc5dc');g.addColorStop(1,'#d577a1')
   const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
   c.shadowBlur=16;c.shadowColor='#ff97d1'
   rect(-34,-18,68,60,g);rect(-6,-18,12,60,'#fff4f8')
   let progress=step(4,4.9,t);c.save();c.translate(5*progress,-62*progress);c.rotate(.38*progress)
   rect(-38,-28,76,14,'#fff1fa');rect(-7,-28,14,14,'#fff')
   for(let i of [-1,1]){
     c.save();c.scale(i,1);c.beginPath();c.moveTo(0,-28);c.bezierCurveTo(40,-75,49,-18,0,-25)
     c.lineWidth=7;c.strokeStyle='#fff';c.stroke();c.fillStyle='#ffe6f1';c.fill();c.restore()
   }
   c.restore();c.restore()
 }
 function flare(x,y,size,a){
   glow(x,y,size*2.5,.39*a,2,.055);glow(x,y,size*1.3,.5*a,2,.16)
   glow(x,y,size*.67,.96*a,2,.38);glow(x,y,size*.44,a,3,.39);glow(x,y,size*.31,.96*a,3,.32)
 }
 function draw(now){
   let t=(now-start)/1000
   if(t>=22.95){enterRoom();return}
   if(now-previous<(data.quality===0?32:14))return
   previous=now
   w=innerWidth;h=innerHeight
   const dpr=sceneDpr(w,h), mobile=w/h<.94
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
     canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
   }
   c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);c.globalCompositeOperation='lighter'
   const H=Math.min(h,w*(mobile?1.09:1.05)), appear=step(0,.9,t), fade=step(2.14,3.48,t)
   let cx=w/2,cy=h*.42
   const wrapping=step(12.8,14.8,t), dissolve=step(19.8,22.7,t), reveal=step(20.34,22.8,t)
   if(t<3.55){
     let size=Math.min(H*.00063,w*.67/glyphs[0][2])
     for(let i=0;i<Math.min(N,Math.max(3100,glyphs[0][2]*6.5));i++){
       let p=sparks[i], [x,y]=glyphs[i], scatter=(1-appear)*.6+fade
       let r=H*(.13+p.u)*scatter
       let px=cx+x*size+sin(p.a+t*p.v)*r,py=cy+y*size+cos(p.a+t*p.v)*r+fade*H*.36
       glow(px,py,H*(.0009+.00186*p.v),appear*(1-fade)*(.39+.56*sin(t*3+p.a)**2),p.k%2)
     }
   }
   if(t>2.74&&t<5.8){
     let op=step(2.74,3.55,t)*(1-step(4.61,5.44,t)),y=h*.823+H*.03*(1-step(3,3.6,t))
     c.globalAlpha=op;giftBox(cx,y,H/733*(.62+.38*step(2.74,3.55,t)),t)
     flare(cx,y-H*.018,H*(.11+step(3.9,4.61,t)*.12),op)
   }
   if(t>4&&t<7.94){
     let prog=step(4.05,6.96,t),alpha=step(4,4.45,t)*(1-step(6.3,7.68,t))
     for(let i=0;i<1400;i++){
       const p=sparks[i],u=prog-p.u*.54
       if(u<0)continue
       let x=cx+H*(.236*(1-u)*sin(u*TAU*2.69)+.023*(p.v-.5)*p.u)
       let y=h*.817-H*.71*u+(p.f-.5)*H*.017*p.u
       glow(x,y,H*(.0018+.004*p.w),(1-p.u)**2*alpha,1+p.k%3)
       if(i===0)flare(cx+H*.236*(1-prog)*sin(prog*TAU*2.69),h*.817-H*.71*prog,H*.14,alpha)
     }
   }
   if(t<6.32)return
   for(let i=0;i<430;i++){
     let p=sparks[i],r=p.s*p.s
     glow(p.u*w,(p.v*h+t*(1+5*r))%h,H*(.0009+.0016*r),step(6.32,10,t)*(.08+r*.47)*(.65+.35*sin(t+p.a)),p.k%2)
   }
   const camX=cx-w*.077*wrapping*(mobile?0:1),camY=mobile?h*.09:h*.072
   const x=camX+(screenPoint(420,82).x-camX)*dissolve
   const y=camY+(screenPoint(420,82).y-camY)*dissolve
   const unit=H+(scale*680-H)*dissolve
   const top=y+.127*unit*(1-dissolve), tall=unit*(mobile?.705:.716)
   let swirl=step(6.36,9.25,t),lift=step(8.75,12.17,t)
   let density=data.quality===0?3800:N
   for(let i=0;i<density;i++){
     const p=sparks[i],a=p.a+t*(.32+p.v*.11)
     const q=Math.sqrt(p.u),r0=H*(.88-.51*swirl)*q
     let diskX=cx+cos(a)*r0, diskY=h*(.94-.42*swirl)+sin(a)*r0*.19+(p.s-.5)*H*.048
     let u=Math.max(q,1-lift),rad=tall*u*(.379+.08*p.w)*Math.sqrt(p.f)
     let tx=x+cos(a)*rad,ty=top+tall*u+sin(a)*rad*.17
     let up=step(8.64,9.97,t)
     let px=diskX+(tx-diskX)*up,py=diskY+(ty-diskY)*up
     let v=step(6.3,7.75,t)*(.24+p.w*.76)*(.45+.55*sin(t*2+p.a*17)**2)*(1-.78*lift)
     glow(px,py,H*(.0012+p.w*.0037),v*(1-reveal),1+p.k%3)
   }
   if(t<11.5)return
   let come=step(11.5,13.67,t)
   for(let i=0;i<density*.85;i++){
     const p=sparks[i]
     const u=i/(density*.85)
     if(u>come)continue
     let a=u*TAU*4.12-t*.69
     let r=tall*u*.478,depth=sin(a)
     let px=x+r*cos(a)+unit*(p.f-.5)*.021
     let py=top+u*tall+depth*r*.199+(p.s-.5)*unit*(.008+.016*u)
     let twinkle=.34+.66*sin(t*2.3+p.a*12)**2
     let alpha=(.24+.76*(1-depth**2)**2)*(.6+depth*.37)*twinkle*(1-reveal)
     glow(px,py,unit*(.00145+p.w*.00381),alpha,1+p.k%3)
     if(p.v>.91)glow(px,py,unit*.017,alpha*.12,2)
   }
   let spin=.856+.144*cos((t-18.8)*2.37),heart=step(12.22,13.3,t)*(1-reveal),cyHeart=top-.061*unit
   for(let i=0;i<1370;i++){
     const p=sparks[i],a=p.a, k=.0031*unit*(.52+.48*Math.pow(p.v,.34))
     let dx=k*16*sin(a)**3,dy=-k*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))
     glow(x+dx*spin+(p.w-.5)*unit*.014,cyHeart+dy+(p.f-.5)*unit*.008,unit*(.00125+p.s*.0037),heart*(.32+.48*p.f),1+p.k%3)
   }
   flare(x,cyHeart,unit*.086,.27*heart)
   $('#poem').style.opacity=step(13.14,14.8,t)*(1-step(19.4,20.72,t))
   const n=Math.floor(step(13.82,17.15,t)*text.length)
   if(count!==n){count=n;shown.textContent=text.slice(0,n).join('');future.textContent=text.slice(n).join('')}
   $('#intro').style.backgroundColor='transparent'
   $('#intro').style.opacity=1-reveal
 }
 function play(){
   writeName();start=performance.now();previous=-100;count=0
   $('#poem h2').textContent=data.title.replace(/\s+/,'\n')
   $('#poem b').textContent=data.subtitle
   text=Array.from(data.poem)
   shown=document.createElement('span');shown.id='shown'
   future=document.createElement('span');future.id='future';future.textContent=data.poem
   $('#poem p').replaceChildren(shown,future)
   $('#poem').style.opacity=0;$('#intro').style.transition='none';$('#intro').style.opacity=1
   draw(start)
 }
 return {play,draw}
}
