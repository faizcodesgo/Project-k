(async()=>{
const $=s=>document.querySelector(s),media=matchMedia('(prefers-reduced-motion:reduce)')
const mobile=matchMedia('(max-width:620px)').matches
let still=media.matches||location.hash==="#still",opened=null
const imgs=mobile?[]:await Promise.all(['../04-notification.png','faiz.png','kruti.png'].map(async src=>{
 const im=new Image();im.src=src;await im.decode()
 const c=document.createElement('canvas');c.width=im.width;c.height=im.height
 const g=c.getContext('2d');g.filter='grayscale(1) contrast(1.05)';g.drawImage(im,0,0);g.filter='none'
 g.globalCompositeOperation='multiply';g.fillStyle='#fffaf0';g.fillRect(0,0,c.width,c.height)
 if(src.endsWith('faiz.png')){
 g.globalCompositeOperation='color';g.fillStyle='#526559'
 g.fill(new Path2D('M123 545 Q112 412 203 282 Q258 206 383 211 Q405 240 469 301 Q515 344 551 281 L652 335 L687 393 L655 465 L364 499 Q339 393 288 443 Q234 475 194 545Z'))
 }
 if(src==='kruti.png'){
   g.globalCompositeOperation='color';g.fillStyle='#986269'
   for(const [x,y] of [[652,420],[377,454],[1039,511]]){g.beginPath();g.ellipse(x,y,9,15,0,0,Math.PI*2);g.fill()}
 }
 graphite(g,src==='kruti.png'?5:src.endsWith('faiz.png')?4:3)
 return c
}))
const frames=[['phone',2,445,426,864,842],['rain',0,834,177,550,350],['read',1,678,264,1330,520],['eyes',1,793,790,1480,439],['hand',1,819,396,349,286],['book',2,1333,392,856,780]]
const chats=[...document.querySelectorAll('p')]
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
function size(){
 for(const [id] of frames){
 const c=$('#'+id),r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio)
 if(mobile){
  c.style.backgroundImage='url(panel-'+id+'.webp)'
  c.style.backgroundSize='cover';c.style.backgroundPosition='center'
  c.width=1;c.height=1
 }else{c.width=Math.round(c.clientWidth*d);c.height=Math.round(c.clientHeight*d)}
 }
}
function paint(now){
 requestAnimationFrame(paint)
 if(opened===null)opened=now
 const time=still?0:now/1000,H=innerHeight
 for(let [id,i,x,y,w,h] of frames){
  const c=$('#'+id),r=c.getBoundingClientRect()
  if(r.top>H||r.bottom<0)continue
  if(mobile)continue
  const g=c.getContext('2d'),p=still?.65:ease((H-r.top)/(H+r.height))
  if(id==='read'&&r.width/r.height<2)x=634
  if(id==='phone'&&r.width/r.height<1){y=449;x=431}
  if(id==='book'&&r.width/r.height<.8){x=1390;y=412;h=872}
  const scale=Math.max(c.width/w,c.height/h)*(1+p*(id==='eyes'?.39:.035))
  g.setTransform(scale,0,0,scale,c.width/2-x*scale,c.height/2-y*scale)
  g.drawImage(imgs[i],0,0)
  g.save()
  if(id==='rain'||id==='read'){
    if(id==='read'){g.beginPath();g.rect(857,0,397,276);g.clip()}
    g.strokeStyle='#fff9e878';g.lineWidth=1.15;g.beginPath()
    for(let n=1;n<118;n++){
     let a=550+(n*79.9)%697,b=(n*49+time*(65+n%17*9))%346
     g.moveTo(a,b);g.lineTo(a-1,b+3+n%13)
    }g.stroke()
  }
  if(id==='eyes'||id==='phone'){
   const glint=id==='eyes',v=glint?ease((H-r.top)/r.height-.28):.5+.5*Math.cos(time*2)
   g.globalCompositeOperation='screen'
   for(const [a,b] of glint?[[442,921],[1160,888]]:[[237,569]]){
     const radius=glint?135:203
     const f=g.createRadialGradient(a,b,1,a,b,radius)
     f.addColorStop(0,'rgba(213,235,255,'+(glint?.45*(still?.45:Math.sin(v*Math.PI)):.19+.22*v)+')');f.addColorStop(1,'transparent')
     g.fillStyle=f;g.fillRect(a-radius,b-radius,2*radius,2*radius)
   }
  }
  g.restore()
 }
 for(const [n,el] of chats.entries()){
  const r=el.getBoundingClientRect()
  const range=document.documentElement.scrollHeight-H
  const atEnd=range>1?scrollY/range:ease((now-opened-3600)/4600)
  const intro=ease((now-opened-[0,1500,3200][n])/420)
  const progress=ease((atEnd-[0,0,0,.53,.63,.78,.89][n])/.105)
  const a=still?1:n<3?Math.max(intro,ease((scrollY-25)/105)):Math.max(progress,ease((H*.36-r.top)/80))
  el.style.opacity=a;el.style.translate='0 '+(1-a)*7+'px'
 }
}
function toggle(v){still=v;$('#motion').textContent=still?'Use motion':'Still frames'}
$('#motion').onclick=()=>toggle(!still);media.onchange=()=>toggle(media.matches)
$('#again').onclick=()=>{opened=null;scrollTo({top:0,behavior:still?'instant':'smooth'})}
addEventListener('resize',size);toggle(still);size();requestAnimationFrame(paint)
function leave(){
 if(parent!==window)parent.postMessage('announcement-back','*')
 else history.back()
}
$('#return').onclick=leave
$('#explain').onclick=()=>{
 if(parent===window)location.href='goodbye.html'
 else parent.postMessage('next','*')
}
addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();leave()}})
if(parent!==window)parent.postMessage('announcement-ready','*')
})()
