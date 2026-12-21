const fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')
const types={webp:'image/webp',mp4:'video/mp4',m4a:'audio/mp4'}
const assets={}
for(const f of fs.readdirSync('assets')){
 let [key,ext]=f.split('.')
 if(types[ext]&&!['sky','room','wall','windowDetail','fire'].includes(key))assets[key]='data:'+types[ext]+';base64,'+fs.readFileSync('assets/'+f).toString('base64')
}
const js='const treeLEDs='+read('studio/bulbs.json')+';\n'+['particles','app','effects','flight','editor','hearth','parlour','events'].map(f=>read(f+'.js')).join('\n')
new Function(js)
let html=read('template.html').replace('/*STYLE*/',()=>read('style.css')+'\n'+read('parlour.css')).replace('ASSET_JSON',()=>JSON.stringify(assets)).replace('/*PROGRAM*/',()=>js)
fs.writeFileSync('圣诞夜.html',html)
console.log('圣诞夜.html',Math.round(Buffer.byteLength(html)/1024)+' KiB')
