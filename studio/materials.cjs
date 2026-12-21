// Encode the native Cycles layers without changing camera resolution.
const sharp=require('sharp'),fs=require('fs'),dir='SnowLetter/assets/'
;(async()=>{
 for(const [key,src] of [['cabin','roomHQ'],['fir','layer-tree'],['toys','layer-front'],['casement','casement'],['mantel','mantel'],['frameRim','frameRim'],['treeBase','treeBase']]){
  let details=await sharp('.preview/'+src+'.png').webp({quality:96,alphaQuality:100,smartSubsample:true}).toFile(dir+key+'.webp')
  console.log(key,details)
  await sharp(dir+key+'.webp').flatten({background:'#155190'}).resize(key==='cabin'?1280:420).png().toFile('.preview/'+key+'-check.png')
 }
 const mask=await sharp('.preview/mask.png').removeAlpha().greyscale().raw().toBuffer()
 await sharp({create:{width:2560,height:1440,channels:3,background:'white'}}).joinChannel(mask,{raw:{width:2560,height:1440,channels:1}}).webp({lossless:true}).toFile(dir+'moulding.webp')
 await sharp('.preview/mask.png').resize(480).png().toFile('.preview/mask-check.png')
 fs.copyFileSync('.preview/bulbs.json','SnowLetter/studio/bulbs.json')
})()
