function roomBack(){
 if(dlg.open)dlg.close()
 else if(scene==='intro')enterRoom()
 else if(scene==='letter')sceneTo('cover')
 else if(view!=='all')focus('all')
 else if(menu)setMenu('')
 else if(hidden)setHidden(false)
}
function reRead(){
 if(dlg.open)dlg.close()
 $$('[data-box]').forEach(b=>b.classList.remove('opened'));pauseAudio();if(fireGain)fireGain.gain.value=0
 sceneTo('cover')
}
const actions={
 ...parlourActions,
 open:openCover,begin:()=>{if(scene==='letter'&&!data.intro){startAudio();enterRoom()}else startIntro()},
 cover:reRead,enter:()=>{startAudio();enterRoom()},back:roomBack,
 close:()=>dlg.close(),next:()=>showGallery(slide+1),prev:()=>showGallery(slide-1),gallery:()=>showGallery(0),
 clean:()=>setHidden(!hidden),play:()=>{musicOn?pauseAudio():startAudio();if(menu==='sound')setMenu('sound')},
 nextMusic:nextSong,fire:()=>{blazeUntil=performance.now()+2100;setFire(!data.crackle);if(menu==='sound')setMenu('sound');toast(data.crackle?'已点亮壁炉声':'壁炉声已关闭')},
 magic:()=>{magicUntil=performance.now()+5100;[659,830,988,1318].forEach((f,i)=>chime(f,.04,1.7,i*.16))},
 sleigh:()=>focus('flight'),
  window:()=>view==='flight'?focus('flight'):view==='window'?explode():focus('window'),globe:()=>{pulseGlobe();view==='globe'?focus('all'):egg()},
 frame:()=>view==='frame'?(readOnly()?focus('all'):album()):focus('frame'),
 sign:()=>view==='sign'?(readOnly()?focus('all'):editSign()):focus('sign'),
 photos:editPhotos,album,frameText:editFrameText,signEdit:editSign,poem:editPoem,gift:makeGift,
 pickAll:()=>choose('all'),picture:()=>choose('picture'),voice:()=>choose('voice'),song:()=>choose('song'),
 eraseVoice:()=>{voice='';$('#voiceStatus').textContent='可选'},
 resetPics:()=>{pending=defaultPhotos.slice();$$('.grid input').forEach((el,i)=>el.value=captions[i]);updatePictures()},
 keep:()=>{if(saveGift()){dlg.close();toast('信件已保存，可在「定制」中打包送出')}},
 preview:()=>{if(saveGift()){preview=true;reRead()}},
 exitPreview:()=>{preview=false;enterRoom();setMenu('edit')},
  export:()=>{if(saveGift())packageFile()},draft:()=>{if(saveGift())packageFile(false)},newGift:beginAnotherGift,
 fullscreen:async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();setMenu('')}catch{setHidden(true);toast('当前浏览器不支持全屏，已隐藏控件')}}
}
for(let key of ['warm','shimmer','aurora','snow'])actions[key]=()=>{data[key]=!data[key];sync();setMenu('scene')}
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.target.closest('#fogTouch'))return
 if(moved&&e.target.closest('#stage')){moved=false;return}
 const el=e.target.closest('button')
 if(!el){
   if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}
   if(e.target.closest('#stage')){
    if(view==='window')explode()
    else if(view!=='all')focus('all')
    else if(hidden)setHidden(false)
    else if(menu)setMenu('')
   }
   return
 }
 tip()
 const d=el.dataset
 if(d.act)actions[d.act]?.(el)
 else if(d.menu)setMenu(menu===d.menu?'':d.menu)
 else if(d.wall){data.wall=+d.wall;sync();toast(['冬青绿','玫瑰陶土','暖杏色'][data.wall])}
 else if(d.quality){data.quality=+d.quality;sync()}
 else if(d.photo)showGallery(+d.photo)
 else if(d.pick)choose('one',+d.pick)
 else if(d.art){data.frame=d.art;refresh();dlg.close()}
 else if(d.pan){panX=Number(d.pan)-429;camera();setMenu('')}
 else if(d.box){
   const wish=giftWish(+d.box)
   if(el.classList.contains('opened')){toast('你已收下了「'+wish+'」');return}
   el.classList.add('opened');chime(660);chime(990,.047,1.45,.2)
   toast('✦  拆到了一份礼物「'+wish+'」',3600)
 }
})
document.addEventListener('input',e=>{
 const key=e.target.dataset.level
 if(key){data[key]=Number(e.target.value)/100;e.target.nextElementSibling.textContent=e.target.value+'%';sync()}
})
document.addEventListener('keydown',e=>{
 if(dlg.open){
  if(modal==='gallery'&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();showGallery(slide+(e.key==='ArrowRight'?1:-1))}
  return
 }
 if(e.key==='Escape'){roomBack();return}
 if(e.key==='Enter'&&document.activeElement===document.body){
   if(scene==='cover')openCover()
   else if(scene==='letter')actions.begin()
 }
 if(scene==='room'&&e.key.toLowerCase()==='h')setHidden(!hidden)
})
dlg.addEventListener('close',()=>{if(dlg.open)return;modal='';save=null;dlg.replaceChildren();sync()})
window.addEventListener('resize',()=>camera(false))
stage.addEventListener('pointerdown',e=>{
 if(scene!=='room'||e.target.closest('#paperStars,#fogTouch'))return
 moved=false
 if(view==='all'&&e.button===0)panStart={id:e.pointerId,x:e.clientX,y:e.clientY,px:offsetX,py:offsetY}
})
window.addEventListener('pointerup',()=>{panStart=null})
window.addEventListener('pointercancel',()=>{panStart=null})
stage.addEventListener('pointermove',e=>{
 if(scene!=='room'||hidden&&e.pointerType!=='touch')return
 if(e.pointerType==='mouse'&&!(e.buttons&1))panStart=null
 if(panStart&&panStart.id===e.pointerId&&Math.hypot(e.clientX-panStart.x,e.clientY-panStart.y)>6){
    const w=innerWidth,h=innerHeight
    if(w<scale*1280-1||h<scale*720-1){
     moved=true
     const px=clamp(panStart.px+e.clientX-panStart.x,w-1280*scale,0)
     const py=clamp(panStart.py+e.clientY-panStart.y,h-720*scale,0)
     panX=(w*.5-px)/scale-(w/h<1.14?429:640)
     panY=(h*.5-py)/scale-360;camera(false);tip()
    }
    return
 }
 if(e.pointerType==='mouse'&&view==='all'){
  let el=e.target.closest('button')
  if(!el?.ariaLabel){tip();return}
  // Keep the hint above its object instead of chasing the cursor.
  const r=el.getBoundingClientRect()
  tip(el.ariaLabel,r.x+r.width/2-14,r.y)
 }
})
stage.addEventListener('pointerleave',()=>tip())
init()
