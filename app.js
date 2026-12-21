'use strict'
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x))
const assets=JSON.parse($('#assets').textContent),preset=JSON.parse($('#preset').textContent)
const base='<!doctype html>\n'+document.documentElement.outerHTML
const clean=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const defaultPhotos=['sparkler','walk','heart','portrait','rain','heart','sparkler','rain','sparkler','walk']
const captions=['夏夜的星光','第一场雪','窗上的心','冬日街角','夜雨','冬天的约定','海边的风','雨夜的后座','手心里的光','一起回家']
const defaults={
 to:'小D',from:'达文西',letterTitle:'写给你的圣诞夜',letter:'还记得那天吗？\n我们在起雾的窗上，画了一颗心。\n\n今年的雪，也想和你一起看。',door:'推门进入我们的圣诞客厅',intro:true,
 title:'Merry Christmas',subtitle:'TO: 小D',poem:'今年的雪，\n也想和你一起看。\n\n—— 达文西',wish:'往后的每一场雪，都想和你一起看。',
 frame:'portrait',frameText:'2026 · 我们的平安夜',frameDate:'MERRY CHRISTMAS · DEC 25',
 photos:defaultPhotos.map((src,i)=>({src,caption:captions[i]})),
 sign:['✦  PINE SHADOW PARLOUR  ✦','Merry','Christmas','小D，圣诞快乐','今夜的雪，只为你而下','2026 · 达文西'],style:'black',
 wishing:[],frost:[],lamp:true,cocoa:[],wall:0,quality:2,snow:true,aurora:true,shimmer:true,warm:true,light:.68,music:'star',volume:.55,crackle:false,
 secret:false,date:'2025-12-25',whisper:'我们在窗上画的那颗心，我一直记得。',voice:'',customSong:'',songName:'我的音乐',gift:false,
 gifts:{palette:'wine',ribbon:'gold',labels:['一张双人电影票','一个暖烘烘的拥抱','一杯加棉花糖的热可可','一次说走就走的旅行','一整天的偏爱','一起堆雪人的约定','一顿热气腾腾的晚餐','一份只属于你的惊喜'],showLabels:false,lights:true}
}
let data=Object.assign(structuredClone(defaults),preset)
data.gifts=Object.assign(structuredClone(defaults.gifts),preset.gifts||{})
let scene='cover',view='all',menu='',preview=false,hidden=false,slide=0,modal='',save=null,actionTimer,toastTimer,fireTimer
let scale=1,offsetX=0,offsetY=0,panX=0,panY=0,panStart=null,moved=false
let last=0,snowflakes=[],bulbs=[],fireworks=[],magicUntil=0,sleighAt=-100,zoomTimer,flightBell=0
let musicOn=false,sourceCtx,fireGain,clockId,melodyId,noteIdx=0,songBus
const intro=makeIntro()
const resolve=v=>assets[v]||v
const cover=$('#envelope'),stage=$('#stage'),music=$('#music'),dlg=$('#modal')
const positions=[[369,297,24,40,6],[424,282,32,41,-4],[332,362,18,35,-4],[385,352,33,41,-6],[454,338,34,41,3],[340,415,26,41,6],[418,406,36,42,0],[300,478,18,41,0],[367,475,32,41,-3],[461,462,34,42,-4]]
const boxes=[[178,621,85,82],[264,622,91,95],[357,606,60,82],[421,624,62,80],[492,611,80,88],[591,574,74,91],[814,581,49,117],[1161,604,98,99]]
const wishes=['一张双人电影票','一个暖烘烘的拥抱','一杯加棉花糖的热可可','一次说走就走的旅行','一次深夜散步','一整天的偏爱','一起堆雪人的约定','一顿由你点菜的晚餐']
const anchors={all:[640,360,1],frame:[758,162,3.65],mist:[1040,285,1],window:[1040,271,2.62],flight:[1040,239,1],sign:[502,552,4.5],tree:[431,331,1.18],globe:[686,297,3.8]}
function screenPoint(x,y){return {x:x*scale+offsetX,y:y*scale+offsetY}}
function camera(animate=true){
 const [targetX,targetY,z]=anchors[view],w=innerWidth,h=innerHeight,aspect=w/h
 const compact=aspect<1.14
 let zoom=z
 if(view==='mist')zoom=Math.min(w/235,h/465)/(h/720)
 if(view==='frame')zoom=Math.min(w/319,h/266)/(h/720)
 if(view==='sign')zoom=Math.min(w/185,h/186)/(h/720)
 if(view==='window')zoom=Math.min(w/258,h/270)/(h/720)
 if(view==='flight')zoom=Math.min(w/235,h/164)/(h/720)
 if(view==='globe')zoom=Math.min(w/162,h/133)/(h/720)
 scale=Math.max(w/1280,h/720,h/720*zoom)
 if(aspect>2.05&&view==='all')scale=h/620
 let x=targetX+panX,y=targetY+panY
 if(view==='all'&&compact&&scene==='room')x=429+panX
 if(view==='all'&&scene==='intro'&&compact)x=429
 offsetX=w>1280*scale?(w-1280*scale)/2:clamp(w*.5-x*scale,w-1280*scale,0)
 offsetY=clamp(h*.5-y*scale,h-720*scale,0)
 stage.style.transition=animate?'transform 1.35s cubic-bezier(.32,.03,.14,1)':'none'
 // Use a transform only in motion, then rasterize labels and images at the settled size.
 const zNow=Number(stage.style.zoom)||1
 if(animate)stage.style.transform='translate('+offsetX/zNow+'px,'+offsetY/zNow+'px) scale('+scale/zNow+')'
 else settleCamera()
 document.body.classList.toggle('compact',compact)
}
function settleCamera(){
 const raster=CSS.supports('zoom','1.1')?Math.max(.5,Math.min(7,scale)):1
 stage.style.transition='none'
 stage.style.zoom=raster
 stage.style.transform='translate('+offsetX/raster+'px,'+offsetY/raster+'px) scale('+scale/raster+')'
}
stage.addEventListener('transitionend',e=>{if(e.target===stage&&e.propertyName==='transform')settleCamera()})
function focus(next){
 clearTimeout(fireTimer);clearTimeout(zoomTimer);view=next;panX=panY=0
 document.body.dataset.view=view
 const detail={globe:'mantel',frame:'frameRim'}[view]
 if(detail)$('#inset').src=assets[detail]
 $('#caption').classList.remove('show')
 camera();setMenu('');tip()
 if(view==='flight'){
   fireworks.length=0
   sleighAt=performance.now()*.001;flightBell=0
 }
 if(view==='mist')prepareMist()
 if(view==='window'){
   $('#caption').textContent=data.wish
   zoomTimer=setTimeout(()=>$('#caption').classList.add('show'),750)
   function shoot(){explode();fireTimer=setTimeout(shoot,700+Math.random()*670)}
   fireTimer=setTimeout(shoot,650)
 }
 if(view==='frame'||view==='sign'){
   let actions=view==='frame'?[['album','相框选图'],['picture','换照片'],['frameText','编辑相框文字']]:[['signEdit','编辑立牌']]
   if(!readOnly())setMenu('zoom',actions)
 }
 if(view==='globe'){magicUntil=performance.now()+4800;toast('许个愿吧，愿它在初雪时实现。')}
}
function readOnly(){return data.gift||preview}
function sceneTo(name){
 clearTimeout(zoomTimer);clearTimeout(fireTimer)
 $('#caption').classList.remove('show')
 $('#world').inert=name!=='room'
 scene=name;document.body.dataset.scene=name;tip()
 document.body.classList.toggle('readonly',readOnly())
 $('#quitPreview').hidden=!preview
 $('#skip').textContent=scene==='intro'?'跳过动画 · 进入客厅  (Esc)':'进入客厅  →'
 $('#replay').hidden=scene!=='intro'
 cover.classList.remove('break');cover.disabled=false
 $('#toast').classList.remove('show');tip()

 if(name!=='room'){setMenu('');panX=panY=0;view='all';document.body.dataset.view='all';camera(false)}
 sync()
}
function enterRoom(){
 clearTimeout(actionTimer);sceneTo('room');camera(false);setHidden(false);magicUntil=performance.now()+1850
}
function openCover(){
 if(cover.disabled)return
 cover.disabled=true;cover.classList.add('break');startAudio();chime(784)
 actionTimer=setTimeout(()=>sceneTo('letter'),520)
}
function startIntro(){
 clearTimeout(actionTimer);startAudio();sceneTo('intro');intro.play()
}
function refresh(){
 $('.recipient').textContent='To · '+data.to
 $('#letter h1').textContent=data.letterTitle
 $('.salute').textContent=data.to+'，'
 $('.words').textContent=data.letter
 $('.from').textContent='—— '+data.from
 $('#letter button').textContent=data.door
 $('#portrait').src=resolve(data.frame);$('#mat').textContent=data.frameText;$('#matDate').textContent=data.frameDate
 Array.from($('#sign').children).forEach((el,i)=>el.textContent=data.sign[i])
 $('#sign').className=data.style;drawWishes();refreshGifts()
 $('#photos').replaceChildren()
 for(const [i,[x,y,w,h,a]] of positions.entries()){
   const {src,caption}=data.photos[i]
   let b=document.createElement('button');b.className='photo';b.dataset.photo=i;b.ariaLabel='拍立得 · '+caption
   b.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;--r:'+a+'deg;--yaw:'+clamp((430-x)*.19,-18,23)+'deg'
   let img=new Image();img.draggable=false;img.alt='';img.src=resolve(src);let s=document.createElement('small');s.textContent=caption
   b.append(img,s);$('#photos').append(b)
 }
 sync()
}
function refreshGifts(){
 const cfg=data.gifts||defaults.gifts,labels=Array.isArray(cfg.labels)?cfg.labels:[]
 const palette=cfg.palette||'wine',ribbon=cfg.ribbon||'gold'
 const paletteColors={wine:'#a93632',pine:'#2d7558',ice:'#4b9db0',gold:'#c58c3d'},ribbonColors={gold:'#f2cf83',red:'#d94a3b',teal:'#4c9b79',ivory:'#fff0c8'}
 $$('#boxes .hit').forEach((b,i)=>{
  b.classList.toggle('gift-lights',cfg.lights!==false)
  b.classList.toggle('gift-labeled',!!cfg.showLabels)
  b.style.setProperty('--gift-palette',palette);b.style.setProperty('--gift-ribbon',ribbon);b.style.setProperty('--gift-color',paletteColors[palette]||paletteColors.wine);b.style.setProperty('--gift-ribbon-color',ribbonColors[ribbon]||ribbonColors.gold)
  const text=labels[i]||wishes[i]||('礼物 '+(i+1))
  b.setAttribute('aria-label','拆开礼物 '+(i+1)+' · '+text)
  const label=b.querySelector('.giftLabel');if(label)label.textContent=text
 })
}
function giftWish(index){return data.gifts?.labels?.[index]||wishes[index]||('礼物 '+(index+1))}
function pulseGlobe(){
 for(const el of [$('#globeFX'),$('#globeSnow'),$('#orb')]){if(!el)continue;el.classList.remove('pulse');void el.offsetWidth;el.classList.add('pulse')}
 chime(1047,.055,1.4);chime(1318,.025,1.9,.08)
}
function ringClock(){
 const el=$('#clockFX');if(el){el.classList.remove('ring');void el.offsetWidth;el.classList.add('ring')}
 chime(784,.09,2.2);chime(1175,.045,2.8,.12)
}
function sync(){
 $('#tint').style.backgroundColor=['transparent','#c04f36a1','#ddb975a1'][data.wall]
 document.body.dataset.quality=data.quality;document.body.classList.toggle('lamplit',data.lamp)
 for(let k of ['quality','wall'])for(let b of $$('[data-'+k+']'))b.classList.toggle('active',Number(b.dataset[k])===data[k])
 $('#track').textContent=data.music==='star'?'圣诞星':data.music==='custom'?data.songName:'平安夜'
 $('#player button').textContent=musicOn?'Ⅱ 暂停':'▷ 播放'
 music.volume=data.volume
 if(songBus&&sourceCtx)songBus.gain.setTargetAtTime(data.volume,sourceCtx.currentTime,.05)
}
function setHidden(v){tip();hidden=v;document.body.classList.toggle('minimal',v);setMenu('')}
function toast(text,timeout=2800){
 const t=$('#toast');clearTimeout(toastTimer);t.textContent=text;t.classList.add('show');toastTimer=setTimeout(()=>t.classList.remove('show'),timeout)
}
function tip(msg,x=0,y=0){
 const el=$('#tip');el.textContent=msg||'';el.hidden=!msg
 if(msg){el.style.left=clamp(x+14,8,innerWidth-el.offsetWidth-10)+'px';el.style.top=clamp(y-48,10,innerHeight-55)+'px'}
}
function clock(){
 const d=new Date()
 $('#clock small').textContent=d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})
 $('#clock time').textContent=d.toTimeString().slice(0,5)
}
function context(){
 if(!sourceCtx){sourceCtx=new AudioContext();songBus=sourceCtx.createGain();songBus.gain.value=data.volume;songBus.connect(sourceCtx.destination)}
 if(sourceCtx.state==='suspended')sourceCtx.resume().catch(()=>{})
 return sourceCtx
}
function chime(freq,vol=.038,duration=1.65,when=0,bus){
 if(!data.volume)return
 try{
   const a=context(),t=a.currentTime+when
   for(const [m,v] of [[1,1],[2.005,.16],[3.98,.04]]){
    const g=a.createGain(),o=a.createOscillator();o.frequency.value=freq*m
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*vol*(bus?1:data.volume),t+.014)
    g.gain.exponentialRampToValueAtTime(.00001,t+duration)
    o.connect(g).connect(bus||a.destination);o.start(t);o.stop(t+duration+.05)
   }
 }catch{}
}
function setFire(value){
 data.crackle=value
 try{
  const a=context()
  if(!fireGain){
   const buffer=a.createBuffer(1,a.sampleRate*11,a.sampleRate),out=buffer.getChannelData(0)
   let prev=0,click=0
   for(let i=0;i<out.length;i++){
    if(Math.random()<.00011)click=.1+Math.random()*.39
    let n=Math.random()*2-1
    prev=prev*.97+.027*n;out[i]=prev*.6+click*n;click*=.991
   }
   let fire=a.createBufferSource();fire.buffer=buffer;fire.loop=true;fireGain=a.createGain();fireGain.gain.value=0;fire.connect(fireGain).connect(a.destination);fire.start()
  }
  fireGain.gain.setTargetAtTime(value?.72:0,a.currentTime,.21)
 }catch{}
}
function lullaby(){
 const notes=[[7,1.5],[9,.5],[7,1],[4,3],[7,1.5],[9,.5],[7,1],[4,3],[14,2],[14,1],[11,3],[12,2],[12,1],[7,3],[9,2],[9,1],[12,1.5],[11,.5],[9,1],[7,1.5],[9,.5],[7,1],[4,3],[9,2],[9,1],[12,1.5],[11,.5],[9,1],[7,1.5],[9,.5],[7,1],[4,3],[14,2],[14,1],[17,1.5],[14,.5],[11,1],[12,3],[16,3],[12,1],[7,1],[4,1],[7,1.5],[5,.5],[2,1],[0,5]]
 function tick(){
  let [k,n]=notes[noteIdx++%notes.length]
  chime(523.25*2**(k/12),.086,2.64,0,songBus);chime(130.81*2**(k/12),.039,2.95,.085,songBus)
  melodyId=setTimeout(tick,n*560)
 }
 tick()
}
function pauseAudio(){
 musicOn=false;music.pause();clearTimeout(melodyId);sync()
}
function startAudio(){
 if(data.crackle)setFire(true)
 if(musicOn)return
 musicOn=true
 if(data.music==='lullaby'){context();lullaby()}
 else {
   let src=data.music==='custom'?data.customSong:assets.star
   if(music.getAttribute('src')!==src)music.src=src
   music.play().catch(err=>{if(err.name!=='AbortError'){musicOn=false;sync();toast('音乐未能播放，请尝试换歌')}})
 }
 sync()
}
function nextSong(){
 pauseAudio()
 const songs=data.customSong?['star','lullaby','custom']:['star','lullaby']
 data.music=songs[(songs.indexOf(data.music)+1)%songs.length];startAudio()
}
function init(){
 $('#plate').src=assets.cabin;$('#fir').src=assets.fir;$('#toys').src=assets.toys;$('#signDetail').src=assets.treeBase;$('#tint').style.maskImage='url('+assets.moulding+')'
 $('#windowDetail').src=assets.casement;initParlour()
 $('#boxes').innerHTML=boxes.map(([x,y,w,h],i)=>'<button class="hit giftHit" data-box="'+i+'" aria-label="拆开礼物 '+(i+1)+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px"><span class="giftWrap" aria-hidden="true"><i></i><small class="giftLabel"></small></span></button>').join('')
 refresh();clock();clockId=setInterval(clock,1000)
 sceneTo('cover');camera(false);initFX();requestAnimationFrame(run)
}

