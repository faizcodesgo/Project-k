(async()=>{
'use strict'
const host=document.getElementById('visitor'),reader=document.querySelector('main')
const root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>
*{box-sizing:border-box}
:host{color:#f4ebd7;letter-spacing:normal;font:18px NinthPrint,Georgia,serif}
main{position:fixed;inset:0;overflow:hidden;background:#080806}
canvas,#black{position:absolute;inset:0;width:100%;height:100%}
header,footer{position:absolute;left:0;right:0;display:flex;align-items:center;justify-content:space-between;padding:0 3.4vw}
header{top:0;height:10%;background:linear-gradient(#050505cf,transparent)}
footer{bottom:0;height:14%;background:linear-gradient(transparent,#050505dc)}
small,button,#loading{font:600 11px/1.4 'Courier New',monospace;letter-spacing:.125em;text-transform:uppercase}
small{display:flex;align-items:center;gap:14px;text-shadow:0 1px 3px black}
small:before{content:"";width:28px;height:2px;background:#b94e51}
button{color:inherit;min-height:44px;cursor:pointer;padding:9px 13px;background:#0c0c0bea;border:1px solid #fff4cf52}
button:hover,button:focus-visible{border-color:#fff3d8;color:#fff;outline:1px solid #fff3d8;outline-offset:3px}
#next{background:#f5eddb;color:#191815;border:0;padding:12px 22px}
#next:hover{background:#fffaf1;color:black}
#caption{font:clamp(22px,3.1vw,44px)/1 VisitorItalic,Georgia,serif;text-shadow:1px 2px 7px #000}
#black{background:#000;display:grid;place-items:center;text-align:center;pointer-events:auto}
#title{font:clamp(32px,5.1vw,90px)/1.07 NinthPrint,Georgia,serif;max-width:90%;letter-spacing:.02em}
#hint{position:absolute;bottom:6%;font:11px monospace;letter-spacing:.15em;text-transform:uppercase;color:#ccc4b3}
#loading{position:absolute;inset:0;background:#11110f;display:grid;place-content:center;text-align:center}
#hit{position:absolute;opacity:0;border:0;background:none}
#hit:focus-visible{opacity:1}
#hit:focus-visible:after{content:"Enter the photograph";background:#111;padding:12px}
#alt{position:absolute;clip-path:inset(100%);width:1px;height:1px;overflow:hidden}
[hidden]{display:none!important}
@media(max-width:700px),(max-height:500px){small,button,#loading{font-size:10px;letter-spacing:.06em}small{gap:7px}small:before{width:14px}button,#next{padding:8px 10px;min-height:38px}#caption{font-size:clamp(19px,5vw,28px)}}
@media(max-aspect-ratio: 1/1){header{height:9%}footer{height:11%}#caption{max-width:47%;text-wrap:balance}#next{max-width:50%}}
@media(max-width:520px){small{font-size:9px}small:before{display:none}}main{z-index:4}</style>
<main hidden>
<canvas aria-hidden="true"></canvas>
<button id="hit" aria-label="Enter the photograph" hidden></button>
<header><button id="albumBack">← Album</button><small id="section">The Files</small><button id="motion" aria-pressed="false">Still frames</button></header>
<footer><div id="caption"></div><button id="next">Scroll ↓</button></footer>
<div id="black" hidden><div id="title"></div><button id="hint" hidden>Scroll ↓</button></div>
<div role="status" id="alt"></div>
<div id="loading">Opening the album…</div>
</main>`
const origin=()=>scrollY+reader.getBoundingClientRect().bottom-innerHeight
const stage=root.querySelector('main')

const $=s=>root.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d',{alpha:false})
const art=await Promise.all(['01-discovery','02-dare','03-crossing','04-notification'].map(async name=>{
 const im=new Image();im.src='files/'+name+'.png';await im.decode();return im
}))
const {min,max,hypot,sin,cos,PI,round}=Math,W=1672,H=941
const clamp=a=>max(0,min(1,a)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),ease=(x,a,b)=>smooth((x-a)/(b-a)),lerp=(a,b,x)=>a+(b-a)*x
let seed=1997
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const grains=Array.from({length:490},()=>[rand(),rand(),rand(),rand()])
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')
}
function shade(g,x,y,r,c){
 const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,'transparent')
 g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r)
}
// Use only small islands of pigment in the original plates. Nothing is read back from local images.
const accents=[
 'M604 366 L645 365 L687 378 L668 424 L640 418 L677 485 L597 519 L565 416 L572 390Z M775 824 Q816 766 938 805 L1100 884 L1330 941 L1072 941 L919 847 L806 873Z',
 'M0 934 L24 783 L76 755 L145 770 L212 608 L274 517 L370 490 Q500 724 700 600 L747 836 L1090 803 L1250 941Z M1223 481 L1233 479 L1141 645 L1129 713 L1125 645Z',
 'M0 728 C161 630 281 579 445 624 Q514 650 624 558 Q729 453 836 489 Q923 529 920 479 C892 422 971 460 980 414 Q979 390 1040 382 L1028 402 Q990 396 1001 437 Q995 460 938 455 Q932 460 939 480 Q951 574 845 529 Q718 486 633 587 C531 706 460 728 321 702 Q188 686 0 879Z',
 'M949 518 L970 515 Q908 634 827 735 L826 848 L812 834 L799 850 L808 722Z'
]
const plates=art.map((im,i)=>{
 const g=surface(W,H)
 g.filter='grayscale(1) contrast(1.09) brightness(1.09)'
 g.drawImage(im,0,0);g.filter='none'
 const [shirt,ribbon]=accents[i].split(' M')
 if(ribbon){
   g.save();g.clip(new Path2D('M'+ribbon));g.globalCompositeOperation='color'
   g.fillStyle='#80283e';g.fillRect(0,0,W,H);g.restore()
 }
 g.save();g.clip(new Path2D(shirt))
 if(i<2){
   g.globalCompositeOperation='color';g.fillStyle='#566f60';g.fillRect(0,0,W,H)
   if(i===1){g.fillStyle='#f5ebd8';g.globalCompositeOperation='color';g.fillRect(48,763,505,73)}
 }else{
   g.filter='saturate(1.15)';g.globalAlpha=.9;g.drawImage(im,0,0)
 }
 g.restore()
 g.globalCompositeOperation='multiply';g.fillStyle='#fffbf2';g.fillRect(0,0,W,H)
 g.globalCompositeOperation='source-over'
 return g.canvas
})
const paper=surface(320,216)
paper.fillStyle='#ede7d8';paper.fillRect(0,0,320,216)
for(let y=20;y<216;y+=17){paper.fillStyle='#46392f55';paper.fillRect(0,y,320,1)}
paper.fillStyle='#702732aa';paper.fillRect(46,0,1,216)
for(let [x,y,a,b] of grains){paper.fillStyle='rgba(35,28,29,'+.23*a+')';paper.fillRect(x*320,y*216,1+3*b,1)}
const media=matchMedia('(prefers-reduced-motion: reduce)')
let still=media.matches,w,h,dpr,portrait,unit,clock=0,last=0,queued=false,flight=false,start=0,pausedAt=0,inside=false,blackUntil=0,position=0,printBox,heroView
const header=$('header'),footer=$('footer'),next=$('#next'),hit=$('#hit'),motion=$('#motion'),black=$('#black'),title=$('#title'),hint=$('#hint')
function show(el,visible){if(el.hidden===visible)el.hidden=!visible}
function copy(el,text){if(el.textContent!==text)el.textContent=text}
function box(x,y,b,d){ctx.beginPath();ctx.rect(x,y,b,d);ctx.clip()}
function panel(img,x,y,b,d,cx,cy,scale,overlay){
 ctx.save();box(x,y,b,d)
 const left=x+b/2-cx*scale,top=y+d/2-cy*scale
 ctx.translate(left,top);ctx.scale(scale,scale)
 ctx.drawImage(img,0,0)
 if(overlay)overlay()
 ctx.restore()
 return {left,top,scale}
}
function dust(t){
 ctx.save();ctx.globalCompositeOperation='screen'
 for(let [x,y,a,b] of grains.slice(0,94)){
   ctx.fillStyle='rgba(255,239,209,'+(.1+.45*b)+')'
   ctx.fillRect(x*W+sin(t*.7+a*15)*9,(H+y*H-t*(6+9*b)%H)%H,1+2*a,1+2*a)
 }
 ctx.restore()
}
function rain(t,x,y,b,d){
 ctx.save();box(x,y,b,d)
 ctx.lineWidth=1.25;ctx.strokeStyle='#f6f5ec68';ctx.beginPath()
 for(let [a,c,v,j] of grains.slice(0,140)){
   let px=x+a*b,py=y+((c+t*(.12+v*.67))%1)*d
   ctx.moveTo(px,py);ctx.lineTo(px-1-j,py+3+14*j)
 }
 ctx.stroke();ctx.restore()
}
function discovery(s){
 const z=ease(s,0,1.25)
 const x=0,y=portrait?h*.075:0,b=w,d=portrait?h*.833:h
 if(portrait){
   const top=h*.28
   panel(plates[0],0,y,b,top,1250,461,max(b/650,top/452))
   panel(plates[0],0,y+top+5,b,d-top-5,743,481,max(b/740,(d-top)/850)*(1+z*.09),()=>dust(clock))
 }else panel(plates[0],x,y,b,d,lerp(836,771,z),lerp(470,467,z),max(w/W,h/H)*(1+.09*z),()=>dust(clock))
}
function dare(s){
 const lean=ease(s,1.7,3.4)
 const light=()=>{
   rain(clock,924,164,433,224)
   const pulse=.5+.5*sin(clock*1.68)
   ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.12+.17*pulse
   shade(ctx,1081,550,116,'#bfd4e8');ctx.restore()
 }
 if(portrait){
   const y=.079*h,split=.50*h
   const a=max(w/688,(split-y)/711)
   panel(plates[1],0,y,w,split-y,372,361,a)
   const b=max(w/965,(h*.40)/720)
   heroView=panel(plates[1],0,split+5,w,h*.40,1159,424,b,light)
   printBox=[0,split,w,h*.40]
 }else{
   const a=min(w/W,h/H)*lerp(1,1.024,lean)
   heroView=panel(plates[1],0,0,w,h,836,470,a,light)
   printBox=[heroView.left+731*a,heroView.top+165*a,850*a,513*a]
 }
 if(flight)return
 const [x,y,b,d]=printBox
 Object.assign(hit.style,{left:x+'px',top:y+'px',width:b+'px',height:d+'px'})
}
// Two adjoining cuts travel at different speeds. Each crop shares an edge
// with the next, so reversing a scroll retraces the same drawing.
function reveal(s){
 if(s>=2.86){dare(s);return}
 discovery(s)
 if(s<=.38)return
 const grip=ease(s,.38,1.15),eyes=ease(s,.92,1.93),join=ease(s,1.86,2.86)
 const gap=lerp(6,0,join),edge=w*(portrait?.06:.46)
 function cut(points,draw){
   ctx.save();const path=new Path2D()
   for(const [x,y] of points)path.lineTo(x,y)
   path.closePath();ctx.clip(path)
   ctx.fillStyle='#0c0c0c';ctx.fillRect(0,0,w,h)
   draw();ctx.restore()
   ctx.strokeStyle='#eee9db';ctx.lineWidth=gap*2
   if(gap>.1)ctx.stroke(path)
 }
 // Reveal the fingers tugging on the print, then widen to the eyes.
 let x=lerp(w*1.12,edge,grip),y=lerp(h*.41,-h*.1,eyes)
 if(y>0)cut([[x,-10],[w+10,-10],[w+10,y],[x-.065*w,y+h*.065]],()=>{
   panel(plates[0],x-.08*w,0,w-x+.08*w,h*.5,843,412,max(w*(portrait?1:.63)/542,h*.50/390))
 })
 if(join>0){
   ctx.save()
   if(portrait)box(0,h*(1-join),w,h)
   dare(s);ctx.restore()
 }
 if(eyes>0){
   let top=lerp(h*1.16,portrait?.079*h:0,eyes)-join*h*.2
   let left=lerp(w*.19,-w*.12,eyes)
   let bottom=portrait?top+h*.421:h*1.12
   let right=lerp(w+8,portrait?w+8:-w*.13,ease(join,.21,1))
   if(portrait){top+=join*h*.2;bottom=top+h*.421}
   cut([[left,top+h*.11*(1-join)],[right,top],[right,bottom],[left,bottom+(portrait?0:h*.07)]],()=>{
     const a=max(w/719,h*(portrait?.5:1)/637)
     const dest=join>0?heroView:null
     const q=ease(join,0,.59)
     const scale=dest&&!portrait?lerp(a,dest.scale,q):a
     const cx=dest&&!portrait?lerp(366,836,q):366
     const cy=portrait?317:lerp(351,470,q)
     if(portrait)panel(plates[1],0,top,w,h*.421,lerp(366,372,join),lerp(317,361,join),lerp(a,max(w/688,h*.421/711),join))
     else panel(plates[1],0,0,w,h,cx,cy,scale)
   })
 }
}

// Project a bent sheet as 16 narrow strips. Each page has a separate centre, roll,
// hinge angle, radius and distance to camera. Depth order reverses on replay.
function flyingPage(i,z,t,S){
 const [a,b,c,d]=grains[i+41],theta=2*PI*a+i*2.3+1.8*t
 const dist=(.07+.19*b)*S/z,sz=S*(.032+.036*c)/z
 if(dist>1.3*S||sz<4)return
 ctx.save();ctx.translate(cos(theta)*dist,sin(theta)*dist*.78)
 ctx.rotate(theta+1.6+(d-.5)*2.6+t*3)
 ctx.globalAlpha=.91*ease(t,.02,.20)*(1-ease(t,.72,.87))*ease(z,1.02,.63)
 const turn=t*5+i*1.23,fold=cos(turn)*.88
 const source=i%4===0?plates[0]:paper.canvas,sw=source.width,sh=source.height
 const N=16
 for(let j=0;j<N;j++){
   const x=j/N-.5,u=(j+1)/N-.5
   const y=.19*sin(x*4+turn),y2=.19*sin(u*4+turn)
   const p=1/(1+.31*x*sin(turn)),p2=1/(1+.31*u*sin(turn))
   ctx.save()
   ctx.transform((u*p2-x*p)*sz,(y2*p2-y*p)*sz,sz*fold*.07,sz*(.69-.18*sin(turn))*p,sz*x*p,sz*y*p)
   ctx.drawImage(source,j*sw/N,0,sw/N,sh,0,-.5,1.07,1)
   ctx.fillStyle='rgba(22,19,18,'+(.12+.27*(1-cos(turn+x*4)))+')'
   ctx.fillRect(0,-.5,1.05,1)
   ctx.restore()
 }
 ctx.restore()
}
function passage(t){
 const S=hypot(w,h),into=ease(t,0,.34),rush=ease(t,.1,.94),end=ease(t,.76,1)
 const {left,top,scale}=heroView
 const fromX=left+1104*scale,fromY=top+290*scale
 const cx=lerp(fromX,w*.5,into)+w*.079*sin(PI*2*rush),cy=lerp(fromY,h*.46,into)-h*.066*sin(PI*rush)
 if(into<1){
   ctx.save();ctx.translate(cx,cy);ctx.scale(1+into*3,1+into*3);ctx.translate(-fromX,-fromY)
   dare(3.4);ctx.restore()
 }
 ctx.save();ctx.translate(cx,cy)
 if(into<1){
   const radius=1.12*S*into
   ctx.rotate(-.105*(1-into));box(-radius,-radius*.67,radius*2,radius*1.34)
 }
 ctx.fillStyle='#0b0b0b';ctx.fillRect(-S,-S,S*2,S*2)
 const mag=max(w/1180,h/610)*(1+1.29*rush+2.46*end)
 ctx.save();ctx.rotate(-.15+.31*rush)
 ctx.drawImage(plates[2],-1041*mag,-315*mag,W*mag,H*mag)
 ctx.restore()
 ctx.globalAlpha=.5*sin(PI*rush)
 ctx.beginPath()
 for(let [a,b,c,d] of grains.slice(0,164)){
   let angle=a*PI*2,r=S*(.09+.6*((b+1.45*rush)%1)),l=r*(.07+.29*c)
   ctx.moveTo(cos(angle)*r,sin(angle)*r);ctx.lineTo(cos(angle)*(r+l),sin(angle)*(r+l))
 }
 ctx.strokeStyle='#fffbef';ctx.lineWidth=.9;ctx.stroke();ctx.globalAlpha=1
 const pages=Array.from({length:16},(_,i)=>[i,1.04-((i/16+rush*1.25)%1)]).sort((a,b)=>b[1]-a[1])
 for(const [i,z] of pages)flyingPage(i,z,t,S)
 ctx.restore();ctx.fillStyle='rgba(0,0,0,'+end+')';ctx.fillRect(0,0,w,h)
}
function room(s){
 const close=ease(s,2.8,4.9),lit=ease(s,4.12,4.45)
 function overlay(){
   rain(clock,500,0,608,354)
   shade(ctx,701,582,286,'rgba(0,0,0,'+(.86*(1-lit))+')')
   if(lit<1){
     ctx.save();ctx.globalAlpha=1-lit
     const glass=ctx.createLinearGradient(626,550,780,610)
     glass.addColorStop(0,'#08090a');glass.addColorStop(.52,'#161718');glass.addColorStop(1,'#050507');ctx.fillStyle=glass
     ctx.beginPath();ctx.moveTo(651,546);ctx.lineTo(812,558);ctx.lineTo(763,609);ctx.lineTo(606,594);ctx.closePath();ctx.fill()
     ctx.restore()
   }
   ctx.save();ctx.globalCompositeOperation='screen'
   shade(ctx,704,586,235,'rgba(168,212,244,'+(.32*lit)+')')
   ctx.restore()
 }
 if(portrait){
   panel(plates[3],0,h*.08,w,h*.38,840,199,max(w/1450,h*.38/394),()=>rain(clock,500,0,608,354))
   panel(plates[3],0,h*.46+5,w,h*.45,735,641,max(w/836,h*.45/559)*(1+.29*close),overlay)
 }else{
   // The rain panel narrows as the pool of light takes over the page.
   const open=ease(s,2.22,3.26),focus=ease(s,3.34,4.52)
   const line=h*lerp(1.1,.32,open)-h*.46*focus
   panel(plates[3],0,0,w,h,lerp(836,700,close),lerp(509,573,close),max(w/W,h/850)*(1+.69*close),overlay)
   if(line>-.1*h){
     ctx.save();ctx.beginPath();ctx.moveTo(-6,-6);ctx.lineTo(w+6,-6)
     ctx.lineTo(w+6,line);ctx.lineTo(-6,line+h*.095);ctx.closePath();ctx.clip()
     const gutter=new Path2D();gutter.moveTo(-6,line+h*.095);gutter.lineTo(w+6,line)
     const size=max(w/1100,h/510)
     panel(plates[3],0,0,w,h,844,186+(h*.5-line*.52)/size,size,()=>rain(clock,500,0,608,354))
     ctx.restore();ctx.strokeStyle='#ddd8cc';ctx.lineWidth=5;ctx.stroke(gutter)
   }
 }
 ctx.fillStyle='rgba(0,0,0,'+(1-ease(s,1.96,2.83)*(.53+.46*lit))+')';ctx.fillRect(0,0,w,h)
}
function place(){
 w=innerWidth;h=innerHeight;portrait=w/h<1.11
 dpr=min(devicePixelRatio,1900/w,1650/h)
 canvas.width=round(w*dpr);canvas.height=round(h*dpr)
 ctx.setTransform(dpr,0,0,dpr,0,0)
 unit=max(240,min(570,h*.65))
 host.style.height=round(unit*(inside?9.55:4.4))+'px'
}
function go(s,animate=false){
 scrollTo({top:round(origin()+(s+(inside?4.4:1))*unit),behavior:animate&&!still?'smooth':'instant'});schedule()
}
function toAlbum(){
 flight=inside=false;document.documentElement.style.overflow=''
 place();go(-1);document.getElementById('next').focus({preventScroll:true})
}
$('#albumBack').onclick=toAlbum
host.addEventListener('continue',()=>go(.26,true))
function begin(){
 if(flight||inside||position<(still?1.6:2.86))return
 flight=true;start=performance.now()
 document.documentElement.style.overflow='hidden';show(header,false);show(footer,false);show(hit,false)
 copy($('#alt'),'Travelling through the photograph.');schedule()
}
function leave(){
 flight=false;inside=false;blackUntil=0
 document.documentElement.style.overflow=''
 place();go(3.4);requestAnimationFrame(()=>next.focus({preventScroll:true}))
}
function paint(now){
 queued=false
 if(document.hidden)return
 const offset=(scrollY-origin())/unit
 if(!flight&&inside&&offset<4.39&&now>=blackUntil){inside=false;place()}
 const visible=offset*unit>1||flight
 show(stage,visible);document.body.classList.toggle('visiting',visible)
 reader.inert=visible
 if(!visible){last=0;position=-1;return}
 const entry=still?1:ease(offset,0,1)
 stage.style.clipPath=entry===1?'none':'polygon(0 '+(112*(1-entry))+'%,100% '+(100*(1-entry))+'%,100% 100%,0 100%)'
 header.style.opacity=footer.style.opacity=entry
 if(last&&!still)clock+=min(65,now-last)/1000
 last=now
 ctx.fillStyle='#080807';ctx.fillRect(0,0,w,h)
 if(flight){
   const t=still?1:clamp((now-start)/2500)
   if(t<1){passage(t);schedule();return}
   flight=false;inside=true;blackUntil=now+(still?0:1200)
   document.documentElement.style.overflow=still?'':'hidden';place();go(0)
 }
 position=max(0,(scrollY-origin())/unit-(inside?4.4:1))
 const s=still?(inside?(position<.79?.4:position<1.8?1.42:position<3.3?2.94:position<4.2?3.86:5.15):(position<1.6?0:3.4)):position
 const waiting=inside&&now<blackUntil
 if(inside&&!waiting&&document.documentElement.style.overflow)document.documentElement.style.overflow=''
 const titles=inside&&(waiting||s<1.99)
 show(black,titles);show(header,!titles);show(footer,!titles);show(hit,!inside&&s>=2.86)
 motion.setAttribute('aria-pressed',String(still));copy(motion,still?'Use motion':'Still frames')
 if(titles){
   let second=s>1
   copy(title,second?'WE WERE WRONG.':'WE THOUGHT THE STORY WAS OVER.')
   title.style.opacity=waiting?0:still?1:second?(.24+.76*ease(s,1,1.26))*(1-.76*ease(s,1.72,1.99)):(1-.76*ease(s,.64,1))*ease(now,blackUntil,blackUntil+780)
   title.style.fontSize=second?'clamp(35px,7vw,118px)':''
   show(hint,!waiting&&now>blackUntil+790)
   if(now<blackUntil+850||waiting)schedule()
   return
 }
 if(!inside){
   reveal(s)
   copy($('#section'),'The Files   /   IX')
   copy($('#caption'),s<1.3?'The ninth photograph':portrait&&s>2.66?'I have one last dare for you.':'')
   copy(next,s<2.86?'Scroll ↓':'Enter the photograph ↗')
   copy($('#alt'),s<1.58?'Pixel Faiz pulls a hidden print from the binding.':'Faiz adjusts his glasses and holds out the print. I have one last dare for you.')
 }else{
   room(s)
   copy($('#section'),'28 November 2026')
   copy($('#caption'),'')
   copy(next,s<4.42?'Scroll ↓':'Return to the dare ↶')
   copy($('#alt'),s<4.42?'A dark phone lies on an open notebook. Rain taps against the window.':'A notification illuminates the phone and the open notebook.')
 }
 if(!still&&!ambient)ambient=setTimeout(()=>{ambient=0;schedule()},38)
}
let ambient=0
function schedule(){if(!queued){queued=true;requestAnimationFrame(paint)}}
function advance(){
 if(flight||(inside&&performance.now()<blackUntil))return
 if(!inside){if(position>=(still?1.6:2.86))begin();else go(still?3.4:position<.85?1.15:position<1.8?1.94:3.4,true)}
 else if(position<(still?.79:1))go(1.44)
 else if(position<(still?1.8:2))go(2.94)
 else if(position<(still?4.2:4.42))go(5.15)
 else leave()
}
motion.onclick=()=>{still=!still;schedule()}
media.onchange=()=>{still=media.matches;schedule()}
hint.onclick=advance;next.onclick=advance;hit.onclick=begin
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',()=>{const s=(scrollY-origin())/unit-(inside?4.4:1);place();if(flight)dare(3.4);if(!stage.hidden)go(s)})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)pausedAt=performance.now()
 else{if(flight&&pausedAt)start+=performance.now()-pausedAt;last=0;schedule()}
})
addEventListener('keydown',e=>{
 if(e.defaultPrevented||stage.hidden||document.querySelector('dialog').open)return
 if(e.key==='Escape'){e.preventDefault();if(inside||flight)leave();else toAlbum();return}
 if(e.altKey||e.metaKey||e.ctrlKey||flight)return
 if(e.key==='ArrowRight'){e.preventDefault();advance()}
 if(e.key==='ArrowLeft'){e.preventDefault();if(!inside){if(position<.3)toAlbum();else go(still?0:position>2?1.94:position>1.3?1.15:0,true)}else if(position>3.3)go(2.94);else if(position>1.94)go(1.44);else if(position>.9)go(0);else leave()}
})
place();schedule();show($('#loading'),false)
})().catch(e=>{console.error(e);document.getElementById('next').textContent='Unable to load the photograph'})
