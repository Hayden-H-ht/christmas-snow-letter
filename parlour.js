// The room plate and casement are rendered from the same Blender camera.
function sceneDpr(w,h){
 if(data.quality!==2)return Math.min(devicePixelRatio,[1,1.5][data.quality])
 return Math.min(3,Math.max(Math.min(devicePixelRatio,2),Math.min(2560/Math.max(w,h),1440/Math.min(w,h))))
}
const stove=$('#fireCanvas').getContext('2d'), fog=$('#mist').getContext('2d'), glass=$('#fogTouch')
let blazeUntil=0,clockTick=-1,currentStroke=null
function livingRoom(now){
 const t=now*.001,g=stove
 if(clockTick!==Math.floor(t)){
  clockTick=Math.floor(t)
  const d=new Date(),m=d.getMinutes()+d.getSeconds()/60
  const angles=[d.getHours()*30+m/2,m*6,d.getSeconds()*6]
  $$('#hands b').forEach((b,i)=>b.style.transform='rotate('+angles[i]+'deg)')
  if(dlg.open&&modal==='countdown')showTimeLeft()
 }
 const boost=clamp((blazeUntil-now)/1100),wave=Math.sin
 g.setTransform(4,0,0,4,0,0);g.clearRect(0,0,170,140);g.globalCompositeOperation='lighter'
 const halo=g.createRadialGradient(85,99,4,85,99,80)
 halo.addColorStop(0,'#ff8f28a6');halo.addColorStop(.52,'#ff4d0c59');halo.addColorStop(1,'#fa360000')
 g.fillStyle=halo;g.globalAlpha=.89+wave(t*11)*.08;g.fillRect(0,10,170,110)
 glowLogs(t,boost)
 g.globalAlpha=.89;g.drawImage(tongues,27,3,116,122)
 if(view==='globe')shakeGlobe(now)
 for(let i=0;i<30+boost*35;i++){
  const v=(t*(.45+.04*(i%12))+i*.382)%1
  const x=31+(i*39%105)+Math.sin(t*4+i)*6,y=111-v*95
  sparkle(g,x,y,3.2,Math.sin(v*Math.PI)*(.52+boost*.4))
 }
}
const pitches=[523,659,784,1047]
let tune=[]
function stocking(i){
 const b=$('#extraSpots [data-tone="'+i+'"]')
 b.classList.remove('ringing');void b.offsetWidth;b.classList.add('ringing');chime(pitches[i],.13,1.9)
 tune.push(i);tune=tune.slice(-4)
 if(tune.join('')==='0123'){
   actions.magic();toast('四只袜子唱齐了，树上也亮起了一条星河。')
   ;[2,1,0,2,3].forEach((n,k)=>chime(pitches[n],.08,1.9,.32+k*.22))
 }else if(tune.length===1)toast('试试从左往右，依次点响四只袜子。')
}
function exploreMenu(){
 return [['writeStar','★','许愿星'],['mist','♡','窗上画画'],['memory','❆','照片配对'],['brew','♨','热可可'],['books','❧','冬夜故事'],['countdown','◷','圣诞钟'],['lamp','☼',data.lamp?'关落地灯':'开落地灯'],['sleigh','✧','圣诞雪橇']].map(([id,s,l])=>btn(id,'<b aria-hidden="true">'+s+'</b>'+l)).join('')
}
function initParlour(){
 const spots=[['books','翻开一本冬夜故事',179,85,166,208],['books','床头故事集',1025,564,62,46],['memory','和小熊玩照片配对',1078,507,67,91],['writeStar','请雪人帮你挂一颗许愿星',185,465,75,106],['brew','调一杯热可可',928,564,62,47],['countdown','听一听圣诞钟',796,270,53,52],['lamp','开关落地灯',137,327,111,74],...[604,672,776,853].map((x,i)=>['stocking','圣诞袜 · '+['哆','咪','唆','高音哆'][i],x,343,49,86,i])]
 $('#extraSpots').innerHTML=spots.map(([id,label,x,y,w,h,tone])=>btn(id,'','class="hit" aria-label="'+label+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px"'+(tone==null?'':' data-tone="'+tone+'"'))).join('')
 $('#steam').innerHTML='<i></i><i></i><i></i>'
 glass.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return
   glass.setPointerCapture(e.pointerId)
   if(data.frost.length>=80)data.frost.shift()
   data.frost.push(currentStroke=[]);addInk(e)
 })
 glass.addEventListener('pointermove',e=>{if(currentStroke&&glass.hasPointerCapture(e.pointerId))addInk(e)})
 glass.addEventListener('lostpointercapture',()=>currentStroke=null)
}
function addInk(e){
 const r=glass.getBoundingClientRect(),line=currentStroke
 const point=[Math.round((e.clientX-r.left)*1200/r.width),Math.round((e.clientY-r.top)*2220/r.height)]
 const prev=line.at(-1)||point
 if(line.length>0&&Math.hypot(point[0]-prev[0],point[1]-prev[1])<3)return
 line.push(point);etch([prev,point])
}
function etch(stroke){
 if(!stroke.length)return
 fog.save();fog.globalCompositeOperation='destination-out';fog.lineCap=fog.lineJoin='round';fog.lineWidth=33
 fog.beginPath();fog.moveTo(...stroke[0]);for(const xy of stroke)fog.lineTo(...xy)
 fog.stroke();fog.restore()
}
function prepareMist(){
 fog.clearRect(0,0,1200,2220)
 const haze=fog.createRadialGradient(600,1120,120,600,1120,1230)
 haze.addColorStop(0,'#b4d5e1b0');haze.addColorStop(1,'#e5f9ffe8')
 fog.fillStyle=haze;fog.fillRect(0,0,1200,2220)
 let seed=325
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<4800;i++){
  const x=rand()*1200,y=rand()*2220,r=rand()**4*4+.4
  dot(fog,x,y,r,'#436d8129');dot(fog,x,y+r*.48,r*.73,'#ffffff77')
 }
 for(const stroke of data.frost)etch(stroke)
}
function heartFog(){
 if(data.frost.length>=80)data.frost.shift()
 data.frost.push(Array.from({length:181},(_,i)=>{
   const u=i*TAU/180
   return [Math.round(600+436*Math.sin(u)**3),Math.round(1070-26*(13*Math.cos(u)-5*Math.cos(2*u)-2*Math.cos(3*u)-Math.cos(4*u)))]
 }))
 prepareMist();chime(988)
}
const starPlaces=[[412,233],[507,371],[312,426],[425,491],[360,320]]
function drawWishes(){
 $('#paperStars').innerHTML=data.wishing.map((s,i)=>{
   const [x,y]=starPlaces[i]
   return btn('seeStar','★','data-index="'+i+'" aria-label="读一颗许愿星" style="left:'+x+'px;top:'+y+'px;animation-delay:-'+i*.43+'s"')
 }).join('')
}
function writeStar(i=-1){
 modal='wish'
 if(i===-1&&data.wishing.length===5){wishList();return}
 pop(i===-1?'写一颗许愿星':'修改许愿星','<p>树上有五个位置，点亮的星星可以再次打开。</p>'+field('愿望','line',data.wishing[i]||'',100,3,true)+(data.wishing.length?btn('wishList','读树上的愿望 · '+data.wishing.length):''),f=>{
  if(!f.line.trim())return false
  data.wishing[i<0?data.wishing.length:i]=f.line.trim()
  if(view!=='all')focus('all')
  if(document.body.classList.contains('compact')){panX=0;camera()}
  actions.magic();setMenu('')
 },'挂到树上')
}
function wishList(){
 modal='wishes'
 pop('挂在树上的愿望','<div class="chapters">'+data.wishing.map((text,i)=>btn('seeStar','<span>★</span>'+clean(text),'data-index="'+i+'"')).join('')+'</div>'+(data.wishing.length<5?btn('writeStar','再挂一颗'):'<p>五颗星都亮了，点一颗就能修改。</p>'))
}
function seeStar(i){
 modal='wish'
 pop('第 '+(i+1)+' 颗许愿星','<p class="tale">'+clean(data.wishing[i])+'</p><div class="row">'+btn('wishList','所有星星')+btn('changeStar','修改','data-index="'+i+'"')+btn('removeStar','摘下','data-index="'+i+'"')+'</div>')
 chime(784)
}
function showTimeLeft(){
 const d=new Date(),today=d.getMonth()===11&&d.getDate()===25
 let next=new Date(d.getFullYear(),11,25)
 if(next<d)next.setFullYear(next.getFullYear()+1)
 let s=Math.ceil((next-d)/1000)
 $('#until').textContent=today?'今天是圣诞节，圣诞快乐！':Math.floor(s/86400)+' 天  '+[Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map(n=>('0'+n).slice(-2)).join(' : ')
}
function countdown(){
 modal='countdown'
 ringClock()
 pop('到圣诞节还有多久？','<p class="tale" id="until"></p><p>等不及零点了？拨快钟摆，让雪橇提前出发。</p>'+btn('midnight','敲响午夜钟','class="primary"'))
 showTimeLeft()
}

const shelf=[
 ['雪地里的第二行脚印','小熊送完最后一封信，天已经黑了。它在松树下发现一行脚印，每一枚都比自己的小半号。\n脚印停在一盏坏掉的路灯下。雪里有一只红手套，还留着一点余温。',['跟着脚印走','雪堆后面露出一对长耳朵。小兔子举着另一只手套，里面盛满金黄的萤火虫。\n“等你呢。回家的路有点黑，咱们一人提一盏。”'],['在路灯下等一等','小熊把手套套在灯上，点亮了口袋里的小灯泡。远处有人循着红光跑来。\n是来接它下班的小兔子。那天回家的雪地里，第一次有了并排的两行脚印。']],
 ['开往春天的末班车','雪夜的车站只剩一扇亮着的小窗。售票员从抽屉里找出两张泛黄的票。\n“一张去明年三月，一张回到去年冬天。只够坐一站。”',['去看明年三月','车门打开时，院子里的梨花刚开。有人蹲在门前埋一只铁盒。\n你认出那条围巾，忍住了没去偷看。还有整整一个冬天，可以慢慢猜里面是什么。'],['回到去年冬天','你在去年那家小店前下车。隔着玻璃，两个人正为最后一块栗子蛋糕犯愁。\n你向店员要了一把小叉子，放在桌边。后来，你们总记得那天多出来的那把叉子。']],
 ['月亮借住一晚','十二月二十四日，月亮落进了茶杯。它冻得直打哆嗦，问能不能借住一晚。\n壁炉旁边只剩两个空位。',['住进水晶球','月亮在小房子的屋顶安了家，雪落在它的鼻尖上。天快亮时，它轻轻打了个喷嚏。\n从此，每当你摇动水晶球，屋顶就会升起一轮小小的月亮。'],['躲进圣诞袜','月亮蜷起身子，刚好把袜子撑成一只金色的小船。它一夜好梦，临走时落下了一颗纽扣。\n你把纽扣缝在小熊的胸口。以后停电的晚上，抱紧它就能看清整间屋子。']]
]
function books(){
 modal='books'
 pop('书架上的冬夜','<p>选一本小书，你来决定故事的结尾。</p><div class="chapters">'+shelf.map(([title],i)=>btn('story','<span>0'+(i+1)+'</span>'+title,'data-book="'+i+'"')).join('')+'</div>')
}
function story(i,end){
 const book=shelf[i],attrs='data-book="'+i+'"'
 pop(book[0],'<p class="tale">'+(end?book[end][1]:book[1])+'</p>'+(end?'<p class="ending">❄　完　❄</p><div class="row">'+btn('story','换个结局',attrs)+btn('books','回书架')+'</div>':'<div class="chapters">'+[2,3].map(k=>btn('story','›　'+book[k][0],attrs+' data-end="'+k+'"')).join('')+'</div>'))
 chime(end?880:659,.035)
}
function memory(){
 modal='memory'
 const unique=Array.from(new Set(data.photos.map(p=>p.src))).slice(0,6)
 const deck=Array.from({length:12},(_,i)=>i%6)
 for(let j=11;j>0;j--){let k=Math.floor(R()*(j+1));[deck[j],deck[k]]=[deck[k],deck[j]]}
 pop('小熊的照片配对','<p>翻出六对相同的照片或图案，就能收到小熊的礼物。</p><div class="memoGrid">'+deck.map((n,i)=>'<button type="button" aria-label="翻开第 '+(i+1)+' 张" data-card="'+n+'">✧'+(unique[n]?'<img alt="">':'<span>'+['☆','♬','❄','☾','♧','♡'][n]+'</span>')+'</button>').join('')+'</div><div class="row"><p id="score" role="status">已找到 0 / 6 对</p>'+btn('memory','重新洗牌')+'</div>')
 let first,locked=false,turns=0,found=0
 const score=$('#score')
 for(const b of $$('.memoGrid button')){
  if(b.firstElementChild.tagName==='IMG')b.firstElementChild.src=resolve(unique[b.dataset.card])
  b.onclick=()=>{
   if(locked||b.classList.contains('turned'))return
   chime(523+found*48,.04);b.classList.add('turned')
   if(!first){first=b;return}
   const a=first;first=null;turns++
   if(a.dataset.card===b.dataset.card){
    found++;a.classList.add('paired');b.classList.add('paired');chime(1047,.052,1.6,.14)
   }else{
    locked=true
    setTimeout(()=>{a.classList.remove('turned');b.classList.remove('turned');locked=false},750)
   }
   score.textContent='已找到 '+found+' / 6 对　·　'+turns+' 次'
   if(found===6){score.textContent='用 '+turns+' 次找齐啦！';score.insertAdjacentHTML('afterend',btn('reward','收下星光','class="primary"'))}
  }
 }
}
const toppings=['棉花糖','肉桂棒','薄荷叶','焦糖酱']
function brew(){
 modal='brew'
 const recipe=new Set(data.cocoa)
 pop('调一杯热可可','<svg class="brew" viewBox="0 0 320 178" aria-label="一杯热可可"><defs><linearGradient id="ruby"><stop stop-color="#681014"/><stop offset=".34" stop-color="#d33b27"/><stop offset="1" stop-color="#790e13"/></linearGradient></defs><ellipse cx="158" cy="145" rx="113" ry="23" fill="#bfa078" opacity=".54"/><ellipse cx="158" cy="141" rx="104" ry="19" fill="#fff8e5" stroke="#bb894c" stroke-width="3"/><path d="M223 66Q289 39 266 95Q254 119 215 117" fill="none" stroke="#991e13" stroke-width="15"/><path d="M75 56Q80 143 130 145H179Q225 143 232 56Z" fill="url(#ruby)"/><ellipse cx="153" cy="57" rx="78" ry="22" fill="#481e16" stroke="#e6b973" stroke-width="5"/><ellipse cx="153" cy="60" rx="69" ry="15" fill="#83442d"/><text x="154" y="124" fill="#f9d591" font-size="40" text-anchor="middle">❄</text><g id="mix"></g></svg><div class="recipe">'+toppings.map((s,i)=>'<button type="button" data-mix="'+i+'">'+s+'</button>').join('')+'</div><p class="recipeNote"></p>',()=>{
   data.cocoa=[...recipe];chime(659);chime(784,.06,1.6,.21)
   $('#steam').animate([{transform:'scale(1)'},{transform:'scale(1.9)'},{transform:'scale(1)'}],{duration:4000});setMenu('')
 },'端上桌')
 const art=['<g fill="#fff5de" stroke="#dbb481" stroke-width="1.5"><rect x="107" y="37" width="28" height="24" rx="7" transform="rotate(-14 121 49)"/><rect x="137" y="47" width="27" height="22" rx="6" transform="rotate(12 150 58)"/></g>','<path d="M191 53L211 11" stroke="#a75120" stroke-width="13" stroke-linecap="round"/><path d="M191 53L211 11" stroke="#60200e" stroke-width="3"/>','<path fill="#34724a" d="M169 57Q170 25 145 25Q142 47 169 57Q200 54 196 31Q173 32 169 57"/>','<path d="M97 54Q114 37 129 55T159 55T189 55T213 56" fill="none" stroke="#eaa14c" stroke-width="4"/>']
 function pour(){
   $('#mix').innerHTML=art.filter((s,i)=>recipe.has(i)).join('')
   $$('#modal [data-mix]').forEach((b,i)=>{b.classList.toggle('active',recipe.has(i));b.setAttribute('aria-pressed',recipe.has(i))})
   $('.recipeNote').textContent=recipe.size?[...recipe].map(i=>toppings[i]).join(' · '):'原味可可，试着加点喜欢的配料吧。'
 }
 $$('#modal [data-mix]').forEach((b,i)=>b.onclick=()=>{recipe.has(i)?recipe.delete(i):recipe.add(i);pour();chime(523+i*130)})
 pour()
}
const parlourActions={
 books,story:b=>story(+b.dataset.book,+b.dataset.end),brew,memory,countdown,writeStar:()=>writeStar(),wishList,seeStar:b=>seeStar(+b.dataset.index),changeStar:b=>writeStar(+b.dataset.index),
 removeStar:b=>{data.wishing.splice(+b.dataset.index,1);drawWishes();wishList()},
 stocking:b=>stocking(+b.dataset.tone),
midnight:()=>{dlg.close();ringClock();focus('flight');[392,523,659,784].forEach((n,i)=>chime(n,.13,2.6,.5*i))},
 reward:()=>{dlg.close();setMenu('');actions.magic();toast('小熊送给你一条环绕圣诞树的星河。')},
 lamp:()=>{data.lamp=!data.lamp;sync();chime(data.lamp?659:392);if(menu==='discover')setMenu('discover')},
 mist:()=>focus('mist'),heartFog,undoFog:()=>{data.frost.pop();prepareMist()},newFog:()=>{data.frost=[];prepareMist()},
 keepFog:()=>{focus('all');toast('已收好，回到「窗上画画」可以再看。')}
}
