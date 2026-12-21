function btn(id,label,attrs=''){return '<button type="button" data-act="'+id+'" '+attrs+'>'+label+'</button>'}
function toggle(id,label,on){return btn(id,label,on?'class="active" aria-pressed="true"':'aria-pressed="false"')}
function slider(id,label,level){return '<label class="level">'+label+' <input type="range" min="0" max="100" data-level="'+id+'" value="'+Math.round(level*100)+'"><output>'+Math.round(level*100)+'%</output></label>'}
function setMenu(name,custom){
 if(readOnly()&&name==='edit')return
 menu=name;$('#tray').classList.toggle('discover',name==='discover');let html=''
 if(name==='discover')html=exploreMenu()
 if(name==='scene')html=toggle('shimmer','星光璀璨',data.shimmer)+toggle('warm',data.warm?'暖金星芒':'粉色星芒',!data.warm)+slider('light','灯光',data.light)+btn('magic','✦ 星光魔法')+toggle('aurora','窗外极光',data.aurora)+toggle('snow','❆ 飘雪',data.snow)+btn('sleigh','圣诞雪橇','class="flightButton"')
 if(name==='sound')html=btn('play',musicOn?'Ⅱ 暂停音乐':'▷ 播放音乐')+btn('nextMusic','切换曲目')+slider('volume','音量',data.volume)+toggle('fire','壁炉声',data.crackle)+(readOnly()?'':btn('song','导入音乐'))
 if(name==='edit')html=btn('frame','▧ 壁炉相框')+btn('photos','▤ 挂树照片')+btn('sign','✧ 发光立牌')+btn('poem','✦ 粒子树文字')+btn('gift','写信与打包送人','class="send"')
 if(name==='show')html=btn('cover','重读来信')+btn('begin','重播粒子树')+btn('window','窗边烟花')+btn('gallery','照片集')+btn('fullscreen',document.fullscreenElement?'退出全屏':'全屏展示')+btn('clean','沉浸模式')
 if(name==='zoom')html=custom.map(([k,t])=>btn(k,t)).join('')
 $('#tray').innerHTML=html;$('#tray').hidden=!html
 $$('[data-menu]').forEach(el=>el.classList.toggle('active',el.dataset.menu===menu))
}
function pop(title,body,fn,ok='保存并生效'){
 save=fn
 dlg.className='paper'
 dlg.innerHTML='<div class="heading"><h2>'+title+'</h2>'+btn('close','×','aria-label="关闭"')+'</div><form>'+body+(fn?'<footer>'+btn('close','取消')+'<button class="primary" type="submit">'+ok+'</button></footer>':'')+'</form>'
 dlg.querySelector('form').onsubmit=ev=>{
   ev.preventDefault()
   try{
    const f=Object.fromEntries(new FormData(ev.target))
    if(busy||save&&save(f)===false)return
    dlg.close();refresh();toast('已保存到这份礼物中')
   }catch(e){toast(e.message)}
 }
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function field(label,key,value,len=50,lines=0,required=false){
 const args='name="'+key+'" maxlength="'+len+'" '+(required?'required':'')
 return '<label>'+label+(lines?'<textarea '+args+' rows="'+lines+'">'+clean(value)+'</textarea>':'<input '+args+' value="'+clean(value)+'">')+'</label>'
}
function showGallery(n){
 modal='gallery';slide=(n+data.photos.length)%data.photos.length
 let p=data.photos[slide]
 dlg.className='polaroid'
 dlg.innerHTML='<img alt=""><h3></h3><div>'+btn('prev','‹ 上一张')+btn('close','收起')+btn('next','下一张 ›')+'</div>'
 dlg.querySelector('img').src=resolve(p.src);dlg.querySelector('h3').textContent=p.caption
 if(!dlg.open)dlg.showModal()
 chime(830,.017,.52)
}
function editPhotos(){
 modal='photos'
 let temp=data.photos.map((v,i)=>'<article><button type="button" data-pick="'+i+'" aria-label="替换第 '+(i+1)+' 张照片"><img alt=""><span>换照片</span></button><input aria-label="第 '+(i+1)+' 张照片说明" name="cap'+i+'" value="'+clean(v.caption)+'" maxlength="38"></article>').join('')
 pop('挂树照片','<p>点照片可逐张替换，或按顺序一次选入最多 10 张。</p><div class="row">'+btn('pickAll','批量选择照片')+btn('resetPics','还原示例')+'</div><div class="grid">'+temp+'</div>',f=>{
    data.photos=pending.map((src,i)=>({src,caption:f['cap'+i].trim()||'回忆 '+(i+1)}))
 })
 pending=data.photos.map(v=>v.src);updatePictures()
}
let pending=[],voice='',busy=false
function updatePictures(){
 $$('.grid img').forEach((img,i)=>img.src=resolve(pending[i]))
}
function editFrameText(){
 modal='frameText'
 pop('编辑相框文字',field('画框底栏文字','frameText',data.frameText,26)+field('小标题或日期','frameDate',data.frameDate,42),v=>Object.assign(data,v))
}
function editSign(){
 modal='sign'
 const fields=['顶部小标','英文主标题 · 第 1 行','英文主标题 · 第 2 行','中文祝福 · 第 1 行','中文祝福 · 第 2 行','底部落款']
 let f=fields.map((s,i)=>field(s,'line'+i,data.sign[i],[30,14,14,16,16,22][i])).join('')
 pop('编辑发光立牌',f+'<div class="choices">'+[['black','典雅黑金'],['ivory','温暖象牙'],['red','圣诞绒红']].map(([k,v])=>'<label><input type="radio" name="style" value="'+k+'" '+(k===data.style?'checked':'')+'>'+v+'</label>').join('')+'</div>',form=>{data.sign=fields.map((_,i)=>form['line'+i]);data.style=form.style;focus('all')})
}
function editPoem(){
 modal='poem'
 pop('编辑粒子树右侧文字',field('英文主标题（空格处换行）','title',data.title,28)+field('称呼','subtitle',data.subtitle,30)+field('祝福和署名（保留换行）','poem',data.poem,110,5)+field('窗前烟花寄语','wish',data.wish,52),v=>Object.assign(data,v))
}
function makeGift(){
 modal='gift';voice=data.voice
 const g=data.gifts||defaults.gifts
 const paletteChoices=[['wine','酒红金','wine'],['pine','松针绿','pine'],['ice','冰晶蓝','ice'],['gold','暖金色','gold']].map(([k,t,c])=>'<label class="giftChoice '+c+'"><input type="radio" name="giftPalette" value="'+k+'" '+(g.palette===k?'checked':'')+'>'+t+'</label>').join('')
 const ribbonChoices=[['gold','金色'],['red','红色'],['teal','松绿'],['ivory','象牙']].map(([k,t])=>'<label><input type="radio" name="giftRibbon" value="'+k+'" '+(g.ribbon===k?'checked':'')+'>'+t+'</label>').join('')
 pop('写一封信，打包送给 TA','<p class="advice">导出后，将 HTML 文件发给对方。请先下载到设备，再用浏览器打开。</p><div class="pair">'+field('收件人称呼','to',data.to,15,0,true)+field('你的署名','from',data.from,20,0,true)+'</div>'+
 field('信件标题','letterTitle',data.letterTitle,30)+field('拆开信封后的信件正文','letter',data.letter,1500,5)+field('进门按钮','door',data.door,26,0,true)+
 '<label class="check"><input type="checkbox" name="intro" '+(data.intro?'checked':'')+'> 读信后先播放粒子树动画</label>'+
 '<details><summary>专属彩蛋</summary><label class="check"><input type="checkbox" name="secret" '+(data.secret?'checked':'')+'> 点击水晶球显示纪念日和留言</label><label>纪念日<input type="date" name="date" value="'+clean(data.date)+'"></label>'+field('留言','whisper',data.whisper,180,2)+'<div class="row">'+btn('voice','上传录音')+btn('eraseVoice','移除')+'<span id="voiceStatus">'+(voice?'已加入录音':'可选')+'</span></div></details>'+
 '<details open><summary>礼物设置</summary><p class="micro">给每个礼盒换一组颜色和祝福文字，收件人打开时仍可逐个拆礼物。</p><div class="choices giftChoices">'+paletteChoices+'</div><div class="choices giftChoices">'+ribbonChoices+'</div>'+field('礼物祝福文字（每行一个，最多 8 行）','giftLabels',(g.labels||[]).join('\n'),300,4)+'<label class="check"><input type="checkbox" name="showGiftLabels" '+(g.showLabels?'checked':'')+'> 在礼盒上显示祝福文字</label><label class="check"><input type="checkbox" name="giftLights" '+(g.lights!==false?'checked':'')+'> 保留礼盒金色光晕</label></details>'+ 
 '<div class="row giftActions">'+btn('keep','保存')+btn('preview','收件人预览')+btn('export','打包下载 HTML','class="primary"')+'</div><p class="micro">刷新页面前请导出。礼物包含照片、音乐和信件，发出前请确认内容。</p>'+btn('draft','另存可编辑副本','class="draft"')+'',null)
}
function saveGift(){
 const form=dlg.querySelector('form')
 if(!form.reportValidity()||busy)return false
 const f=Object.fromEntries(new FormData(form));let prevTo=data.to,prevFrom=data.from
 if(!f.to.trim()||!f.from.trim()||!f.door.trim()){toast('请补全称呼、署名和进门按钮文字');return false}
 f.to=f.to.trim();f.from=f.from.trim()
 if(data.subtitle==='TO: '+prevTo)data.subtitle='TO: '+f.to
 if(data.poem.endsWith('—— '+prevFrom))data.poem=data.poem.slice(0,-prevFrom.length)+f.from
 if(data.sign[3]===prevTo+'，圣诞快乐')data.sign[3]=f.to+'，圣诞快乐'
 if(data.sign[5]==='2026 · '+prevFrom)data.sign[5]='2026 · '+f.from
 const giftLabels=String(f.giftLabels??(data.gifts?.labels||[]).join('\n')).split(/\r?\n/).map(s=>s.trim()).filter(Boolean).slice(0,8)
 data.gifts=Object.assign({},defaults.gifts,data.gifts||{},{palette:f.giftPalette||data.gifts?.palette||defaults.gifts.palette,ribbon:f.giftRibbon||data.gifts?.ribbon||defaults.gifts.ribbon,labels:giftLabels.length?giftLabels:defaults.gifts.labels.slice(),showLabels:!!f.showGiftLabels,lights:f.giftLights!==undefined?!!f.giftLights:true})
 Object.assign(data,f,{intro:!!f.intro,secret:!!f.secret,voice});refresh();return true
}
function beginAnotherGift(){
 const nextFrom=(data.from||'').trim()||defaults.from
 data=Object.assign(structuredClone(defaults),{from:nextFrom,to:'',gift:false,secret:false,voice:'',date:defaults.date,whisper:defaults.whisper})
 preview=false;voice='';refresh();sceneTo('room');setMenu('edit');makeGift();toast('已开始制作下一份礼物，上一份内容仍保存在原 HTML 文件里。',5000)
}
function packageFile(isGift=true){
 const marker='<script id="preset" type="application/json">'
 const i=base.indexOf(marker)+marker.length,j=base.indexOf('<',i)
 // Keep arbitrary user messages, including tag-like text, inert in the exported file.
 const json=JSON.stringify({...data,gift:isGift,...(isGift&&!data.secret?{voice:'',whisper:'',date:''}:{})}).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026')
 const file=new Blob([base.slice(0,i),json,base.slice(j)],{type:'text/html;charset=utf-8'})
 const url=URL.createObjectURL(file),link=document.createElement('a')
 link.href=url;link.download=(isGift?'写给':'编辑版-写给')+data.to.replace(/[\\/:*?"<>|]/g,'')+'的圣诞夜.html'
 document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),60000);dlg.close();setMenu('')
 toast(isGift?'礼物已生成，请将下载好的 HTML 文件发给对方。':'已生成可继续编辑的副本。',5000)
}
function album(){
 modal='album'
 pop('选择壁炉相框照片','<div class="choices">'+btn('picture','从设备上传')+'</div><div class="pictures">'+['portrait','heart','walk','sparkler','rain'].map(k=>'<button data-art="'+k+'" aria-label="选择照片" type="button"><img alt=""></button>').join('')+'</div>',null)
 $$('.pictures img').forEach(img=>img.src=assets[img.parentElement.dataset.art])
}
function egg(){
 if(!data.secret){focus('globe');return}
 const start=new Date(data.date+'T00:00:00'),today=new Date()
 const days=Math.floor((Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())-Date.UTC(start.getFullYear(),start.getMonth(),start.getDate()))/86400000)
 let head=isNaN(days)?'一则悄悄话':days>=0?'相遇的第 '+(days+1)+' 天':'还有 '+(-days)+' 天'
 modal='egg';chime(1047)
 pop(head,'<p class="whisper">'+clean(data.whisper)+'</p>'+(data.voice?'<audio controls></audio>':''),null)
 if(data.voice){let a=dlg.querySelector('audio');a.src=data.voice;a.onplay=()=>{music.volume=data.volume*.16};a.onpause=()=>sync();a.play().catch(()=>{})}
}
function fileText(file){
 return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(new Error('文件读取失败'));reader.onload=()=>resolve(reader.result);reader.readAsDataURL(file)})
}
async function compress(file){
 const img=new Image(),url=URL.createObjectURL(file)
 try{
   img.src=url;await img.decode()
   const size=Math.min(1,2560/Math.max(img.width,img.height)),c=document.createElement('canvas')
   c.width=Math.max(1,Math.round(img.width*size));c.height=Math.max(1,Math.round(img.height*size))
   const g=c.getContext('2d');g.fillStyle='#261713';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height)
   return c.toDataURL('image/jpeg',.94)
 }finally{URL.revokeObjectURL(url)}
}
function choose(kind,index){
 if(busy)return
 const input=document.createElement('input'),isAudio=kind==='song'||kind==='voice'
 input.type='file';input.accept=isAudio?'audio/*':'image/*';input.multiple=kind==='all'
 input.onchange=async()=>{
   if(!input.files.length)return
   try{
    busy=true
    const f=input.files[0]
    if(isAudio){
      if(f.size>30*1024*1024)throw new Error('请选用 30 MB 以内的音频文件')
      let src=await fileText(f)
      if(kind==='voice'){voice=src;$('#voiceStatus').textContent='已加入录音'}
      else {pauseAudio();data.customSong=src;data.songName=f.name.replace(/\.[^.]*$/,'').slice(0,14);data.music='custom';startAudio();setMenu('sound')}
    }else if(kind==='picture'){
      data.frame=await compress(f);dlg.close();refresh();toast('相框照片已更换')
    }else{
      for(let i=0;i<Math.min(10,input.files.length);i++){
       let n=index??i;pending[n]=await compress(input.files[i]);updatePictures()
      }
    }
   }catch(e){if(dlg.open){let p=dlg.querySelector('.error')||document.createElement('p');p.className='error';p.textContent=isAudio?e.message:'这张图片无法读取，请选用 JPG、PNG 或 WebP。';dlg.querySelector('form').prepend(p);dlg.scrollTop=0}else toast('文件无法读取，请换一个文件再试')}
   finally{busy=false}
 }
 input.click()
}

