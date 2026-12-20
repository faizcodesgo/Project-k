const fs=require('fs')
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8')
const art=fs.readFileSync(__dirname+'/../docs/lobby-concepts/C.png').toString('base64')
const html=read('lobby.template.html').replace('/*RIG*/',()=>read('motion.js')).replace('/*INVITATION*/',()=>read('invitation.js')+'\n'+read('blocks.js')+'\n'+read('midnight.js')+'\n'+read('mechanics.js')+'\n'+read('pages.js')).replace('PAGES_TEXTURE','data:image/png;base64,'+fs.readFileSync(__dirname+'/../docs/lobby-concepts/four-pages.png').toString('base64')).replace('PRINT_TEXTURE','data:image/png;base64,'+fs.readFileSync(__dirname+'/../docs/lobby-concepts/envelope-ink.png').toString('base64')).replace('NIGHT_TEXTURE','data:image/png;base64,'+fs.readFileSync(__dirname+'/midnight.png').toString('base64')).replace('ART_SOURCE','data:image/png;base64,'+art)
fs.writeFileSync(__dirname+'/index.html',html)

const sample=html.replace('reset();requestAnimationFrame(frame)','reset();enter("letter",false);requestAnimationFrame(frame)')
fs.writeFileSync(__dirname+'/blocks.html',sample)


fs.writeFileSync(__dirname+'/pages.html',sample.replace('enter("letter",false)','enter("burst",false)'))


